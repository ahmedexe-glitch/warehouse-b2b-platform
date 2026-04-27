// src/Models/booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse",
    required: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  capacityBooked: {
    type: Number,
    required: true,
    min: 1,
  },

  // ✅ Price per unit (optional but useful)
  pricePerUnit: {
    type: Number,
  },

  // ✅ TOTAL PRICE (REQUIRED FOR PAYMENT)
  totalPrice: {
    type: Number,
    required: true,
  },

  bookingDate: {
    type: Date,
    default: Date.now,
  },

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
});

module.exports = mongoose.model("Booking", bookingSchema);
