
const express = require("express");
const router = express.Router();

const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket,
  addComment,
} = require("../controllers/ticket.controller");

const {
  protect,
  authorize,
} = require("../middlewares/auth.middleware");

router.use(protect);

router.route("/")
  .post(createTicket)
  .get(getTickets);

router.route("/:id")
  .get(getTicketById)
  .patch(updateTicket)
  .delete(deleteTicket);

router.post("/:id/comments", addComment);
router.patch("/:id/assign", authorize("AGENT"), assignTicket);

module.exports = router;
