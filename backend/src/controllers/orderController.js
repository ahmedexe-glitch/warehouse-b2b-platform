// backend/src/controllers/orderController.js
const Order = require("../Models/order");
const Booking = require("../Models/booking");
const Payment = require("../Models/payment");
const Inventory = require("../Models/inventory");
const Warehouse = require("../Models/warehouse");

/* =========================================================
   ✅ CREATE ORDER FROM BOOKING (NO DUPLICATES)
========================================================= */
const createOrderFromBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const customerId = req.user.id;

    // ✅ Load booking
    const booking = await Booking.findById(bookingId)
      .populate("warehouseId")
      .populate("customerId");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // ✅ Validate correct customer
    if (booking.customerId._id.toString() !== customerId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    // ✅ Payment check
    const payment = await Payment.findOne({
      bookingId,
      status: "succeeded",
    });

    if (!payment) {
      return res.status(400).json({ message: "Payment not completed" });
    }

    // ✅ PREVENT DUPLICATE ORDER
    const existingOrder = await Order.findOne({ bookingId });
    if (existingOrder) {
      return res.json({
        order: existingOrder,
        message: "Order already exists",
      });
    }

    // ✅ Get inventory for this warehouse
    const inventoryItems = await Inventory.find({
      warehouseId: booking.warehouseId._id,
    });

    const totalAmount = payment.totalAmount || payment.amount;

    // ✅ Create fresh order once
    const order = await Order.create({
      bookingId,
      paymentId: payment._id,
      warehouseId: booking.warehouseId._id,
      customerId,

      items: inventoryItems.map((item) => ({
        inventoryItemId: item._id,
        name: item.name,
        quantity: 1,
        unitPrice: item.price || 0,
      })),

      totalAmount,
      currency: payment.currency,

      shippingAddress: {
        name:
          `${booking.customerId.firstName || ""} ${booking.customerId.lastName || ""}`,
        phone: booking.customerId.phone || "",
        address: booking.warehouseId.address || "",
        city: booking.warehouseId.city || "",
        country: booking.warehouseId.country || "",
      },

      timeline: [
        {
          status: "pending",
          note: "Order created after payment",
        },
      ],
    });

    res.json({
      order,
      message: "Order created successfully",
    });

  } catch (err) {
    console.error("❌ Order creation error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   ✅ GET OWNER ORDERS
========================================================= */
const getOwnerOrders = async (req, res) => {
  try {
    const warehouses = await Warehouse.find({ userId: req.user.id }).select("_id");

    if (!warehouses.length) return res.json([]);

    const warehouseIds = warehouses.map((w) => w._id);

    const orders = await Order.find({
      warehouseId: { $in: warehouseIds },
    })
      .populate("customerId")
      .populate("bookingId")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   ✅ GET CUSTOMER ORDERS
========================================================= */
const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id })
      .populate("warehouseId")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   ✅ UPDATE ORDER STATUS
========================================================= */
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, trackingNumber, carrier, note } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;

    order.timeline.push({
      status,
      note: note || `${status} updated`,
    });

    await order.save();

    res.json({ message: "Status updated", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   ✅ CONFIRM DELIVERY (CUSTOMER)
========================================================= */
const confirmDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    const customerId = req.user.id;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Verify this order belongs to the customer
    if (order.customerId.toString() !== customerId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    // Only allow confirmation if order is shipped
    if (order.status !== "shipped") {
      return res.status(400).json({ message: "Order must be shipped before confirmation" });
    }

    order.status = "delivered";
    order.deliveredAt = new Date();
    order.timeline.push({
      status: "delivered",
      note: "Delivery confirmed by customer",
    });

    await order.save();

    res.json({ message: "Delivery confirmed successfully", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createOrderFromBooking,
  getOwnerOrders,
  getCustomerOrders,
  updateOrderStatus,
  confirmDelivery,
};
