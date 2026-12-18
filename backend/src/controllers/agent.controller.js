const User = require("../models/User");

exports.getAgents = async (req, res) => {
  const agents = await User.find({ role: "AGENT" })
    .select("name email")
    .sort({ name: 1 });

  res.json({
    success: true,
    data: { agents },
  });
};
