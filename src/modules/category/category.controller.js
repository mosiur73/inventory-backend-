const categoryService = require("./category.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse, errorResponse } = require("../../utils/response");

/**
 * POST /api/categories
 */
const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) return errorResponse(res, 400, "Category name is required");

  const category = await categoryService.createCategory(name, req.user.id);
  return successResponse(res, 201, "Category created successfully", category);
});

/**
 * GET /api/categories
 */
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories();
  return successResponse(res, 200, "Categories fetched successfully", categories);
});

/**
 * GET /api/categories/:id
 */
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  return successResponse(res, 200, "Category fetched successfully", category);
});

/**
 * PUT /api/categories/:id
 */
const updateCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) return errorResponse(res, 400, "Category name is required");

  const category = await categoryService.updateCategory(req.params.id, name, req.user.id);
  return successResponse(res, 200, "Category updated successfully", category);
});

/**
 * DELETE /api/categories/:id  (Admin only)
 */
const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  return successResponse(res, 200, "Category deleted successfully");
});

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
