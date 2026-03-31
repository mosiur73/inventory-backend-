const express = require("express");
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("./category.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

// All routes require authentication
router.use(auth());

router.post("/", createCategory);
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.put("/:id", updateCategory);
router.delete("/:id", auth("admin"), deleteCategory); // Admin only

module.exports = router;
