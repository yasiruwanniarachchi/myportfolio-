import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import Experience from "@/models/Experience";
import SkillCategory from "@/models/SkillCategory";
import Education from "@/models/Education";
import Award from "@/models/Award";
import Certification from "@/models/Certification";
import Leadership from "@/models/Leadership";
import SiteSettings from "@/models/SiteSettings";
import SeasonalEvent from "@/models/SeasonalEvent";
import { normalizeProject } from "@/lib/normalizeProject";
import {
  DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
  getColomboDateString,
  resolveActiveSeasonalEvent,
} from "@/lib/seasonalEngine";
import type {
  ActiveSeasonalPayload,
  SeasonalAndAnalyticsSettings,
  SeasonalEventItem,
} from "@/src/types/seasonalAnalytics";
import {
  DEFAULT_AWARDS,
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_LEADERSHIP,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
} from "@/lib/seedDefaults";
import type {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LeadershipItem,
  PortfolioData,
  SiteSettingsItem,
  SkillCategoryItem,
} from "@/src/types/cms";

function serializeDoc<T extends Record<string, unknown>>(doc: T): T & { _id: string } {
  return JSON.parse(JSON.stringify(doc));
}

function buildFallbackPortfolio(): PortfolioData {
  return {
    projects: [],
    experiences: DEFAULT_EXPERIENCES.map((item, i) => ({
      ...item,
      _id: `seed-exp-${i}`,
    })),
    skillCategories: DEFAULT_SKILL_CATEGORIES.map((item, i) => ({
      ...item,
      _id: `seed-skill-${i}`,
    })),
    education: DEFAULT_EDUCATION.map((item, i) => ({
      ...item,
      _id: `seed-edu-${i}`,
    })),
    awards: DEFAULT_AWARDS.map((item, i) => ({
      ...item,
      _id: `seed-award-${i}`,
    })),
    certifications: DEFAULT_CERTIFICATIONS.map((item, i) => ({
      ...item,
      _id: `seed-cert-${i}`,
    })),
    leadership: DEFAULT_LEADERSHIP.map((item, i) => ({
      ...item,
      _id: `seed-lead-${i}`,
    })),
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
    isSeeded: false,
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const conn = await connectDB();
    if (!conn) {
      return buildFallbackPortfolio();
    }

    const [
      rawProjects,
      rawExperiences,
      rawSkillCategories,
      rawEducation,
      rawAwards,
      rawCertifications,
      rawLeadership,
      rawSettings,
    ] = await Promise.all([
      Project.find({}).sort({ order: 1, isFeatured: -1, createdAt: -1 }).lean(),
      Experience.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      SkillCategory.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      Education.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      Award.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      Certification.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      Leadership.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      SiteSettings.findOne({ key: "main" }).lean(),
    ]);

    const projects = rawProjects.map((doc) => normalizeProject(doc));

    // Before initial seeding (no siteSettings doc yet), fall back cleanly to defaults
    // so the public site looks complete immediately while projects stays strictly live.
    if (!rawSettings) {
      const fallback = buildFallbackPortfolio();
      return {
        ...fallback,
        projects,
        experiences:
          rawExperiences.length > 0
            ? (rawExperiences.map(serializeDoc) as unknown as ExperienceItem[])
            : fallback.experiences,
        skillCategories:
          rawSkillCategories.length > 0
            ? (rawSkillCategories.map(serializeDoc) as unknown as SkillCategoryItem[])
            : fallback.skillCategories,
        education:
          rawEducation.length > 0
            ? (rawEducation.map(serializeDoc) as unknown as EducationItem[])
            : fallback.education,
        awards:
          rawAwards.length > 0
            ? (rawAwards.map(serializeDoc) as unknown as AwardItem[])
            : fallback.awards,
        certifications:
          rawCertifications.length > 0
            ? (rawCertifications.map(serializeDoc) as unknown as CertificationItem[])
            : fallback.certifications,
        leadership:
          rawLeadership.length > 0
            ? (rawLeadership.map(serializeDoc) as unknown as LeadershipItem[])
            : fallback.leadership,
        isSeeded: false,
      };
    }

    const serializedSettings = serializeDoc(
      rawSettings as Record<string, unknown>
    ) as unknown as SiteSettingsItem;

    const mergedSettings: SiteSettingsItem = {
      ...DEFAULT_SITE_SETTINGS,
      ...serializedSettings,
      emails: {
        ...DEFAULT_SITE_SETTINGS.emails,
        ...(serializedSettings.emails || {}),
      },
      socialLinks:
        Array.isArray(serializedSettings.socialLinks) &&
        serializedSettings.socialLinks.length > 0
          ? [...serializedSettings.socialLinks].sort(
              (a, b) => (a.order ?? 0) - (b.order ?? 0)
            )
          : DEFAULT_SITE_SETTINGS.socialLinks,
      statsCards:
        Array.isArray(serializedSettings.statsCards) &&
        serializedSettings.statsCards.length > 0
          ? serializedSettings.statsCards
          : DEFAULT_SITE_SETTINGS.statsCards,
    };

    return {
      projects,
      experiences: rawExperiences.map(serializeDoc) as unknown as ExperienceItem[],
      skillCategories: rawSkillCategories.map(serializeDoc) as unknown as SkillCategoryItem[],
      education: rawEducation.map(serializeDoc) as unknown as EducationItem[],
      awards: rawAwards.map(serializeDoc) as unknown as AwardItem[],
      certifications: rawCertifications.map(serializeDoc) as unknown as CertificationItem[],
      leadership: rawLeadership.map(serializeDoc) as unknown as LeadershipItem[],
      siteSettings: mergedSettings,
      isSeeded: true,
    };
  } catch (error) {
    console.warn("getPortfolioData fallback due to DB error:", error);
    return buildFallbackPortfolio();
  }
}

export async function getPublicSeasonalAndAnalyticsConfig(): Promise<{
  activeSeasonal: ActiveSeasonalPayload;
  analyticsConfig: {
    trackingEnabled: boolean;
    gaMeasurementId: string;
    clarityProjectId: string;
  };
}> {
  const colomboDate = getColomboDateString();
  const fallback = {
    activeSeasonal: {
      active: false,
      mode: "auto" as const,
      colomboDate,
      allowVisitorToggle: true,
      event: null,
    },
    analyticsConfig: {
      trackingEnabled: true,
      gaMeasurementId: "",
      clarityProjectId: "",
    },
  };

  try {
    const conn = await connectDB();
    if (!conn) return fallback;

    const [settingsDoc, eventDocs] = await Promise.all([
      SiteSettings.findOne({ key: "main" })
        .select(
          "animationMode manualEventId allowVisitorToggle globalGreetingEnabled trackingEnabled dataRetentionDays gaMeasurementId clarityProjectId"
        )
        .lean(),
      SeasonalEvent.find({}).lean(),
    ]);

    const settings = {
      ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
      ...((settingsDoc || {}) as Partial<SeasonalAndAnalyticsSettings>),
    };

    const events = JSON.parse(JSON.stringify(eventDocs)) as SeasonalEventItem[];

    const activeSeasonal = resolveActiveSeasonalEvent({
      events,
      animationMode: settings.animationMode,
      manualEventId: settings.manualEventId,
      allowVisitorToggle: settings.allowVisitorToggle,
      globalGreetingEnabled: settings.globalGreetingEnabled,
      colomboDate,
    });

    return {
      activeSeasonal,
      analyticsConfig: {
        trackingEnabled: settings.trackingEnabled,
        gaMeasurementId: settings.gaMeasurementId || "",
        clarityProjectId: settings.clarityProjectId || "",
      },
    };
  } catch {
    return fallback;
  }
}

export async function getAdminSeasonalAndAnalyticsInitial(): Promise<{
  seasonalEvents: SeasonalEventItem[];
  seasonalSettings: SeasonalAndAnalyticsSettings;
}> {
  try {
    const conn = await connectDB();
    if (!conn) {
      return {
        seasonalEvents: [],
        seasonalSettings: { ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS },
      };
    }

    const [eventsRaw, settingsDoc] = await Promise.all([
      SeasonalEvent.find({}).sort({ startDate: 1, priority: -1 }).lean(),
      SiteSettings.findOne({ key: "main" })
        .select(
          "animationMode manualEventId allowVisitorToggle globalGreetingEnabled trackingEnabled dataRetentionDays gaMeasurementId clarityProjectId"
        )
        .lean(),
    ]);

    return {
      seasonalEvents: JSON.parse(JSON.stringify(eventsRaw)) as SeasonalEventItem[],
      seasonalSettings: {
        ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
        ...((settingsDoc || {}) as Partial<SeasonalAndAnalyticsSettings>),
      },
    };
  } catch {
    return {
      seasonalEvents: [],
      seasonalSettings: { ...DEFAULT_SEASONAL_ANALYTICS_SETTINGS },
    };
  }
}
