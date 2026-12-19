
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const router = express.Router();

const {
  register,
  registerAgent,
  createAgent,
  login,
  getMe,
} = require("../controllers/auth.controller");

const { protect } = require("../middlewares/auth.middleware");

const agentCreationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.post("/register", register);
router.post("/agent/register", agentCreationLimiter, registerAgent);
router.post("/agents", agentCreationLimiter, createAgent);
router.post("/login", login);
router.get("/me", protect, getMe);

module.exports = router;
