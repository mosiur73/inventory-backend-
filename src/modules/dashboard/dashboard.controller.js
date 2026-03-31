const dashboardService = require("./dashboard.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse } = require("../../utils/response");

/**
 * GET /api/dashboard
 * Returns all key metrics, product summary, order breakdown & chart data
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats();
  return successResponse(res, 200, "Dashboard stats fetched successfully", stats);
});

module.exports = { getDashboardStats };
