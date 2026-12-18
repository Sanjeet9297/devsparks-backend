import ActivityLog from "../models/ActivityLog.js";

/**
 * Record an audit trail entry without throwing if logging fails.
 */
export async function logActivity({ action, actor = "System", target = "", tone = "blue" }) {
  try {
    await ActivityLog.create({ action, actor, target, tone });
  } catch (error) {
    console.error("[ActivityLog] Failed to record activity:", error.message);
  }
}
