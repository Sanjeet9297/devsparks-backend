import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    actor: {
      type: String,
      trim: true,
      default: "System",
    },
    target: {
      type: String,
      trim: true,
      default: "",
    },
    tone: {
      type: String,
      enum: ["orange", "blue", "green", "purple"],
      default: "blue",
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);
export default ActivityLog;
