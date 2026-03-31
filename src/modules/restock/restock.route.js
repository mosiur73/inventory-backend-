const express = require("express");
const { getRestockQueue, restockFromQueue, removeFromQueue } = require("./restock.controller");
const auth = require("../../middleware/auth.middleware");

const router = express.Router();

router.use(auth());

router.get("/", getRestockQueue);
router.patch("/:id/restock", restockFromQueue);
router.delete("/:id", removeFromQueue);

module.exports = router;
