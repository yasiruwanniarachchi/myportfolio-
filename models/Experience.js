import mongoose from "mongoose";

const FieldDeploymentSubSchema = new mongoose.Schema(
  {
    id: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    period: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    techStack: { type: [String], default: [] },
    images: { type: [String], default: [] },
  },
  { _id: false }
);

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
      required: [true, "Role / Title is required"],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, "Company / Organization name is required"],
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
    fieldDeployments: {
      type: [FieldDeploymentSubSchema],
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

if (mongoose.models.Experience) {
  delete mongoose.models.Experience;
}

const Experience = mongoose.model("Experience", ExperienceSchema);

export default Experience;
