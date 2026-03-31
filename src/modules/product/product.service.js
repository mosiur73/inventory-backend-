const Product = require("./product.model");
const Restock = require("../restock/restock.model");
const { logActivity } = require("../activityLog/activityLog.service");

/**
 * Sync product to restock queue based on stock level
 */
const syncRestockQueue = async (product) => {
  if (product.stock < product.minStockThreshold) {
    // Upsert into restock queue
    await Restock.findOneAndUpdate(
      { product: product._id },
      {
        product: product._id,
        currentStock: product.stock,
        minStockThreshold: product.minStockThreshold,
        resolvedAt: null,
      },
      { upsert: true, new: true, runValidators: true }
    );
  } else {
    // Remove from restock queue if stock is sufficient
    await Restock.findOneAndDelete({ product: product._id });
  }
};

/**
 * Create a new product
 */
const createProduct = async (payload, userId) => {
  const { name, category, price, stock, minStockThreshold } = payload;

  const product = await Product.create({
    name,
    category,
    price,
    stock: stock || 0,
    minStockThreshold: minStockThreshold || 5,
    createdBy: userId,
  });

  // Populate for response
  await product.populate("category", "name");

  // Sync restock queue
  await syncRestockQueue(product);

  // Log activity
  await logActivity({
    action: `Product "${product.name}" added`,
    entity: "Product",
    entityId: product._id,
    performedBy: userId,
  });

  // Log if added to restock queue
  if (product.stock < product.minStockThreshold) {
    await logActivity({
      action: `Product "${product.name}" added to Restock Queue`,
      entity: "Restock",
      entityId: product._id,
      performedBy: userId,
    });
  }

  return product;
};

/**
 * Get all products with search, filter, pagination
 */
const getAllProducts = async ({ search, category, status, page = 1, limit = 10 }) => {
  const query = {};

  if (search) {
    query.name = { $regex: search, $options: "i" };
  }
  if (category) {
    query.category = category;
  }
  if (status) {
    query.status = status;
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  return {
    products,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get product by ID
 */
const getProductById = async (id) => {
  const product = await Product.findById(id)
    .populate("category", "name")
    .populate("createdBy", "name email");

  if (!product) throw new Error("Product not found");
  return product;
};

/**
 * Update product
 */
const updateProduct = async (id, payload, userId) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");

  const { name, category, price, stock, minStockThreshold } = payload;

  if (name !== undefined) product.name = name;
  if (category !== undefined) product.category = category;
  if (price !== undefined) product.price = price;
  if (stock !== undefined) product.stock = stock;
  if (minStockThreshold !== undefined) product.minStockThreshold = minStockThreshold;

  await product.save(); // triggers pre-save hook for status
  await product.populate("category", "name");

  // Sync restock queue
  await syncRestockQueue(product);

  await logActivity({
    action: `Product "${product.name}" updated`,
    entity: "Product",
    entityId: product._id,
    performedBy: userId,
  });

  return product;
};

/**
 * Delete product
 */
const deleteProduct = async (id, userId) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");

  // Remove from restock queue if present
  await Restock.findOneAndDelete({ product: id });

  await product.deleteOne();

  await logActivity({
    action: `Product "${product.name}" deleted`,
    entity: "Product",
    entityId: product._id,
    performedBy: userId,
  });

  return product;
};

/**
 * Restock a product manually (update stock)
 */
const restockProduct = async (id, quantity, userId) => {
  if (!quantity || quantity <= 0) throw new Error("Quantity must be greater than 0");

  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");

  product.stock += Number(quantity);
  await product.save();
  await product.populate("category", "name");

  // Sync restock queue
  await syncRestockQueue(product);

  await logActivity({
    action: `Stock updated for "${product.name}" (+${quantity} units, total: ${product.stock})`,
    entity: "Product",
    entityId: product._id,
    performedBy: userId,
    meta: { addedQuantity: quantity, newStock: product.stock },
  });

  return product;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  restockProduct,
  syncRestockQueue,
};
