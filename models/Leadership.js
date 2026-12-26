import mongoose from "mongoose";

const LeadershipSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, "Organization is required"],
      trim: true,
    },
    period: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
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
    collection: "leadership",
  }
);

const Leadership =
  mongoose.models.Leadership || mongoose.model("Leadership", LeadershipSchema);

export default Leadership;
