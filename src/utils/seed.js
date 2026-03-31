require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");

const User = require("../modules/auth/auth.model");
const Category = require("../modules/category/category.model");
const Product = require("../modules/product/product.model");

const seedDB = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Category.deleteMany({});
  await Product.deleteMany({});

  console.log("🗑️  Cleared existing data");

  // Create demo users
  const hashedPassword = await bcrypt.hash("demo123456", 12);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@inventory.com",
    password: hashedPassword,
    role: "admin",
  });

  await User.create({
    name: "Demo Manager",
    email: "demo@inventory.com",
    password: hashedPassword,
    role: "manager",
  });

  console.log("👤 Demo users created");

  // Create categories
  const categories = await Category.insertMany([
    { name: "Electronics", createdBy: admin._id },
    { name: "Clothing", createdBy: admin._id },
    { name: "Grocery", createdBy: admin._id },
    { name: "Furniture", createdBy: admin._id },
  ]);

  console.log("📂 Categories created");

  // Create products
  await Product.insertMany([
    {
      name: "iPhone 13",
      category: categories[0]._id,
      price: 999,
      stock: 3,
      minStockThreshold: 5,
      status: "Active",
      createdBy: admin._id,
    },
    {
      name: "Samsung Galaxy S22",
      category: categories[0]._id,
      price: 799,
      stock: 10,
      minStockThreshold: 5,
      status: "Active",
      createdBy: admin._id,
    },
    {
      name: "Wireless Headphone",
      category: categories[0]._id,
      price: 149,
      stock: 0,
      minStockThreshold: 5,
      status: "Out of Stock",
      createdBy: admin._id,
    },
    {
      name: "T-Shirt (White)",
      category: categories[1]._id,
      price: 29,
      stock: 20,
      minStockThreshold: 10,
      status: "Active",
      createdBy: admin._id,
    },
    {
      name: "Denim Jeans",
      category: categories[1]._id,
      price: 59,
      stock: 4,
      minStockThreshold: 5,
      status: "Active",
      createdBy: admin._id,
    },
    {
      name: "Rice (5kg)",
      category: categories[2]._id,
      price: 15,
      stock: 50,
      minStockThreshold: 20,
      status: "Active",
      createdBy: admin._id,
    },
    {
      name: "Office Chair",
      category: categories[3]._id,
      price: 299,
      stock: 8,
      minStockThreshold: 3,
      status: "Active",
      createdBy: admin._id,
    },
  ]);

  console.log("📦 Products created");
  console.log("\n✅ Database seeded successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Demo Login Credentials:");
  console.log("  Admin   → admin@inventory.com / demo123456");
  console.log("  Manager → demo@inventory.com  / demo123456");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  mongoose.connection.close();
};

seedDB().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
