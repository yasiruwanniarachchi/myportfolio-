import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import { getAdminSession } from "@/lib/auth";
import { deleteCloudinaryImageByUrl } from "@/lib/cloudinary";
import { DEFAULT_SITE_SETTINGS } from "@/lib/seedDefaults";
import {
  revalidatePortfolioPaths,
  sanitizeStringArray,
} from "@/lib/cmsRouteFactory";

export async function GET() {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({
        success: true,
        data: DEFAULT_SITE_SETTINGS,
      });
    }

    const existing = await SiteSettings.findOne({ key: "main" }).lean();
    return NextResponse.json({
      success: true,
      data: existing || DEFAULT_SITE_SETTINGS,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch site settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function upsertSettings(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;

    const emailsBody = (body.emails || {}) as {
      primary?: string;
      secondary?: string;
    };

    const socialLinksRaw = Array.isArray(body.socialLinks)
      ? body.socialLinks
      : DEFAULT_SITE_SETTINGS.socialLinks;

    const socialLinks = socialLinksRaw.map((item, idx) => {
      const link = item as Record<string, unknown>;
      return {
        id: String(link.id || `social-${idx}`).trim(),
        platform: String(link.platform || "website").trim(),
        name: String(link.name || "").trim(),
        handle: String(link.handle || "").trim(),
        action: String(link.action || "").trim(),
        url: String(link.url || "").trim(),
        color: String(link.color || "#3b82f6").trim(),
        order: typeof link.order === "number" ? link.order : idx,
      };
    });

    const statsCardsRaw = Array.isArray(body.statsCards)
      ? body.statsCards
      : DEFAULT_SITE_SETTINGS.statsCards;

    const statsCards = statsCardsRaw.map((item, idx) => {
      const card = item as Record<string, unknown>;
      return {
        id: String(card.id || `stat-${idx}`).trim(),
        value: String(card.value ?? "").trim(),
        label: String(card.label || "").trim(),
        subtext: String(card.subtext || "").trim(),
        icon: String(card.icon || "⚡").trim(),
        dynamicSource: String(card.dynamicSource || "none").trim(),
      };
    });

    const updatePayload = {
      key: "main",
      brandLogo: String(
        body.brandLogo || DEFAULT_SITE_SETTINGS.brandLogo
      ).trim(),
      fullName: String(
        body.fullName || DEFAULT_SITE_SETTINGS.fullName
      ).trim(),
      statusBadge: String(
        body.statusBadge || DEFAULT_SITE_SETTINGS.statusBadge
      ).trim(),
      heroIntro: String(body.heroIntro ?? DEFAULT_SITE_SETTINGS.heroIntro).trim(),
      heroBadge: String(body.heroBadge ?? DEFAULT_SITE_SETTINGS.heroBadge).trim(),
      typingRoles:
        body.typingRoles !== undefined
          ? sanitizeStringArray(body.typingRoles)
          : DEFAULT_SITE_SETTINGS.typingRoles,
      aboutText: String(body.aboutText ?? DEFAULT_SITE_SETTINGS.aboutText).trim(),
      aboutChips:
        body.aboutChips !== undefined
          ? sanitizeStringArray(body.aboutChips)
          : DEFAULT_SITE_SETTINGS.aboutChips,
      cvUrl: String(body.cvUrl || DEFAULT_SITE_SETTINGS.cvUrl).trim(),
      statsCards,
      emails: {
        primary: String(
          emailsBody.primary ?? DEFAULT_SITE_SETTINGS.emails.primary
        ).trim(),
        secondary: String(
          emailsBody.secondary ?? DEFAULT_SITE_SETTINGS.emails.secondary
        ).trim(),
      },
      socialLinks,
    };

    const existing = await SiteSettings.findOne({ key: "main" }).lean();

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: updatePayload },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    const oldCvUrl = (existing as { cvUrl?: string } | null)?.cvUrl || "";
    if (
      oldCvUrl &&
      oldCvUrl !== updatePayload.cvUrl &&
      oldCvUrl.includes("res.cloudinary.com")
    ) {
      await deleteCloudinaryImageByUrl(oldCvUrl);
    }

    revalidatePortfolioPaths();
    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save site settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export { upsertSettings as PUT, upsertSettings as PATCH, upsertSettings as POST };
