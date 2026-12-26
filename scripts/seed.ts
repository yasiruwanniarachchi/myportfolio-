/**
 * Idempotent one-time MongoDB seed script for <YASHUU /> CMS Portfolio.
 *
 * Run with:
 *   npm run seed
 * (or: node --experimental-strip-types scripts/seed.ts)
 *
 * Safe to run multiple times: only populates empty collections and creates
 * the singleton siteSettings document if missing. Never overwrites existing edits.
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import Experience from "../models/Experience.js";
import SkillCategory from "../models/SkillCategory.js";
import Education from "../models/Education.js";
import Award from "../models/Award.js";
import Certification from "../models/Certification.js";
import Leadership from "../models/Leadership.js";
import SiteSettings from "../models/SiteSettings.js";
import {
  DEFAULT_AWARDS,
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_LEADERSHIP,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
} from "../lib/seedDefaults.ts";

function loadEnvFile(filename: string) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("<username>")) {
    console.error("ERROR: MONGODB_URI is missing or unconfigured in .env.local");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log("Connected! Running idempotent seed...\n");

  const existingSettings = await SiteSettings.findOne({ key: "main" }).lean();
  if (!existingSettings) {
    await SiteSettings.create(DEFAULT_SITE_SETTINGS);
    console.log("✓ siteSettings: inserted default singleton");
  } else {
    console.log("• siteSettings: already exists (skipped)");
  }

  const tasks: Array<{
    name: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: mongoose.Model<any>;
    items: unknown[];
  }> = [
    { name: "experiences", model: Experience, items: DEFAULT_EXPERIENCES },
    {
      name: "skillCategories",
      model: SkillCategory,
      items: DEFAULT_SKILL_CATEGORIES,
    },
    { name: "education", model: Education, items: DEFAULT_EDUCATION },
    { name: "awards", model: Award, items: DEFAULT_AWARDS },
    {
      name: "certifications",
      model: Certification,
      items: DEFAULT_CERTIFICATIONS,
    },
    { name: "leadership", model: Leadership, items: DEFAULT_LEADERSHIP },
  ];

  for (const task of tasks) {
    const count = await task.model.countDocuments();
    if (count === 0) {
      await task.model.insertMany(task.items);
      console.log(`✓ ${task.name}: inserted ${task.items.length} records`);
    } else {
      console.log(`• ${task.name}: already has ${count} record(s) (skipped)`);
    }
  }

  console.log("\nSeed complete! Projects collection is intentionally left untouched.");
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed failed:", err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});
