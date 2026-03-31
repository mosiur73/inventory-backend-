const mongoose = require("mongoose");

const restockSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true, // One entry per product in the queue
    },
    currentStock: {
      type: Number,
      required: true,
    },
    minStockThreshold: {
      type: Number,
      required: true,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Auto-calculate priority based on stock vs threshold ratio
 *   stock === 0                  → High
 *   stock < threshold * 0.5      → High
 *   stock < threshold            → Medium
 *   stock >= threshold           → Low
 */
restockSchema.pre("save", function (next) {
  if (this.currentStock === 0) {
    this.priority = "High";
  } else if (this.currentStock < this.minStockThreshold * 0.5) {
    this.priority = "High";
  } else if (this.currentStock < this.minStockThreshold) {
    this.priority = "Medium";
  } else {
    this.priority = "Low";
  }
  next();
});

module.exports = mongoose.model("Restock", restockSchema);
