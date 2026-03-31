const Category = require("./category.model");

/**
 * Create a new category
 */
const createCategory = async (name, userId) => {
  const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, "i") } });
  if (existing) {
    throw new Error("Category with this name already exists");
  }

  const category = await Category.create({ name, createdBy: userId });
  return category;
};

/**
 * Get all categories
 */
const getAllCategories = async () => {
  const categories = await Category.find()
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });
  return categories;
};

/**
 * Get category by ID
 */
const getCategoryById = async (id) => {
  const category = await Category.findById(id).populate("createdBy", "name email");
  if (!category) {
    throw new Error("Category not found");
  }
  return category;
};

/**
 * Update category
 */
const updateCategory = async (id, name, userId) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new Error("Category not found");
  }

  // Check duplicate name (excluding current)
  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${name}$`, "i") },
    _id: { $ne: id },
  });
  if (existing) {
    throw new Error("Category with this name already exists");
  }

  category.name = name;
  await category.save();
  return category;
};

/**
 * Delete category
 */
const deleteCategory = async (id) => {
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    throw new Error("Category not found");
  }
  return category;
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
