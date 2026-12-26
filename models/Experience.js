import mongoose from "mongoose";

const ExperienceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Experience", "Field Deployment"],
      default: "Experience",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, "Organization is required"],
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    period: {
      type: String,
      default: "",
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    techStack: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "experiences",
  }
);

const Experience =
  mongoose.models.Experience || mongoose.model("Experience", ExperienceSchema);

export default Experience;
