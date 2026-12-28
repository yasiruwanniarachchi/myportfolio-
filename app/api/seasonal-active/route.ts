import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SeasonalEvent from "@/models/SeasonalEvent";
import SiteSettings from "@/models/SiteSettings";
import {
  DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
  getColomboDateString,
  resolveActiveSeasonalEvent,
} from "@/lib/seasonalEngine";
import type {
  AnimationMode,
  SeasonalEventItem,
} from "@/src/types/seasonalAnalytics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const colomboDate = getColomboDateString();
    const conn = await connectDB();

    if (!conn) {
      return NextResponse.json(
        {
          active: false,
          mode: "auto",
          colomboDate,
          allowVisitorToggle: true,
          event: null,
        },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const [settingsDoc, eventDocs] = await Promise.all([
      SiteSettings.findOne({ key: "main" })
        .select(
          "animationMode manualEventId allowVisitorToggle globalGreetingEnabled"
        )
        .lean(),
      SeasonalEvent.find({}).lean(),
    ]);

    const settings = (settingsDoc || {}) as {
      animationMode?: AnimationMode;
      manualEventId?: string | null;
      allowVisitorToggle?: boolean;
      globalGreetingEnabled?: boolean;
    };

    const events = JSON.parse(JSON.stringify(eventDocs)) as SeasonalEventItem[];

    const resolved = resolveActiveSeasonalEvent({
      events,
      animationMode:
        settings.animationMode ||
        DEFAULT_SEASONAL_ANALYTICS_SETTINGS.animationMode,
      manualEventId: settings.manualEventId ?? null,
      allowVisitorToggle: settings.allowVisitorToggle ?? true,
      globalGreetingEnabled: settings.globalGreetingEnabled ?? true,
      colomboDate,
    });

    return NextResponse.json(resolved, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.warn("GET /api/seasonal-active error:", error);
    return NextResponse.json(
      {
        active: false,
        mode: "auto",
        colomboDate: getColomboDateString(),
        allowVisitorToggle: true,
        event: null,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
