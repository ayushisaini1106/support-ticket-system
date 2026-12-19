
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const User = require("../models/User");

const isAgent = (user) => user.role === "AGENT";
const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const statuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

exports.createTicket = async (req, res) => {
  const { title, description, category, priority } =
    req.body && typeof req.body === "object" ? req.body : {};

  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    !title.trim() ||
    !description.trim() ||
    !category.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Title, description and category are required",
    });
  }

  if (priority !== undefined && !priorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: "Priority must be LOW, MEDIUM, HIGH or URGENT",
    });
  }

  const ticket = await Ticket.create({
    title,
    description,
    category,
    priority: priority || "MEDIUM",
    createdBy: req.user._id,
    activity: [
      {
        action: "CREATED",
        message: "Ticket created",
        user: req.user._id,
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Ticket created successfully",
    data: { ticket },
  });
};

exports.getTickets = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
  );

  const filter = {};
  const scope = req.query.scope || "all";

  if (!["all", "assigned", "unassigned"].includes(scope)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ticket scope",
    });
  }

  // Users can only view their own tickets.
  if (!isAgent(req.user)) {
    if (req.query.scope !== undefined) {
      return res.status(403).json({
        success: false,
        message: "Ticket scope filters are only available to agents",
      });
    }
    filter.createdBy = req.user._id;
  } else if (scope === "assigned") {
    filter.assignedAgent = req.user._id;
  } else if (scope === "unassigned") {
    filter.assignedAgent = null;
  }

  if (req.query.status) {
    if (!statuses.includes(req.query.status)) {
      return res.status(400).json({ success: false, message: "Invalid status filter" });
    }
    filter.status = req.query.status;
  }
  if (req.query.priority) {
    if (!priorities.includes(req.query.priority)) {
      return res.status(400).json({ success: false, message: "Invalid priority filter" });
    }
    filter.priority = req.query.priority;
  }
  if (req.query.category) {
    if (typeof req.query.category !== "string" || req.query.category.length > 80) {
      return res.status(400).json({ success: false, message: "Invalid category filter" });
    }
    filter.category = req.query.category;
  }

  if (req.query.search) {
    if (typeof req.query.search !== "string" || req.query.search.length > 100) {
      return res.status(400).json({ success: false, message: "Search must not exceed 100 characters" });
    }
    const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
    ];
  }

  const sortFields = {
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    priority: "priority",
    status: "status",
  };
  if (req.query.sort && !sortFields[req.query.sort]) {
    return res.status(400).json({ success: false, message: "Invalid sort field" });
  }
  if (req.query.order && !["asc", "desc"].includes(req.query.order)) {
    return res.status(400).json({ success: false, message: "Sort order must be asc or desc" });
  }
  const sortField = sortFields[req.query.sort] || "createdAt";
  const sortDirection = req.query.order === "asc" ? 1 : -1;

  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedAgent", "name email")
      .sort({ [sortField]: sortDirection })
      .skip((page - 1) * limit)
      .limit(limit),
    Ticket.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      tickets,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
};

exports.getTicketById = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate("createdBy", "name email")
    .populate("assignedAgent", "name email")
    .populate("activity.user", "name email role");

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found",
    });
  }

  if (
    !isAgent(req.user) &&
    ticket.createdBy._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "You cannot access this ticket",
    });
  }

  res.json({
    success: true,
    data: { ticket },
  });
};

exports.updateTicket = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found",
    });
  }

  const agent = isAgent(req.user);
  const owner = ticket.createdBy.toString() === req.user._id.toString();

  if (!agent && !owner) {
    return res.status(403).json({
      success: false,
      message: "You cannot update this ticket",
    });
  }

  const { title, description, category, priority, status } =
    req.body && typeof req.body === "object" ? req.body : {};
  const previousStatus = ticket.status;

  if (
    (title !== undefined && typeof title !== "string") ||
    (description !== undefined && typeof description !== "string") ||
    (category !== undefined && typeof category !== "string")
  ) {
    return res.status(400).json({
      success: false,
      message: "Title, description and category must be text",
    });
  }
  if (priority !== undefined && !priorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: "Priority must be LOW, MEDIUM, HIGH or URGENT",
    });
  }
  if (status !== undefined && !statuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ticket status",
    });
  }

  if (agent) {
    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (category !== undefined) ticket.category = category;
    if (priority !== undefined) ticket.priority = priority;
    if (status !== undefined) ticket.status = status;
  } else {
    // Users can edit their own open tickets, but cannot change status.
    if (ticket.status !== "OPEN") {
      return res.status(403).json({
        success: false,
        message: "Only open tickets can be edited by their owner",
      });
    }

    if (status !== undefined && status !== ticket.status) {
      return res.status(403).json({
        success: false,
        message: "Only agents can change ticket status",
      });
    }

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (category !== undefined) ticket.category = category;
    if (priority !== undefined) ticket.priority = priority;
  }

  const statusChanged = status !== undefined && status !== previousStatus;
  ticket.activity.push({
    action: statusChanged ? "STATUS_CHANGED" : "UPDATED",
    message: statusChanged
      ? `Status changed from ${previousStatus} to ${status}`
      : "Ticket details updated",
    user: req.user._id,
  });

  await ticket.save();

  res.json({
    success: true,
    message: "Ticket updated successfully",
    data: { ticket },
  });
};

exports.deleteTicket = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found",
    });
  }

  const agent = isAgent(req.user);
  const owner = ticket.createdBy.toString() === req.user._id.toString();

  if (!agent && !owner) {
    return res.status(403).json({
      success: false,
      message: "You cannot delete this ticket",
    });
  }

  if (!agent && ticket.status !== "OPEN") {
    return res.status(403).json({
      success: false,
      message: "Only open tickets can be deleted by their owner",
    });
  }

  await ticket.deleteOne();

  res.json({
    success: true,
    message: "Ticket deleted successfully",
  });
};

exports.assignTicket = async (req, res) => {
  const { agentId } =
    req.body && typeof req.body === "object" ? req.body : {};

  if (!mongoose.isValidObjectId(agentId)) {
    return res.status(400).json({
      success: false,
      message: "A valid agent ID is required",
    });
  }

  const agent = await User.findOne({
    _id: agentId,
    role: "AGENT",
  });

  if (!agent) {
    return res.status(404).json({
      success: false,
      message: "Agent not found",
    });
  }

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    {
      $set: { assignedAgent: agent._id },
      $push: {
        activity: {
          action: "ASSIGNED",
          message: `Assigned to ${agent.name}`,
          user: req.user._id,
        },
      },
    },
    { new: true, runValidators: true }
  )
    .populate("createdBy", "name email")
    .populate("assignedAgent", "name email")
    .populate("activity.user", "name email role");

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found",
    });
  }

  res.json({
    success: true,
    message: "Ticket assigned successfully",
    data: { ticket },
  });
};

exports.addComment = async (req, res) => {
  const message = typeof req.body?.message === "string"
    ? req.body.message.trim()
    : "";

  if (!message || message.length > 1000) {
    return res.status(400).json({
      success: false,
      message: "Comment must contain between 1 and 1000 characters",
    });
  }

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found",
    });
  }

  if (
    !isAgent(req.user) &&
    ticket.createdBy.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "You cannot comment on this ticket",
    });
  }

  ticket.activity.push({
    action: "COMMENT",
    message,
    user: req.user._id,
  });
  await ticket.save();
  await ticket.populate("activity.user", "name email role");

  res.status(201).json({
    success: true,
    message: "Comment added successfully",
    data: { activity: ticket.activity[ticket.activity.length - 1] },
  });
};
