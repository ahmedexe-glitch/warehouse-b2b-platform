// backend/src/Routes/index.js
const express = require("express");
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const warehouseRoutes = require("./warehouseRoutes");
const serviceRoutes = require("./ServiceRoutes");
const bookingRoutes = require("./bookingRoutes");
const inventoryRoutes = require("./inventoryRoutes");
const warehouseServiceRoutes = require("./warehouseServiceRoutes");
const paymentRoutes = require("./paymentRoutes");
const orderRoutes = require("./orderRoutes"); // NEW: Module 6

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/warehouses", warehouseRoutes);
router.use("/service", serviceRoutes);
router.use("/bookings", bookingRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/warehouse-services", warehouseServiceRoutes);
router.use("/payments", paymentRoutes);
router.use("/orders", orderRoutes); // NEW: Mount Order Routes

module.exports = router;