const express = require("express");
const { getNotifications } = require("../controllers/notification.controller");
const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", protect, getNotifications);

module.exports = router;
