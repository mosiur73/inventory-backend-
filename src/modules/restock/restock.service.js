const Restock = require("./restock.model");
const Product = require("../product/product.model");
const { logActivity } = require("../activityLog/activityLog.service");

/**
 * Get all restock queue items
 * Ordered by: priority (High first), then lowest stock
 */
const getRestockQueue = async ({ page = 1, limit = 10 } = {}) => {
  const priorityOrder = { High: 1, Medium: 2, Low: 3 };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Restock.find({ resolvedAt: null })
      .populate({
        path: "product",
        select: "name price stock minStockThreshold status",
        populate: { path: "category", select: "name" },
      })
      .sort({ currentStock: 1 }) // Lowest stock first
      .skip(skip)
      .limit(Number(limit)),
    Restock.countDocuments({ resolvedAt: null }),
  ]);

  // Sort in memory by priority then stock
  const sorted = items.sort((a, b) => {
    const pa = priorityOrder[a.priority] || 3;
    const pb = priorityOrder[b.priority] || 3;
    if (pa !== pb) return pa - pb;
    return a.currentStock - b.currentStock;
  });

  return {
    queue: sorted,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Manually restock a product from the queue
 */
const restockFromQueue = async (restockId, quantity, userId) => {
  if (!quantity || quantity <= 0) throw new Error("Quantity must be greater than 0");

  const restockItem = await Restock.findById(restockId).populate("product");
  if (!restockItem) throw new Error("Restock queue item not found");

  const product = await Product.findById(restockItem.product._id);
  if (!product) throw new Error("Product not found");

  // Update product stock
  product.stock += Number(quantity);
  await product.save(); // triggers status pre-save hook

  // Update restock queue entry
  restockItem.currentStock = product.stock;

  // If stock is now above threshold, mark as resolved
  if (product.stock >= product.minStockThreshold) {
    restockItem.resolvedAt = new Date();
    await restockItem.deleteOne(); // Remove from queue
  } else {
    await restockItem.save(); // Update with new stock level
  }

  await logActivity({
    action: `Stock updated for "${product.name}" (+${quantity} units, total: ${product.stock})`,
    entity: "Restock",
    entityId: product._id,
    performedBy: userId,
    meta: { addedQuantity: quantity, newStock: product.stock },
  });

  return { product, removed: product.stock >= product.minStockThreshold };
};

/**
 * Remove item from restock queue manually
 */
const removeFromQueue = async (restockId, userId) => {
  const restockItem = await Restock.findById(restockId).populate("product", "name");
  if (!restockItem) throw new Error("Restock queue item not found");

  const productName = restockItem.product?.name || "Unknown";
  await restockItem.deleteOne();

  await logActivity({
    action: `"${productName}" removed from Restock Queue manually`,
    entity: "Restock",
    entityId: restockItem.product?._id,
    performedBy: userId,
  });

  return restockItem;
};

/**
 * Get restock queue count (for dashboard)
 */
const getRestockCount = async () => {
  return Restock.countDocuments({ resolvedAt: null });
};

module.exports = {
  getRestockQueue,
  restockFromQueue,
  removeFromQueue,
  getRestockCount,
};
