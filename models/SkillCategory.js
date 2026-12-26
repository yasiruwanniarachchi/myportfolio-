import mongoose from "mongoose";

const SkillCategorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Skill category title is required"],
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
    },
    accentColor: {
      type: String,
      default: "#3b82f6",
      trim: true,
    },
    icon: {
      type: String,
      default: "⚡",
      trim: true,
    },
    skills: {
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
    collection: "skillCategories",
  }
);

const SkillCategory =
  mongoose.models.SkillCategory ||
  mongoose.model("SkillCategory", SkillCategorySchema);

export default SkillCategory;
