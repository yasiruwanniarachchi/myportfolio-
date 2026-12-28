import mongoose from "mongoose";

export const ANIMATION_PRESETS = [
  "none",
  "newyear_fireworks",
  "christmas_snow",
  "sinhala_tamil_newyear",
  "vesak_lanterns",
  "poson_glow",
  "thai_pongal",
  "independence_lk",
  "valentine_hearts",
  "eid_crescent_stars",
  "deepavali_diya",
  "holi_bokeh",
  "halloween_amber",
  "custom_confetti",
];

export const DURATION_TYPES = ["full_month", "date_range"];
export const INTENSITY_LEVELS = ["low", "medium", "high"];

const SeasonalEventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
      maxlength: [120, "Event name cannot exceed 120 characters"],
    },
    slug: {
      type: String,
      required: [true, "Event slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    animationPreset: {
      type: String,
      enum: ANIMATION_PRESETS,
      default: "none",
      required: true,
    },
    durationType: {
      type: String,
      enum: DURATION_TYPES,
      default: "date_range",
    },
    month: {
      type: Number,
      min: 1,
      max: 12,
      default: null,
    },
    startDate: {
      type: String,
      required: [true, "Start date (YYYY-MM-DD) is required"],
      trim: true,
    },
    endDate: {
      type: String,
      required: [true, "End date (YYYY-MM-DD) is required"],
      trim: true,
    },
    greetingStartDate: {
      type: String,
      default: null,
      trim: true,
    },
    greetingEndDate: {
      type: String,
      default: null,
      trim: true,
    },
    isRecurringYearly: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 50,
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
    intensity: {
      type: String,
      enum: INTENSITY_LEVELS,
      default: "low",
    },
    accentColors: {
      type: [String],
      default: ["#3b82f6", "#6366f1", "#f59e0b"],
    },
    greetingText: {
      type: String,
      default: "",
      trim: true,
      maxlength: [200, "Greeting text cannot exceed 200 characters"],
    },
    showGreetingBanner: {
      type: Boolean,
      default: true,
    },
    showOnMobile: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "seasonalEvents",
  }
);

SeasonalEventSchema.index({ isEnabled: 1, priority: -1 });

if (mongoose.models.SeasonalEvent) {
  delete mongoose.models.SeasonalEvent;
}

const SeasonalEvent = mongoose.model("SeasonalEvent", SeasonalEventSchema);

export default SeasonalEvent;
