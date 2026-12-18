const Ticket = require("../models/Ticket");

const getDashboardStats = async (req, res) => {
  const filter =
    req.user.role === "AGENT"
      ? {}
      : { createdBy: req.user._id };

  const [total, open, inProgress, resolved, closed] =
    await Promise.all([
      Ticket.countDocuments(filter),
      Ticket.countDocuments({ ...filter, status: "OPEN" }),
      Ticket.countDocuments({ ...filter, status: "IN_PROGRESS" }),
      Ticket.countDocuments({ ...filter, status: "RESOLVED" }),
      Ticket.countDocuments({ ...filter, status: "CLOSED" }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      total,
      open,
      inProgress,
      resolved,
      closed,
    },
  });
};

module.exports = { getDashboardStats };