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
    certificateImage: {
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

if (mongoose.models.Award) {
  delete mongoose.models.Award;
}

const Award = mongoose.model("Award", AwardSchema);

export default Award;
