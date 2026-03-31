const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"],
      maxlength: [100, "Product name cannot exceed 100 characters"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    minStockThreshold: {
      type: Number,
      required: [true, "Minimum stock threshold is required"],
      min: [0, "Threshold cannot be negative"],
      default: 5,
    },
    status: {
      type: String,
      enum: ["Active", "Out of Stock"],
      default: "Active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-update status based on stock before saving
productSchema.pre("save", function (next) {
  if (this.stock === 0) {
    this.status = "Out of Stock";
  } else if (this.stock > 0 && this.status === "Out of Stock") {
    this.status = "Active";
  }
  next();
});

module.exports = mongoose.model("Product", productSchema);
