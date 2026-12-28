import { NextResponse, type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import VisitorEvent, { VISITOR_EVENT_TYPES } from "@/models/VisitorEvent";
import { getAdminSession } from "@/lib/auth";
import {
  ADMIN_EXCLUDE_COOKIE,
  buildDailySessionHash,
  extractClientIp,
  extractGeoFromHeaders,
  isBotUserAgent,
  isRateLimitedEvent,
  normalizeReferrer,
  parseUserAgent,
} from "@/lib/analyticsHelper";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // 1. Respect admin exclusion cookie immediately
    if (request.cookies.get(ADMIN_EXCLUDE_COOKIE)?.value === "1") {
      return new NextResponse(null, { status: 204 });
    }

    // 2. Skip bot user-agents to keep MongoDB Atlas free tier clean
    const userAgent = request.headers.get("user-agent") || "";
    if (isBotUserAgent(userAgent)) {
      return new NextResponse(null, { status: 204 });
    }

    // 3. Parse and validate body strictly (supports sendBeacon text/plain or application/json)
    let rawBody: Record<string, unknown>;
    try {
      const text = await request.text();
      if (!text || text.length > 4096) {
        return NextResponse.json(
          { success: false, error: "Invalid payload" },
          { status: 400 }
        );
      }
      rawBody = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Malformed JSON" },
        { status: 400 }
      );
    }

    const eventType = String(rawBody.eventType || "").trim();
    if (!VISITOR_EVENT_TYPES.includes(eventType)) {
      return NextResponse.json(
        { success: false, error: "Unsupported eventType" },
        { status: 400 }
      );
    }

    const rawPath = String(rawBody.path || "/").trim().slice(0, 256);
    const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

    // Never track admin routes
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return new NextResponse(null, { status: 204 });
    }

    // Ignore logged-in admin sessions
    const adminSession = await getAdminSession();
    if (adminSession) {
      return new NextResponse(null, { status: 204 });
    }

    const target =
      rawBody.target !== undefined && rawBody.target !== null
        ? String(rawBody.target).trim().slice(0, 160) || null
        : null;

    const conn = await connectDB();
    if (!conn) {
      return new NextResponse(null, { status: 204 });
    }

    // 4. Respect master trackingEnabled toggle in SiteSettings
    const settings = (await SiteSettings.findOne({ key: "main" })
      .select("trackingEnabled")
      .lean()) as { trackingEnabled?: boolean } | null;

    if (settings && settings.trackingEnabled === false) {
      return new NextResponse(null, { status: 204 });
    }

    // 5. Build privacy-safe daily sessionHash (never store raw IP)
    const clientIp = extractClientIp(request.headers);
    const sessionHash = buildDailySessionHash(clientIp, userAgent);

    // 6. Lightweight flood guard (dedupe identical rapid events)
    if (isRateLimitedEvent(sessionHash, eventType, path, target, 3000)) {
      return new NextResponse(null, { status: 204 });
    }

    const { deviceType, browser, os } = parseUserAgent(userAgent);
    const { country, city } = extractGeoFromHeaders(request.headers);
    const rawRef =
      typeof rawBody.referrer === "string" && rawBody.referrer
        ? rawBody.referrer
        : request.headers.get("referer");
    const { referrerSource, referrerUrl } = normalizeReferrer(
      rawRef,
      request.headers.get("host")
    );

    await VisitorEvent.create({
      eventType,
      path,
      target,
      sessionHash,
      referrerSource,
      referrerUrl,
      country,
      city,
      deviceType,
      browser,
      os,
      isBot: false,
      createdAt: new Date(),
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.warn("POST /api/track error:", error);
    return new NextResponse(null, { status: 204 });
  }
}
