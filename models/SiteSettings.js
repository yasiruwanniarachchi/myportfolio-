import mongoose from "mongoose";

const StatCardSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    value: { type: String, default: "" },
    label: { type: String, required: true },
    subtext: { type: String, default: "" },
    icon: { type: String, default: "⚡" },
    dynamicSource: {
      type: String,
      enum: ["projects", "skillCategories", "awards", "none"],
      default: "none",
    },
  },
  { _id: false }
);

const SocialLinkSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    platform: {
      type: String,
      enum: [
        "linkedin",
        "github",
        "whatsapp",
        "facebook",
        "instagram",
        "tiktok",
        "youtube",
        "website",
      ],
      default: "website",
    },
    name: { type: String, required: true },
    handle: { type: String, default: "" },
    action: { type: String, default: "" },
    url: { type: String, required: true },
    color: { type: String, default: "#3b82f6" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
      required: true,
    },
    brandLogo: {
      type: String,
      default: "<YASHUU />",
    },
    fullName: {
      type: String,
      default: "Yasiru Wanniarachchi",
    },
    statusBadge: {
      type: String,
      default: "AVAILABLE FOR EMBEDDED, IOT & SOFTWARE ROLES",
    },
    heroIntro: {
      type: String,
      default: "",
    },
    heroBadge: {
      type: String,
      default: "1st Runner-Up · Robotics",
    },
    typingRoles: {
      type: [String],
      default: [],
    },
    aboutText: {
      type: String,
      default: "",
    },
    aboutChips: {
      type: [String],
      default: [],
    },
    cvUrl: {
      type: String,
      default: "/Yasiru_Wanniarachchi_CV.pdf",
    },
    statsCards: {
      type: [StatCardSchema],
      default: [],
    },
    emails: {
      primary: { type: String, default: "" },
      secondary: { type: String, default: "" },
    },
    socialLinks: {
      type: [SocialLinkSchema],
      default: [],
    },
    // ── Seasonal Animation Engine Settings ──
    animationMode: {
      type: String,
      enum: ["auto", "manual", "off"],
      default: "auto",
    },
    manualEventId: {
      type: String,
      default: null,
    },
    allowVisitorToggle: {
      type: Boolean,
      default: true,
    },
    globalGreetingEnabled: {
      type: Boolean,
      default: true,
    },
    // ── Privacy-Friendly Analytics & Third-Party Integrations ──
    trackingEnabled: {
      type: Boolean,
      default: true,
    },
    dataRetentionDays: {
      type: Number,
      default: 180,
      min: 7,
      max: 1825,
    },
    gaMeasurementId: {
      type: String,
      default: "",
      trim: true,
    },
    clarityProjectId: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "siteSettings",
  }
);

if (mongoose.models.SiteSettings) {
  delete mongoose.models.SiteSettings;
}

const SiteSettings = mongoose.model("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
