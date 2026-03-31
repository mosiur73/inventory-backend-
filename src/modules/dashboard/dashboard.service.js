const Order = require("../order/order.model");
const Product = require("../product/product.model");
const Restock = require("../restock/restock.model");

/**
 * Get full dashboard stats
 */
const getDashboardStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const [
    totalOrdersToday,
    pendingOrders,
    completedOrders,
    lowStockCount,
    revenueToday,
    recentProducts,
    ordersByStatus,
    last7DaysRevenue,
  ] = await Promise.all([
    // Total orders today
    Order.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow },
    }),

    // Pending orders (all time)
    Order.countDocuments({ status: "Pending" }),

    // Completed orders (Delivered)
    Order.countDocuments({ status: "Delivered" }),

    // Low stock count (in restock queue)
    Restock.countDocuments({ resolvedAt: null }),

    // Revenue today (non-cancelled)
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          status: { $ne: "Cancelled" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),

    // Recent products with stock summary
    Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name stock minStockThreshold status"),

    // Orders grouped by status
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    // Last 7 days revenue chart data
    Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
          status: { $ne: "Cancelled" },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  // Build product summary (stock status)
  const productSummary = recentProducts.map((p) => ({
    _id: p._id,
    name: p.name,
    stock: p.stock,
    minStockThreshold: p.minStockThreshold,
    status: p.status,
    stockStatus: p.stock === 0
      ? "Out of Stock"
      : p.stock < p.minStockThreshold
      ? "Low Stock"
      : "OK",
    category: p.category?.name,
  }));

  // Format status breakdown
  const statusMap = {};
  ordersByStatus.forEach((s) => {
    statusMap[s._id] = s.count;
  });

  return {
    summary: {
      totalOrdersToday,
      pendingOrders,
      completedOrders,
      lowStockItemsCount: lowStockCount,
      revenueToday: revenueToday[0]?.total || 0,
    },
    ordersByStatus: statusMap,
    productSummary,
    last7DaysRevenue,
  };
};

module.exports = { getDashboardStats };
