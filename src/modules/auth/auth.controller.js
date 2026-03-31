const authService = require("./auth.service");
const asyncHandler = require("../../utils/asyncHandler");
const { successResponse, errorResponse } = require("../../utils/response");

/**
 * POST /api/auth/signup
 * Register a new user
 */
const signup = asyncHandler(async (req, res) => {
  const result = await authService.createUser(req.body);
  return successResponse(res, 201, "User created successfully", result);
});

/**
 * POST /api/auth/login
 * Login user and get token
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return errorResponse(res, 400, "Email and password are required");
  }

  const result = await authService.loginUser(email, password);
  return successResponse(res, 200, "Login successful", result);
});

/**
 * GET /api/auth/me
 * Get current logged-in user profile
 */
const getMe = asyncHandler(async (req, res) => {
  const result = await authService.getUserProfile(req.user.id);
  return successResponse(res, 200, "Profile fetched successfully", result);
});

module.exports = { signup, login, getMe };
