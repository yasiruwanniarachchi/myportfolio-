import mongoose from "mongoose";

const EducationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      required: [true, "Degree is required"],
      trim: true,
    },
    institution: {
      type: String,
      required: [true, "Institution is required"],
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      default: "",
      trim: true,
    },
    researchFocus: {
      type: String,
      default: "",
      trim: true,
    },
    coursework: {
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
    collection: "education",
  }
);

const Education =
  mongoose.models.Education || mongoose.model("Education", EducationSchema);

export default Education;
