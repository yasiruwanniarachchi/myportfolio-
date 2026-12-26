import connectDB from "@/lib/mongodb";
import Experience from "@/models/Experience";
import SkillCategory from "@/models/SkillCategory";
import Education from "@/models/Education";
import Award from "@/models/Award";
import Certification from "@/models/Certification";
import Leadership from "@/models/Leadership";
import SiteSettings from "@/models/SiteSettings";
import {
  DEFAULT_AWARDS,
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_LEADERSHIP,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
} from "@/lib/seedDefaults";

export interface SeedSummary {
  siteSettings: "inserted" | "skipped";
  experiences: number;
  skillCategories: number;
  education: number;
  awards: number;
  certifications: number;
  leadership: number;
}

/**
 * Idempotent seed helper:
 * - Inserts initial documents ONLY into empty collections (or upserts singleton SiteSettings if absent).
 * - Never overwrites or duplicates existing records edited in /admin.
 */
export async function seedPortfolioDatabase(): Promise<SeedSummary> {
  const conn = await connectDB();
  if (!conn) {
    throw new Error("Could not connect to MongoDB. Check MONGODB_URI.");
  }

  const summary: SeedSummary = {
    siteSettings: "skipped",
    experiences: 0,
    skillCategories: 0,
    education: 0,
    awards: 0,
    certifications: 0,
    leadership: 0,
  };

  const existingSettings = await SiteSettings.findOne({ key: "main" }).lean();
  if (!existingSettings) {
    await SiteSettings.create(DEFAULT_SITE_SETTINGS);
    summary.siteSettings = "inserted";
  }

  if ((await Experience.countDocuments()) === 0) {
    await Experience.insertMany(DEFAULT_EXPERIENCES);
    summary.experiences = DEFAULT_EXPERIENCES.length;
  }

  if ((await SkillCategory.countDocuments()) === 0) {
    await SkillCategory.insertMany(DEFAULT_SKILL_CATEGORIES);
    summary.skillCategories = DEFAULT_SKILL_CATEGORIES.length;
  }

  if ((await Education.countDocuments()) === 0) {
    await Education.insertMany(DEFAULT_EDUCATION);
    summary.education = DEFAULT_EDUCATION.length;
  }

  if ((await Award.countDocuments()) === 0) {
    await Award.insertMany(DEFAULT_AWARDS);
    summary.awards = DEFAULT_AWARDS.length;
  }

  if ((await Certification.countDocuments()) === 0) {
    await Certification.insertMany(DEFAULT_CERTIFICATIONS);
    summary.certifications = DEFAULT_CERTIFICATIONS.length;
  }

  if ((await Leadership.countDocuments()) === 0) {
    await Leadership.insertMany(DEFAULT_LEADERSHIP);
    summary.leadership = DEFAULT_LEADERSHIP.length;
  }

  return summary;
}
