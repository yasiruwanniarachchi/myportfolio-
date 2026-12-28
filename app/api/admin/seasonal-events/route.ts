import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SeasonalEvent, { ANIMATION_PRESETS } from "@/models/SeasonalEvent";
import { getAdminSession } from "@/lib/auth";
import { revalidatePortfolioPaths } from "@/lib/cmsRouteFactory";
import {
  getColomboDateString,
  getMonthDateBounds,
  sanitizeDurationType,
  sanitizeIntensity,
  slugifyEventName,
} from "@/lib/seasonalEngine";

function sanitizeSeasonalEventPayload(body: Record<string, unknown>) {
  const name = String(body.name || "").trim();
  const rawSlug = String(body.slug || "").trim();
  const slug = slugifyEventName(rawSlug || name);

  const animationPreset = ANIMATION_PRESETS.includes(
    String(body.animationPreset || "")
  )
    ? String(body.animationPreset)
    : "none";

  const durationType = sanitizeDurationType(body.durationType);
  const currentYear = Number(getColomboDateString().slice(0, 4)) || 2026;

  let month: number | null =
    body.month !== undefined && body.month !== null && body.month !== ""
      ? Number(body.month)
      : null;
  if (month !== null && (Number.isNaN(month) || month < 1 || month > 12)) {
    month = null;
  }

  let startDate = String(body.startDate || "").trim();
  let endDate = String(body.endDate || "").trim();

  if (durationType === "full_month" && month) {
    const startYear = /^\d{4}/.test(startDate)
      ? Number(startDate.slice(0, 4))
      : currentYear;
    const bounds = getMonthDateBounds(startYear, month);
    startDate = bounds.startDate;
    endDate = bounds.endDate;
  }

  const greetingStartDate = String(body.greetingStartDate || "").trim() || null;
  const greetingEndDate = String(body.greetingEndDate || "").trim() || null;

  const accentColors = Array.isArray(body.accentColors)
    ? body.accentColors.map((c) => String(c).trim()).filter(Boolean)
    : typeof body.accentColors === "string"
    ? body.accentColors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
    : ["#3b82f6", "#6366f1"];

  return {
    name,
    slug,
    animationPreset,
    durationType,
    month: durationType === "full_month" ? month : null,
    startDate,
    endDate,
    greetingStartDate,
    greetingEndDate,
    isRecurringYearly: Boolean(body.isRecurringYearly),
    priority: Number.isFinite(Number(body.priority))
      ? Number(body.priority)
      : 50,
    isEnabled: body.isEnabled === undefined ? true : Boolean(body.isEnabled),
    intensity: sanitizeIntensity(body.intensity),
    accentColors: accentColors.length > 0 ? accentColors : ["#3b82f6", "#6366f1"],
    greetingText: String(body.greetingText || "").trim(),
    showGreetingBanner:
      body.showGreetingBanner === undefined
        ? true
        : Boolean(body.showGreetingBanner),
    showOnMobile:
      body.showOnMobile === undefined ? true : Boolean(body.showOnMobile),
  };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const events = await SeasonalEvent.find({})
      .sort({ startDate: 1, priority: -1 })
      .lean();
    return NextResponse.json({ success: true, data: events });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load seasonal events";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const payload = sanitizeSeasonalEventPayload(body);

    if (!payload.name || !payload.startDate || !payload.endDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Name, start date, and end date are required.",
        },
        { status: 400 }
      );
    }

    // Ensure unique slug when duplicating or creating similarly named events
    let candidateSlug = payload.slug || `event-${Date.now()}`;
    let counter = 2;
    while (await SeasonalEvent.exists({ slug: candidateSlug })) {
      candidateSlug = `${payload.slug}-${counter}`;
      counter += 1;
    }
    payload.slug = candidateSlug;

    const created = await SeasonalEvent.create(payload);
    revalidatePortfolioPaths();
    return NextResponse.json(
      { success: true, data: created.toObject() },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create event";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
