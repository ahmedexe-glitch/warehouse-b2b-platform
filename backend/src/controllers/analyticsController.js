const Order = require('../Models/order');
const Booking = require('../Models/booking');
const Warehouse = require('../Models/warehouse');
const Inventory = require('../Models/inventory');
const mongoose = require("mongoose");

// ✅ UTILIZATION — Based on warehouse.capacity & booking.capacityBooked
const getUtilizationReport = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // ✅ Get owner warehouse
    const warehouse = await Warehouse.findOne({ userId: ownerId });
    if (!warehouse)
      return res.status(404).json({ message: "No warehouse found for owner" });

    // ✅ Approved bookings only
    const bookings = await Booking.find({
      warehouseId: warehouse._id,
      status: "Approved",
    });

    const usedSpace = bookings.reduce(
      (sum, b) => sum + (b.capacityBooked || 0),
      0
    );

    const total = warehouse.capacity || 0;

    const utilization =
      total > 0 ? ((usedSpace / total) * 100).toFixed(2) + "%" : "0%";

    res.json({
      warehouseId: warehouse._id,
      totalSpace: total,
      usedSpace,
      availableSpace: total - usedSpace,
      utilization,
      activeBookings: bookings.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ REVENUE: Based on delivered/paid orders
const getRevenueReport = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const warehouse = await Warehouse.findOne({ userId: ownerId });

    if (!warehouse)
      return res.status(404).json({ message: "No warehouse found" });

    const orders = await Order.find({
      warehouseId: warehouse._id,
      status: { $in: ["delivered", "shipped"] },
    });

    const monthly = {};

    orders.forEach((o) => {
      const month = new Date(o.createdAt).toISOString().slice(0, 7);
      monthly[month] = (monthly[month] || 0) + o.totalAmount;
    });

    const formatted = Object.keys(monthly).map((m) => ({
      _id: m,
      revenue: monthly[m],
    }));

    res.json({
      period: "monthly",
      data: formatted,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ TOP MOVING PRODUCTS — Based on inventory use in orders
const getInventoryMovement = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const warehouse = await Warehouse.findOne({ userId: ownerId });

    if (!warehouse)
      return res.json([]);

    const orders = await Order.find({
      warehouseId: warehouse._id,
      status: { $in: ["packed", "shipped", "delivered"] },
    });

    const movement = {};

    orders.forEach((o) => {
      o.items?.forEach((it) => {
        movement[it.name] = (movement[it.name] || 0) + (it.quantity || 1);
      });
    });

    const sorted = Object.entries(movement)
      .map(([name, totalMoved]) => ({ _id: name, totalMoved }))
      .sort((a, b) => b.totalMoved - a.totalMoved)
      .slice(0, 10);

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ OWNER DASHBOARD — Combines all analytics
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const warehouse = await Warehouse.findOne({ userId: ownerId });
    if (!warehouse)
      return res.json({
        summary: {
          totalRevenue: 0,
          utilization: "0%",
          activeOrders: 0,
          totalBookings: 0,
        },
        topProducts: [],
        recentOrders: [],
      });

    const revenueOrders = await Order.find({
      warehouseId: warehouse._id,
      status: "delivered",
    });

    const totalRevenue = revenueOrders.reduce(
      (sum, o) => sum + o.totalAmount,
      0
    );

    const bookings = await Booking.find({ warehouseId: warehouse._id });

    const recentOrders = await Order.find({
      warehouseId: warehouse._id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    // ✅ Utilization from above function
    const u = await Booking.find({
      warehouseId: warehouse._id,
      status: "Approved",
    });

    const used = u.reduce((s, b) => s + b.capacityBooked, 0);
    const utilization =
      warehouse.capacity > 0
        ? ((used / warehouse.capacity) * 100).toFixed(2) + "%"
        : "0%";

    res.json({
      summary: {
        totalRevenue,
        utilization,
        activeOrders: await Order.countDocuments({
          warehouseId: warehouse._id,
          status: { $nin: ["delivered", "cancelled"] },
        }),
        totalBookings: bookings.length,
      },
      topProducts: [],
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getRevenueReport,
  getUtilizationReport,
  getInventoryMovement,
  getMarketTrends: (req, res) => res.json({ trends: [] }),
  getOwnerDashboard,
};
