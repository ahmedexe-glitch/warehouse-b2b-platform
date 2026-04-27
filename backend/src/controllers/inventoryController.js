// src/controllers/inventoryController.js
const Inventory = require("../Models/inventory");
const InventoryWarehouse = require("../Models/inventoryWarehouse");
const { validationResult } = require("express-validator");
const nodemailer = require("nodemailer");
const JsBarcode = require("jsbarcode");
const QRCode = require("qrcode");
const { createCanvas } = require("canvas");
const fs = require("fs");
const csv = require("csv-parser");
const { Parser } = require("json2csv");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");
const { sendLowStockAlert } = require("../Utils/email");

/* ======================================================
   ⚙️ Mail transporter (optional)
====================================================== */
let transporter;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// Validate ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Barcode generator
const generateBarcode = (data) => {
  const canvas = createCanvas(300, 100);
  JsBarcode(canvas, data, { format: "CODE128", displayValue: false, height: 40 });
  return canvas.toDataURL("image/png");
};

// QR code generator
const generateQRCode = async (data) => {
  return await QRCode.toDataURL(data);
};

/* ======================================================
   ✅ Add New Item
====================================================== */
/* ======================================================
   ✅ Add New Item (with Email Alert)
====================================================== */
const addNewItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { itemName, itemType, quantity, lowStockThreshold } = req.body;
    let { warehouseId } = req.body;

    if (!warehouseId && req.user?.role === "warehouse-owner") {
      warehouseId = req.user?.warehouseId?._id || req.user?.warehouseId;
    }

    if (!warehouseId || !isValidObjectId(warehouseId)) {
      return res.status(400).json({ message: "Invalid or missing warehouseId" });
    }

    const warehouseObjectId = new mongoose.Types.ObjectId(warehouseId);
    const itemId = uuidv4();
    const barcode = generateBarcode(itemId);
    const qrCode = await generateQRCode(itemId);

    const newItem = await Inventory.create({
      itemName,
      itemType,
      warehouseId: warehouseObjectId,
      quantity,
      lowStockThreshold,
      barcode,
      qrCode,
    });

    await InventoryWarehouse.create({
      warehouseId: warehouseObjectId,
      itemId: newItem._id,
    });

    // ✅ Trigger Low Stock Alert Immediately (NEW)
    if (newItem.quantity < newItem.lowStockThreshold) {
      try {
        await sendLowStockAlert(newItem);
      } catch (err) {
        console.warn("⚠️ Email alert failed:", err.message);
      }
    }

    const io = req.app.get("io");
    if (io) io.emit("stockUpdate", newItem);

    res.status(201).json({
      message: "New Item added successfully",
      itemId: newItem._id,
      item: newItem,
    });
  } catch (error) {
    console.error("❌ Error adding new item:", error);
    res.status(500).json({ message: "Error adding new item", error: error.message });
  }
};


/* ======================================================
   ✅ Get ALL Items (Admin Only)
   - populate with correct field: warehouseName
====================================================== */
const getAllInventories = async (req, res) => {
  try {
    const items = await Inventory.find()
      .populate("warehouseId", "warehouseName location")
      .lean();

    res.status(200).json({ items });
  } catch (error) {
    console.error("❌ Error fetching all inventories:", error);
    res.status(500).json({ message: "Error fetching all inventories", error: error.message });
  }
};

/* ======================================================
   ✅ Get Items by Warehouse
   - handle 'all' safely (no ObjectId cast)
   - populate warehouseName so frontend sees it
====================================================== */
const getItemsByWarehouse = async (req, res) => {
  try {
    const { warehouseId } = req.params;

    // If routes call "/all" this returns everything safely
    if (warehouseId === "all") {
      const items = await Inventory.find()
        .populate("warehouseId", "warehouseName location")
        .lean();
      return res.status(200).json({ items });
    }

    if (!warehouseId)
      return res.status(400).json({ message: "Missing warehouse ID" });

    const query = mongoose.Types.ObjectId.isValid(warehouseId)
      ? {
          $or: [
            { warehouseId: warehouseId },
            { warehouseId: new mongoose.Types.ObjectId(warehouseId) },
          ],
        }
      : { warehouseId: warehouseId };

    const items = await Inventory.find(query)
      .populate("warehouseId", "warehouseName")
      .lean();

    console.log("📦 Query Used:", query);
    console.log("📦 Items Found:", items.length);

    res.status(200).json({ items });
  } catch (error) {
    console.error("❌ Inventory fetch error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/* ======================================================
   ✅ Get single item, Update, Delete, Bulk import, Export...
   (unchanged except populate names where needed)
====================================================== */

const getItemById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.itemId).lean();
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.status(200).json({ item });
  } catch (error) {
    console.error("❌ getItemById error:", error);
    res.status(500).json({ message: "Error fetching item", error: error.message });
  }
};

const updateItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { itemName, itemType, quantity, lowStockThreshold } = req.body;

    const updatedItem = await Inventory.findByIdAndUpdate(
      req.params.itemId,
      { itemName, itemType, quantity, lowStockThreshold, lastUpdated: Date.now() },
      { new: true }
    );

    if (!updatedItem)
      return res.status(404).json({ message: "Item not found" });

    if (updatedItem.quantity < updatedItem.lowStockThreshold) {
      try {
        await sendLowStockAlert(updatedItem);
      } catch (e) {
        console.warn("⚠️ sendLowStockAlert failed:", e.message);
      }
    }

    const io = req.app.get("io");
    if (io) io.emit("stockUpdate", updatedItem);

    res.status(200).json({
      message: "Item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error("❌ Error updating item:", error);
    res.status(500).json({ message: "Error updating item", error: error.message });
  }
};

const deleteItem = async (req, res) => {
  try {
    const deletedItem = await Inventory.findByIdAndDelete(req.params.itemId);
    if (!deletedItem)
      return res.status(404).json({ message: "Item not found" });

    await InventoryWarehouse.deleteOne({ itemId: req.params.itemId });

    const io = req.app.get("io");
    if (io) io.emit("stockDelete", { itemId: req.params.itemId });

    res.status(200).json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting item:", error);
    res.status(500).json({ message: "Error deleting item", error: error.message });
  }
};

/* ======================================================
   ✅ Bulk Import (with Low Stock Email Alerts)
====================================================== */
const bulkImport = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const results = [];
    const invalidRows = [];

    const { warehouseId } = req.body;
    if (!warehouseId || !mongoose.Types.ObjectId.isValid(warehouseId)) {
      return res.status(400).json({ message: "Valid warehouseId is required for import" });
    }

    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", resolve)
        .on("error", reject);
    });

    let createdCount = 0;

    for (const item of results) {
      try {
        const itemId = uuidv4();
        const barcode = generateBarcode(itemId);
        const qrCode = await generateQRCode(itemId);

        const newItem = await Inventory.create({
          itemName: item.itemName,
          itemType: item.itemType,
          warehouseId: new mongoose.Types.ObjectId(warehouseId),
          quantity: parseInt(item.quantity || 0, 10),
          lowStockThreshold: parseInt(item.lowStockThreshold || 10, 10),
          barcode,
          qrCode,
          externalErpId: item.externalErpId || null,
        });

        await InventoryWarehouse.create({
          warehouseId: warehouseId,
          itemId: newItem._id,
        });

        // ✅ Email alert for each low-stock imported item (NEW)
        if (newItem.quantity < newItem.lowStockThreshold) {
          try {
            await sendLowStockAlert(newItem);
          } catch (err) {
            console.warn("⚠️ Email alert failed:", err.message);
          }
        }

        createdCount++;
      } catch (e) {
        invalidRows.push({ item, reason: e.message });
      }
    }

    fs.unlinkSync(req.file.path);

    res.status(201).json({
      message: "Bulk import completed successfully",
      created: createdCount,
      total: results.length,
      invalidRows,
    });
  } catch (error) {
    console.error("❌ Bulk import error:", error);
    res.status(500).json({ message: "Error in bulk import", error: error.message });
  }
};


const exportInventory = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    if (!warehouseId)
      return res.status(400).json({ message: "Invalid warehouse ID" });

    const query =
      warehouseId === "all"
        ? {}
        : mongoose.Types.ObjectId.isValid(warehouseId)
        ? {
            $or: [
              { warehouseId: new mongoose.Types.ObjectId(warehouseId) },
              { warehouseId: warehouseId },
            ],
          }
        : { warehouseId: warehouseId };

    const items = await Inventory.find(query)
      .populate("warehouseId", "warehouseName location")
      .lean();

    if (!items || items.length === 0)
      return res.status(404).json({ message: "No items found for this warehouse" });

    const fields = [
      "itemId",
      "itemName",
      "itemType",
      "quantity",
      "lowStockThreshold",
      "externalErpId",
    ];
    const parser = new Parser({ fields });
    const csvData = parser.parse(items);
    res.header("Content-Type", "text/csv");
    res.attachment(`inventory_${warehouseId}.csv`);
    res.send(csvData);
  } catch (error) {
    console.error("❌ Error exporting inventory:", error);
    res.status(500).json({ message: "Error exporting inventory", error: error.message });
  }
};

const syncErp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const erpData = req.body.erpData;
    for (const data of erpData) {
      if (!data.externalErpId) continue;
      await Inventory.findOneAndUpdate(
        { externalErpId: data.externalErpId },
        { quantity: data.quantity, lastUpdated: Date.now() },
        { upsert: true, new: true }
      );
    }
    res.status(200).json({ message: "ERP sync successful", count: erpData.length });
  } catch (error) {
    console.error("❌ ERP sync error:", error);
    res.status(500).json({ message: "Error syncing ERP", error: error.message });
  }
};

module.exports = {
  addNewItem,
  getAllInventories,
  getItemsByWarehouse,
  getItemById,
  updateItem,
  deleteItem,
  bulkImport,
  exportInventory,
  syncErp,
};
