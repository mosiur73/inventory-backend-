const Order = require("./order.model");
const Product = require("../product/product.model");
const { syncRestockQueue } = require("../product/product.service");
const { logActivity } = require("../activityLog/activityLog.service");

/**
 * Validate order items:
 *  - No duplicate products
 *  - Product must exist & be Active
 *  - Sufficient stock
 */
const validateOrderItems = async (items) => {
  // 1. Check for duplicate product entries in the same order
  const productIds = items.map((i) => String(i.product));
  const uniqueIds = new Set(productIds);
  if (uniqueIds.size !== productIds.length) {
    throw new Error("This product is already added to the order.");
  }

  const validatedItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product).populate("category", "name");

    if (!product) {
      throw new Error(`Product not found: ${item.product}`);
    }

    // 2. Prevent ordering inactive products
    if (product.status === "Out of Stock" || product.stock === 0) {
      throw new Error(`"${product.name}" is currently unavailable.`);
    }

    // 3. Check sufficient stock
    if (item.quantity > product.stock) {
      throw new Error(
        `Only ${product.stock} item(s) available in stock for "${product.name}".`
      );
    }

    validatedItems.push({
      product: product._id,
      productName: product.name,
      quantity: item.quantity,
      priceAtOrder: product.price,
      _productRef: product, // temp reference for stock deduction
    });
  }

  return validatedItems;
};

/**
 * Create a new order
 */
const createOrder = async (payload, userId) => {
  const { customerName, items } = payload;

  // Validate & enrich items
  const validatedItems = await validateOrderItems(items);

  // Calculate total price
  const totalPrice = validatedItems.reduce(
    (sum, item) => sum + item.priceAtOrder * item.quantity,
    0
  );

  // Deduct stock for each product
  for (const item of validatedItems) {
    const product = item._productRef;
    product.stock -= item.quantity;
    await product.save(); // triggers pre-save status update
    await syncRestockQueue(product);
  }

  // Strip temp _productRef before saving
  const orderItems = validatedItems.map(({ _productRef, ...rest }) => rest);

  const order = await Order.create({
    customerName,
    items: orderItems,
    totalPrice,
    createdBy: userId,
  });

  await order.populate([
    { path: "items.product", select: "name price stock status" },
    { path: "createdBy", select: "name email" },
  ]);

  await logActivity({
    action: `Order ${order.orderNumber} created for "${customerName}"`,
    entity: "Order",
    entityId: order._id,
    performedBy: userId,
    meta: { totalPrice, itemCount: orderItems.length },
  });

  return order;
};

/**
 * Get all orders with filter & pagination
 */
const getAllOrders = async ({ status, search, startDate, endDate, page = 1, limit = 10 }) => {
  const query = {};

  if (status) query.status = status;

  if (search) {
    query.$or = [
      { customerName: { $regex: search, $options: "i" } },
      { orderNumber: { $regex: search, $options: "i" } },
    ];
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("items.product", "name price")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  return {
    orders,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get order by ID
 */
const getOrderById = async (id) => {
  const order = await Order.findById(id)
    .populate("items.product", "name price stock status")
    .populate("createdBy", "name email");

  if (!order) throw new Error("Order not found");
  return order;
};

/**
 * Update order status
 * Rules:
 *  - Cannot update a Cancelled order
 *  - Cancelling → restore stock
 */
const updateOrderStatus = async (id, status, userId, cancelReason = null) => {
  const order = await Order.findById(id);
  if (!order) throw new Error("Order not found");

  if (order.status === "Cancelled") {
    throw new Error("Cannot update a cancelled order");
  }

  const previousStatus = order.status;

  // If cancelling → restore stock
  if (status === "Cancelled") {
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
        await syncRestockQueue(product);
      }
    }
    order.cancelReason = cancelReason || "No reason provided";
  }

  order.status = status;
  await order.save();

  await order.populate([
    { path: "items.product", select: "name price stock" },
    { path: "createdBy", select: "name email" },
  ]);

  await logActivity({
    action: `Order ${order.orderNumber} status changed: ${previousStatus} → ${status}`,
    entity: "Order",
    entityId: order._id,
    performedBy: userId,
    meta: { previousStatus, newStatus: status },
  });

  return order;
};

/**
 * Cancel order (shorthand)
 */
const cancelOrder = async (id, userId, cancelReason) => {
  return updateOrderStatus(id, "Cancelled", userId, cancelReason);
};

/**
 * Get order statistics for dashboard
 */
const getOrderStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const [todayOrders, statusBreakdown, revenueToday] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } }),
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          status: { $ne: "Cancelled" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
  ]);

  return {
    todayOrders,
    statusBreakdown,
    revenueToday: revenueToday[0]?.total || 0,
  };
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrderStats,
};
