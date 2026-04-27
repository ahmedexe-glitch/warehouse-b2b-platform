// backend/src/Models/order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: "Warehouse", required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    orderNumber: { type: String, unique: true },

    items: [
      {
        inventoryItemId: { type: mongoose.Schema.Types.ObjectId, ref: "Inventory" },
        name: String,
        quantity: Number,
        unitPrice: Number,
      },
    ],

    status: {
      type: String,
      enum: ["pending", "picked", "packed", "shipped", "delivered", "returned", "refunded"],
      default: "pending",
    },

    trackingNumber: String,
    carrier: String,

    shippingAddress: {
      name: String,
      phone: String,
      address: String,
      city: String,
      country: String,
    },

    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "USD" },

    timeline: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
  },
  { timestamps: true }
);

// Auto generate order number
orderSchema.pre("save", function (next) {
  if (!this.orderNumber) {
    this.orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
