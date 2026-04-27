// backend/src/Routes/warehouseRoutes.js
const express = require("express");
const multer = require("multer");
const path = require("path");
const Warehouse = require("../Models/warehouse");
const {
  createWarehouse,
  getWarehouseById,
  getAllWarehouses,
  updateWarehouse,
  deleteWarehouse,
  updateWarehouseRegStatus,
  getWarehousesByUser,
  getMatchedWarehouses,
} = require("../controllers/warehouseController");
const { authenticate } = require("../controllers/authController");
const roleMiddleware = require("../Middlewares/roleMiddleware"); // ✅ fixed import

/* ======================================================
   ⚙️ Multer Configuration
====================================================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "image") {
      cb(null, "Uploads/images");
    } else if (["businessDoc", "insuranceDoc"].includes(file.fieldname)) {
      cb(null, "Uploads/docs");
    } else {
      cb(new Error("Invalid file field name"), false);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g, "-");
    cb(null, `${baseName}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "image") {
      return file.mimetype.startsWith("image/")
        ? cb(null, true)
        : cb(new Error("Only image files are allowed"), false);
    }
    if (["businessDoc", "insuranceDoc"].includes(file.fieldname)) {
      return file.mimetype === "application/pdf"
        ? cb(null, true)
        : cb(new Error("Only PDF files are allowed"), false);
    }
    cb(new Error("Invalid field"), false);
  },
});

const router = express.Router();

/* ======================================================
   ✅ CREATE
====================================================== */
router.post(
  "/create",
  authenticate,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "businessDoc", maxCount: 1 },
    { name: "insuranceDoc", maxCount: 1 },
  ]),
  createWarehouse
);

/* ======================================================
   ✅ READ
====================================================== */
// 🔹 Get all warehouses (Admin only)
router.get("/all", authenticate, roleMiddleware(["admin"]), getAllWarehouses);

// 🔹 Alias route to prevent frontend 404
router.get("/", authenticate, roleMiddleware(["admin"]), getAllWarehouses);

// 🔹 Get warehouse by ID
router.get("/getwarehousebyid/:id", authenticate, getWarehouseById);

// 🔹 Get user warehouses (owner dashboard)
router.get("/user", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const warehouses = await Warehouse.find({ userId });
    if (!warehouses.length)
      return res.status(404).json({ message: "No warehouses found" });
    res.status(200).json({ warehouses });
  } catch (error) {
    console.error("Error fetching user warehouses:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ======================================================
   ✅ UPDATE / DELETE
====================================================== */
router.put("/update/:id", authenticate, roleMiddleware(["admin"]), updateWarehouse);
router.delete("/:id", authenticate, roleMiddleware(["admin"]), deleteWarehouse);
router.put(
  "/updateRegStatus",
  authenticate,
  roleMiddleware(["admin"]),
  updateWarehouseRegStatus
);

/* ======================================================
   ✅ MATCH / SEARCH
====================================================== */
router.get("/match", authenticate, getMatchedWarehouses);

// 🔹 Get warehouses by owner (for public/related view)
router.get("/getwarehousesbyowner/:ownerId", async (req, res) => {
  try {
    const warehouses = await Warehouse.find({ userId: req.params.ownerId });
    if (!warehouses.length)
      return res.status(404).json({ message: "No warehouses found" });
    res.json({ warehouses });
  } catch (error) {
    console.error("Error fetching warehouses:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
