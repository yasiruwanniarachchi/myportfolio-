import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SeasonalEvent from "@/models/SeasonalEvent";
import { getAdminSession } from "@/lib/auth";
import { getDefaultSeasonalEvents } from "@/lib/seasonalEngine";
import { revalidatePortfolioPaths } from "@/lib/cmsRouteFactory";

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

    let updateDefaults = false;
    try {
      const body = (await request.json()) as { updateDefaults?: boolean };
      updateDefaults = Boolean(body?.updateDefaults);
    } catch {
      // Empty body is valid
    }

    const defaults = getDefaultSeasonalEvents();
    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const item of defaults) {
      const existing = await SeasonalEvent.findOne({ slug: item.slug }).lean();
      if (!existing) {
        await SeasonalEvent.create(item);
        inserted += 1;
      } else if (updateDefaults) {
        await SeasonalEvent.updateOne({ slug: item.slug }, { $set: item });
        updated += 1;
      } else {
        skipped += 1;
      }
    }

    const allEvents = await SeasonalEvent.find({})
      .sort({ startDate: 1, priority: -1 })
      .lean();

    revalidatePortfolioPaths();
    return NextResponse.json({
      success: true,
      summary: { inserted, updated, skipped },
      data: allEvents,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to seed seasonal events";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
