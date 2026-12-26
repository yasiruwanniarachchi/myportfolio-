import mongoose from "mongoose";

export const PROJECT_CATEGORY_ENUM = [
  "IoT & Embedded",
  "PCB & Hardware",
  "Robotics & 3D",
  "Software & AI",
];

export const PROJECT_STATUS_ENUM = ["Completed", "Ongoing", "Idea"];

const ProjectLinksSchema = new mongoose.Schema(
  {
    github: { type: String, default: "", trim: true },
    liveDemo: { type: String, default: "", trim: true },
    video: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [140, "Title cannot exceed 140 characters"],
    },
    category: {
      type: String,
      required: [true, "Project category is required"],
      enum: {
        values: PROJECT_CATEGORY_ENUM,
        message:
          "Category must be one of: IoT & Embedded, PCB & Hardware, Robotics & 3D, Software & AI",
      },
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUS_ENUM,
        message: "Status must be one of: Completed, Ongoing, Idea",
      },
      default: "Completed",
    },
    thumbnail: {
      type: String,
      required: [true, "Thumbnail image is required"],
      trim: true,
    },
    gallery: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: [500, "Short description cannot exceed 500 characters"],
    },
    fullDescription: {
      type: String,
      default: "",
      trim: true,
    },
    problem: {
      type: String,
      default: "",
      trim: true,
    },
    solution: {
      type: String,
      default: "",
      trim: true,
    },
    result: {
      type: String,
      default: "",
      trim: true,
    },
    techStack: {
      type: [String],
      default: [],
    },
    role: {
      type: String,
      default: "Lead Engineer",
      trim: true,
      maxlength: [100, "Role cannot exceed 100 characters"],
    },
    date: {
      type: String,
      default: "",
      trim: true,
      maxlength: [50, "Date cannot exceed 50 characters"],
    },
    isFeatured: {
      type: Boolean,
      default: true,
    },
    links: {
      type: ProjectLinksSchema,
      default: () => ({ github: "", liveDemo: "", video: "" }),
    },
    // Legacy flat link fields kept synced for backward compatibility
    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },
    liveDemoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    videoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "projects",
  }
);

if (mongoose.models.Project) {
  delete mongoose.models.Project;
}

const Project = mongoose.model("Project", ProjectSchema);

export default Project;
