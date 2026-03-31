const express = require("express");
const cors = require("cors");
const errorMiddleware = require("./middleware/error.middleware");

// ── Route Imports ──────────────────────────────────────────────
const authRoute        = require("./modules/auth/auth.route");
const categoryRoute    = require("./modules/category/category.route");
const productRoute     = require("./modules/product/product.route");
const orderRoute       = require("./modules/order/order.route");
const restockRoute     = require("./modules/restock/restock.route");
const dashboardRoute   = require("./modules/dashboard/dashboard.route");
const activityLogRoute = require("./modules/activityLog/activityLog.route");

const app = express();

// ── Global Middleware ──────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health Check ───────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 Inventory Management API is running",
    version: "1.0.0",
    docs: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ── API Routes ─────────────────────────────────────────────────
app.use("/api/auth",           authRoute);
app.use("/api/categories",     categoryRoute);
app.use("/api/products",       productRoute);
app.use("/api/orders",         orderRoute);
app.use("/api/restock",        restockRoute);
app.use("/api/dashboard",      dashboardRoute);
app.use("/api/activity-logs",  activityLogRoute);

// ── 404 Handler ────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Global Error Handler (must be last) ───────────────────────
app.use(errorMiddleware);

module.exports = app;
