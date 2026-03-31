const orderService = require("./order.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse, errorResponse } = require("../../utils/response");

/**
 * POST /api/orders
 */
const createOrder = asyncHandler(async (req, res) => {
  const { customerName, items } = req.body;

  if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
    return errorResponse(res, 400, "Customer name and at least one item are required");
  }

  const order = await orderService.createOrder(req.body, req.user.id);
  return successResponse(res, 201, "Order created successfully", order);
});

/**
 * GET /api/orders
 * Supports: ?status=Pending&search=john&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=10
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, startDate, endDate, page, limit } = req.query;
  const result = await orderService.getAllOrders({ status, search, startDate, endDate, page, limit });
  return successResponse(res, 200, "Orders fetched successfully", result);
});

/**
 * GET /api/orders/:id
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  return successResponse(res, 200, "Order fetched successfully", order);
});

/**
 * PATCH /api/orders/:id/status
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, cancelReason } = req.body;

  const validStatuses = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
  if (!status || !validStatuses.includes(status)) {
    return errorResponse(res, 400, `Status must be one of: ${validStatuses.join(", ")}`);
  }

  const order = await orderService.updateOrderStatus(req.params.id, status, req.user.id, cancelReason);
  return successResponse(res, 200, "Order status updated successfully", order);
});

/**
 * PATCH /api/orders/:id/cancel
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const { cancelReason } = req.body;
  const order = await orderService.cancelOrder(req.params.id, req.user.id, cancelReason);
  return successResponse(res, 200, "Order cancelled successfully", order);
});

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
