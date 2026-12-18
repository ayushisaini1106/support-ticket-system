const Ticket = require("../models/Ticket");
const User = require("../models/User");

exports.getNotifications = async (req, res) => {
  const ticketFilter =
    req.user.role === "AGENT"
      ? {}
      : { createdBy: req.user._id };

  const activities = await Ticket.aggregate([
    { $match: ticketFilter },
    { $unwind: "$activity" },
    { $match: { "activity.user": { $ne: req.user._id } } },
    { $sort: { "activity.createdAt": -1 } },
    { $limit: 15 },
    {
      $project: {
        _id: "$activity._id",
        ticketId: "$_id",
        ticketTitle: "$title",
        action: "$activity.action",
        message: "$activity.message",
        createdAt: "$activity.createdAt",
        actorId: "$activity.user",
      },
    },
  ]);

  const users = await User.find({
    _id: { $in: activities.map((activity) => activity.actorId) },
  }).select("name");
  const actorNames = new Map(
    users.map((user) => [user._id.toString(), user.name])
  );

  res.json({
    success: true,
    data: {
      notifications: activities.map((activity) => ({
        id: activity._id,
        ticketId: activity.ticketId,
        ticketTitle: activity.ticketTitle,
        action: activity.action,
        message: activity.message,
        createdAt: activity.createdAt,
        actorName: actorNames.get(activity.actorId.toString()) || "A user",
      })),
    },
  });
};
