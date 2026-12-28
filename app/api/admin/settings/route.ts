import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import { getAdminSession } from "@/lib/auth";
import { DEFAULT_SEASONAL_ANALYTICS_SETTINGS } from "@/lib/seasonalEngine";
import { revalidatePortfolioPaths } from "@/lib/cmsRouteFactory";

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
      return NextResponse.json({
        success: true,
        data: DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
      });
    }

    const doc = (await SiteSettings.findOne({ key: "main" })
      .select(
        "animationMode manualEventId allowVisitorToggle globalGreetingEnabled trackingEnabled dataRetentionDays gaMeasurementId clarityProjectId"
      )
      .lean()) as Record<string, unknown> | null;

    return NextResponse.json({
      success: true,
      data: {
        ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
        ...(doc || {}),
      },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function updateHandler(request: Request) {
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
    const patch: Record<string, unknown> = {};

    if (body.animationMode !== undefined) {
      const mode = String(body.animationMode);
      if (mode === "auto" || mode === "manual" || mode === "off") {
        patch.animationMode = mode;
      }
    }
    if (body.manualEventId !== undefined) {
      patch.manualEventId =
        body.manualEventId && String(body.manualEventId).trim()
          ? String(body.manualEventId).trim()
          : null;
    }
    if (body.allowVisitorToggle !== undefined) {
      patch.allowVisitorToggle = Boolean(body.allowVisitorToggle);
    }
    if (body.globalGreetingEnabled !== undefined) {
      patch.globalGreetingEnabled = Boolean(body.globalGreetingEnabled);
    }
    if (body.trackingEnabled !== undefined) {
      patch.trackingEnabled = Boolean(body.trackingEnabled);
    }
    if (body.dataRetentionDays !== undefined) {
      const days = Math.min(1825, Math.max(7, Math.round(Number(body.dataRetentionDays) || 180)));
      patch.dataRetentionDays = days;
    }
    if (body.gaMeasurementId !== undefined) {
      const ga = String(body.gaMeasurementId || "").trim();
      patch.gaMeasurementId = /^[A-Za-z0-9_-]{0,40}$/.test(ga) ? ga : "";
    }
    if (body.clarityProjectId !== undefined) {
      const cl = String(body.clarityProjectId || "").trim();
      patch.clarityProjectId = /^[A-Za-z0-9_-]{0,40}$/.test(cl) ? cl : "";
    }

    const updated = (await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { key: "main", ...patch } },
      { upsert: true, new: true }
    )
      .select(
        "animationMode manualEventId allowVisitorToggle globalGreetingEnabled trackingEnabled dataRetentionDays gaMeasurementId clarityProjectId"
      )
      .lean()) as Record<string, unknown>;

    revalidatePortfolioPaths();
    return NextResponse.json({
      success: true,
      data: {
        ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
        ...updated,
      },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export const PUT = updateHandler;
export const PATCH = updateHandler;
export const POST = updateHandler;
