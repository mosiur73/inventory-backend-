const activityLogService = require("./activityLog.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse } = require("../../utils/response");

/**
 * GET /api/activity-logs
 * Get paginated activity logs
 */
const getActivityLogs = asyncHandler(async (req, res) => {
  const { limit = 10, page = 1 } = req.query;
  const result = await activityLogService.getActivityLogs({ limit, page });
  return successResponse(res, 200, "Activity logs fetched successfully", result);
});

module.exports = { getActivityLogs };
