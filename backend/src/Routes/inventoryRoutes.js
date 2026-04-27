// backend/src/Routes/inventoryRoutes.js
const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

const {
  addNewItem,
  getAllInventories,
  getItemsByWarehouse,
  getItemById,
  updateItem,
  deleteItem,
  bulkImport,
  exportInventory,
  syncErp,
} = require("../controllers/inventoryController");

const roleMiddleware = require("../Middlewares/roleMiddleware"); // ✅ FIXED
const authMiddleware = require("../Middlewares/authMiddleware");

const router = express.Router();

/* ============================
   📦 Inventory Routes
============================ */

// ✅ Add new item
router.post(
  "/add",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  addNewItem
);

// ✅ Get single item (for edit)
router.get(
  "/item/:itemId",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  getItemById
);

// ✅ Get all inventories (admin only)
router.get("/all", authMiddleware, roleMiddleware(["admin"]), getAllInventories);

// ✅ Get all items for a warehouse
router.get(
  "/:warehouseId",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  getItemsByWarehouse
);

// ✅ Update item
router.patch(
  "/:itemId",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  updateItem
);

// ✅ Delete item
router.delete(
  "/:itemId",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  deleteItem
);

// ✅ Bulk import inventory
router.post(
  "/bulk-import",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  upload.single("file"),
  bulkImport
);

// ✅ Export inventory as CSV
router.get(
  "/export/:warehouseId",
  authMiddleware,
  roleMiddleware(["warehouse-owner", "admin", "customer"]),
  exportInventory
);

// ✅ Sync ERP (admin only)
router.post("/sync-erp", authMiddleware, roleMiddleware(["admin"]), syncErp);

module.exports = router;
