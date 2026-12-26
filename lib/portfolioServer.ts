import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import Experience from "@/models/Experience";
import SkillCategory from "@/models/SkillCategory";
import Education from "@/models/Education";
import Award from "@/models/Award";
import Certification from "@/models/Certification";
import Leadership from "@/models/Leadership";
import SiteSettings from "@/models/SiteSettings";
import { normalizeProject } from "@/lib/normalizeProject";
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
