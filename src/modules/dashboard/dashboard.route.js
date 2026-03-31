const express = require("express");
const { getDashboardStats } = require("./dashboard.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/", auth(), getDashboardStats);

module.exports = router;
