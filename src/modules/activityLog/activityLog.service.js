const ActivityLog = require("./activityLog.model");

/**
 * Create a new activity log entry
 */
const logActivity = async ({ action, entity, entityId = null, performedBy, meta = {} }) => {
  try {
    await ActivityLog.create({ action, entity, entityId, performedBy, meta });
  } catch (err) {
    // Logging should never crash the main flow
    console.error("ActivityLog error:", err.message);
  }
};

/**
 * Get latest activity logs (default: last 10)
 */
const getActivityLogs = async ({ limit = 10, page = 1 } = {}) => {
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    ActivityLog.find()
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    ActivityLog.countDocuments(),
  ]);

  return {
    logs,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = { logActivity, getActivityLogs };
