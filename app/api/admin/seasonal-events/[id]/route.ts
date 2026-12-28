import { NextResponse } from "next/server";
import mongoose from "mongoose";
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

async function updateHandler(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid event ID." },
        { status: 400 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const existing = await SeasonalEvent.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Event not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    if (body.name !== undefined) patch.name = String(body.name).trim();
    if (body.slug !== undefined) {
      const cleaned = slugifyEventName(String(body.slug));
      if (cleaned) patch.slug = cleaned;
    }
    if (body.animationPreset !== undefined) {
      const p = String(body.animationPreset);
      if (ANIMATION_PRESETS.includes(p)) patch.animationPreset = p;
    }
    if (body.durationType !== undefined) {
      patch.durationType = sanitizeDurationType(body.durationType);
    }
    if (body.month !== undefined) {
      const m =
        body.month === null || body.month === "" ? null : Number(body.month);
      patch.month = m !== null && m >= 1 && m <= 12 ? m : null;
    }
    if (body.startDate !== undefined)
      patch.startDate = String(body.startDate).trim();
    if (body.endDate !== undefined) patch.endDate = String(body.endDate).trim();
    if (body.greetingStartDate !== undefined) {
      patch.greetingStartDate =
        String(body.greetingStartDate || "").trim() || null;
    }
    if (body.greetingEndDate !== undefined) {
      patch.greetingEndDate = String(body.greetingEndDate || "").trim() || null;
    }
    if (body.isRecurringYearly !== undefined)
      patch.isRecurringYearly = Boolean(body.isRecurringYearly);
    if (body.priority !== undefined) {
      const num = Number(body.priority);
      if (Number.isFinite(num)) patch.priority = num;
    }
    if (body.isEnabled !== undefined) patch.isEnabled = Boolean(body.isEnabled);
    if (body.intensity !== undefined)
      patch.intensity = sanitizeIntensity(body.intensity);
    if (body.accentColors !== undefined) {
      patch.accentColors = Array.isArray(body.accentColors)
        ? body.accentColors.map((c) => String(c).trim()).filter(Boolean)
        : String(body.accentColors)
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean);
    }
    if (body.greetingText !== undefined)
      patch.greetingText = String(body.greetingText).trim();
    if (body.showGreetingBanner !== undefined)
      patch.showGreetingBanner = Boolean(body.showGreetingBanner);
    if (body.showOnMobile !== undefined)
      patch.showOnMobile = Boolean(body.showOnMobile);

    // Sync start/end dates when full_month is active
    const finalDuration =
      (patch.durationType as string) ||
      (existing as { durationType?: string }).durationType ||
      "date_range";
    const finalMonth =
      patch.month !== undefined
        ? (patch.month as number | null)
        : ((existing as { month?: number | null }).month ?? null);

    if (finalDuration === "full_month" && finalMonth) {
      const currentYear = Number(getColomboDateString().slice(0, 4)) || 2026;
      const startRef = String(
        patch.startDate || (existing as { startDate?: string }).startDate || ""
      );
      const refYear = /^\d{4}/.test(startRef)
        ? Number(startRef.slice(0, 4))
        : currentYear;
      const bounds = getMonthDateBounds(refYear, finalMonth);
      patch.startDate = bounds.startDate;
      patch.endDate = bounds.endDate;
    }

    const updated = await SeasonalEvent.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true, runValidators: true }
    ).lean();

    revalidatePortfolioPaths();
    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to update event";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export const PUT = updateHandler;
export const PATCH = updateHandler;

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid event ID." },
        { status: 400 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const deleted = await SeasonalEvent.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Event not found." },
        { status: 404 }
      );
    }

    revalidatePortfolioPaths();
    return NextResponse.json({ success: true, message: "Event deleted." });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete event";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
