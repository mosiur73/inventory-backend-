const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./auth.model");

const secret = process.env.JWT_SECRET;

/**
 * Register a new user
 */
const createUser = async (payload) => {
  const { name, email, password, role } = payload;

  // Check if email already exists
  const exists = await User.findOne({ email });
  if (exists) {
    throw new Error("Email already registered!");
  }

  // Hash password with cost factor 12
  const hashPassword = await bcrypt.hash(password, 12);

  // Create user in MongoDB
  const user = await User.create({
    name,
    email,
    password: hashPassword,
    role: role || "manager",
  });

  // Remove sensitive fields before returning
  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.__v;

  return userObj;
};

/**
 * Login user and return JWT token
 */
const loginUser = async (email, password) => {
  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("User not found!");
  }

  // Compare password
  const matchPassword = await bcrypt.compare(password, user.password);
  if (!matchPassword) {
    throw new Error("Invalid Credentials!");
  }

  // Build JWT payload
  const jwtPayload = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, secret, { expiresIn: "7d" });

  // Clean up user object
  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.__v;

  return { token, user: userObj };
};

/**
 * Get user profile by id
 */
const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select("-password -__v");
  if (!user) {
    throw new Error("User not found!");
  }
  return user;
};

module.exports = { createUser, loginUser, getUserProfile };
