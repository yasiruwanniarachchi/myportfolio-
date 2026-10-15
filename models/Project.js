import mongoose from "mongoose";

const ImageItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    order: { type: Number, default: 1 },
    caption: { type: String, default: "" },
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Project category is required"],
      trim: true,
      maxlength: [80, "Category cannot exceed 80 characters"],
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    detailedDescription: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, "Project image URL is required"],
    },
    images: {
      type: [ImageItemSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    liveUrl: {
      type: String,
      default: "",
    },
    githubUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation during hot-reload
const Project =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);

export default Project;
