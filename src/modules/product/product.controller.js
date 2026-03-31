const productService = require("./product.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse, errorResponse } = require("../../utils/response");

/**
 * POST /api/products
 */
const createProduct = asyncHandler(async (req, res) => {
  const { name, category, price, stock, minStockThreshold } = req.body;

  if (!name || !category || price === undefined) {
    return errorResponse(res, 400, "Name, category, and price are required");
  }

  const product = await productService.createProduct(req.body, req.user.id);
  return successResponse(res, 201, "Product created successfully", product);
});

/**
 * GET /api/products
 * Supports: ?search=iphone&category=id&status=Active&page=1&limit=10
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const { search, category, status, page, limit } = req.query;
  const result = await productService.getAllProducts({ search, category, status, page, limit });
  return successResponse(res, 200, "Products fetched successfully", result);
});

/**
 * GET /api/products/:id
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return successResponse(res, 200, "Product fetched successfully", product);
});

/**
 * PUT /api/products/:id
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body, req.user.id);
  return successResponse(res, 200, "Product updated successfully", product);
});

/**
 * DELETE /api/products/:id  (Admin only)
 */
const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req.user.id);
  return successResponse(res, 200, "Product deleted successfully");
});

/**
 * PATCH /api/products/:id/restock
 * Manually add stock to a product
 */
const restockProduct = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  if (!quantity) return errorResponse(res, 400, "Quantity is required");

  const product = await productService.restockProduct(req.params.id, quantity, req.user.id);
  return successResponse(res, 200, "Product restocked successfully", product);
});

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  restockProduct,
};
