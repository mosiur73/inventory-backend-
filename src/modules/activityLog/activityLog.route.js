const express = require("express");
const { getActivityLogs } = require("./activityLog.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/", auth(), getActivityLogs);

module.exports = router;
