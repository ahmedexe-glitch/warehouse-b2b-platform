// backend/src/Routes/warehouseServiceRoutes.js
const express = require("express");
const router = express.Router();
const WarehouseService = require("../Models/warehouseService");
const { authenticate } = require("../controllers/authController");
const roleMiddleware = require("../Middlewares/roleMiddleware"); // ✅ FIXED import

/* ======================================================
   🏬 Warehouse Service Routes
====================================================== */

// ✅ ADMIN: Get all offers
router.get(
  "/all-offers",
  authenticate,
  roleMiddleware(["admin"]), // ✅ FIXED usage
  async (req, res) => {
    try {
      const offers = await WarehouseService.find()
        .populate("warehouseId", "name location")
        .populate("serviceId", "serviceName discount description");

      return res.status(200).json({ offers });
    } catch (error) {
      console.error("Error fetching all offers:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// ✅ CUSTOMER: Get offers for a specific warehouse
router.get(
  "/warehouse/:warehouseId/offers",
  authenticate,
  roleMiddleware(["customer"]), // ✅ FIXED usage
  async (req, res) => {
    try {
      const { warehouseId } = req.params;
      const offers = await WarehouseService.find({ warehouseId })
        .populate("serviceId", "serviceName discount description");

      return res.status(200).json({ offers });
    } catch (error) {
      console.error("Error fetching warehouse offers:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
