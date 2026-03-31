const express = require("express");
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  restockProduct,
} = require("./product.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

// All routes protected
router.use(auth());

router.post("/", createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.put("/:id", updateProduct);
router.delete("/:id", auth("admin"), deleteProduct);
router.patch("/:id/restock", restockProduct);

module.exports = router;
