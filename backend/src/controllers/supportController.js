// backend/src/controllers/supportController.js
const mongoose = require("mongoose");
const Ticket = require("../Models/ticket");
const Order = require("../Models/order");
const { sendSupportTicketAlert } = require("../Utils/email"); // ✅ NEW IMPORT

/* ======================================================
   🎫 Create New Ticket (with Email Alert)
====================================================== */
const createTicket = async (req, res) => {
  try {
    const { subject, description, category, orderId } = req.body;
    const userId = req.user.id;

    let order = null;

    // ✅ Validate and fetch order if ID provided
    if (orderId && mongoose.Types.ObjectId.isValid(orderId)) {
      order = await Order.findById(orderId);
    }

    const slaHours =
      category === "payment" ? 2 :
      category === "shipment" ? 6 : 24;

    const slaDue = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const ticket = await Ticket.create({
      userId,
      warehouseId: order ? order.warehouseId : null,
      orderId: order ? order._id : null,
      subject,
      description,
      category,
      slaDue,
      status: "open",
      priority: "medium",
      createdAt: new Date(),
    });

    // ✅ Send email alert (like low stock)
    try {
      await sendSupportTicketAlert(ticket);
    } catch (err) {
      console.warn("⚠️ Support ticket alert email failed:", err.message);
    }

    res.status(201).json(ticket);
  } catch (err) {
    console.error("🎫 Ticket creation error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ======================================================
   📋 Get All Tickets
====================================================== */
const getTickets = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const query =
      role === "customer"
        ? { userId }
        : role === "warehouse-owner"
        ? { warehouseId: req.user.warehouseId }
        : {}; // Admin sees all

    const tickets = await Ticket.find(query)
      .populate("userId", "name email")
      .populate("orderId", "orderNumber")
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ======================================================
   🆔 Get Ticket by ID
====================================================== */
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate("userId", "name email role")
      .populate("messages.sender", "name role");

    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ======================================================
   💬 Add a Message to Ticket
====================================================== */
const addMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    ticket.messages.push({
      sender: req.user.id,
      message,
      isAdmin: ["admin", "warehouse-owner"].includes(req.user.role),
    });

    // Auto escalate overdue tickets
    if (new Date() > ticket.slaDue && ticket.status === "open") {
      ticket.priority = "urgent";
    }

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ======================================================
   🔄 Update Ticket Status
====================================================== */
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      {
        status,
        resolvedAt: status === "resolved" ? new Date() : null,
      },
      { new: true }
    );

    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ======================================================
   ❓ FAQs (Static)
====================================================== */
const getFAQs = async (req, res) => {
  const faqs = [
    { q: "How to track my order?", a: "Go to Orders → Click tracking number." },
    { q: "How to update inventory?", a: "Use Inventory → Add/Edit items." },
    { q: "Payment failed?", a: "Try another card or contact support." },
  ];
  res.json(faqs);
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  addMessage,
  updateStatus,
  getFAQs,
};
