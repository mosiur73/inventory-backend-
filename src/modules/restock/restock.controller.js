const restockService = require("./restock.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse, errorResponse } = require("../../utils/response");

/**
 * GET /api/restock
 */
const getRestockQueue = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await restockService.getRestockQueue({ page, limit });
  return successResponse(res, 200, "Restock queue fetched successfully", result);
});

/**
 * PATCH /api/restock/:id/restock
 * Add stock to a product from the queue
 */
const restockFromQueue = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  if (!quantity) return errorResponse(res, 400, "Quantity is required");

  const result = await restockService.restockFromQueue(req.params.id, quantity, req.user.id);
  return successResponse(
    res,
    200,
    result.removed
      ? "Product restocked and removed from queue"
      : "Product restocked, still below threshold",
    result.product
  );
});

/**
 * DELETE /api/restock/:id
 * Remove item from restock queue
 */
const removeFromQueue = asyncHandler(async (req, res) => {
  await restockService.removeFromQueue(req.params.id, req.user.id);
  return successResponse(res, 200, "Item removed from restock queue");
});

module.exports = { getRestockQueue, restockFromQueue, removeFromQueue };
