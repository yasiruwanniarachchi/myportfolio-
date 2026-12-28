import mongoose from "mongoose";

export const VISITOR_EVENT_TYPES = [
  "page_view",
  "project_view",
  "project_click",
  "cv_download",
  "contact_submit",
  "social_click",
  "animation_toggle",
];

export const DEVICE_TYPES = ["mobile", "tablet", "desktop"];

const VisitorEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: VISITOR_EVENT_TYPES,
      required: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 256,
    },
    target: {
      type: String,
      default: null,
      trim: true,
      maxlength: 160,
    },
    sessionHash: {
      type: String,
      required: true,
      maxlength: 128,
    },
    referrerSource: {
      type: String,
      default: "Direct",
      trim: true,
      maxlength: 100,
    },
    referrerUrl: {
      type: String,
      default: null,
      trim: true,
      maxlength: 300,
    },
    country: {
      type: String,
      default: "Unknown",
      trim: true,
      maxlength: 80,
    },
    city: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    deviceType: {
      type: String,
      enum: DEVICE_TYPES,
      default: "desktop",
    },
    browser: {
      type: String,
      default: "Other",
      trim: true,
      maxlength: 60,
    },
    os: {
      type: String,
      default: "Other",
      trim: true,
      maxlength: 60,
    },
    isBot: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    collection: "visitorEvents",
  }
);

VisitorEventSchema.index({ createdAt: -1 });
VisitorEventSchema.index({ eventType: 1, createdAt: -1 });
VisitorEventSchema.index({ path: 1 });
VisitorEventSchema.index({ sessionHash: 1, createdAt: -1 });

if (mongoose.models.VisitorEvent) {
  delete mongoose.models.VisitorEvent;
}

const VisitorEvent = mongoose.model("VisitorEvent", VisitorEventSchema);

export default VisitorEvent;
