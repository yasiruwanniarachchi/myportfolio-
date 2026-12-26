import mongoose from "mongoose";

const AwardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Award title is required"],
      trim: true,
    },
    rank: {
      type: String,
      required: [true, "Award rank is required"],
      trim: true,
    },
    event: {
      type: String,
      default: "",
      trim: true,
    },
    organization: {
      type: String,
      default: "",
      trim: true,
    },
    year: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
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
    collection: "awards",
  }
);

const Award = mongoose.models.Award || mongoose.model("Award", AwardSchema);

export default Award;
