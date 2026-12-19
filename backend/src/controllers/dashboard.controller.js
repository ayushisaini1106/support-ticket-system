const Ticket = require("../models/Ticket");

const getDashboardStats = async (req, res) => {
  const isAgent = req.user.role === "AGENT";
  const filter = isAgent
    ? { assignedAgent: req.user._id }
    : { createdBy: req.user._id };
  const pendingFilter = isAgent
    ? { assignedAgent: null, status: "OPEN" }
    : { createdBy: req.user._id, status: "OPEN" };

  const [total, open, inProgress, resolved, closed, pending] =
    await Promise.all([
      Ticket.countDocuments(filter),
      Ticket.countDocuments({ ...filter, status: "OPEN" }),
      Ticket.countDocuments({ ...filter, status: "IN_PROGRESS" }),
      Ticket.countDocuments({ ...filter, status: "RESOLVED" }),
      Ticket.countDocuments({ ...filter, status: "CLOSED" }),
      Ticket.countDocuments(pendingFilter),
    ]);

  res.status(200).json({
    success: true,
    data: {
      total,
      totalAssigned: isAgent ? total : 0,
      open,
      inProgress,
      resolved,
      closed,
      pending,
    },
  });
};

module.exports = { getDashboardStats };