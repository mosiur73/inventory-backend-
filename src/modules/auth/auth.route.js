const express = require("express");
const { signup, login, getMe } = require("./auth.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected route
router.get("/me", auth(), getMe);

module.exports = router;
