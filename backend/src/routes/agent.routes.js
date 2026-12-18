const express = require("express");
const { getAgents } = require("../controllers/agent.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", protect, authorize("AGENT"), getAgents);

module.exports = router;
