const express = require("express");
const { authenticate } = require("../controllers/authController");
const {
  createService,
  getAllServices,
  getServicesByWarehouse, // ✅ correct name
  updateService,
  deleteService,
} = require("../controllers/ServiceController");

const router = express.Router();

// ✅ Correct route definitions
router.post("/create", authenticate, createService);
router.get("/", getAllServices);
router.get("/warehouse/:warehouseId", authenticate, getServicesByWarehouse);
router.put("/:id", authenticate, updateService);
router.delete("/:id", authenticate, deleteService);

module.exports = router;
