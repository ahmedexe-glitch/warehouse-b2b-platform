const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const inventorySchema = new mongoose.Schema({
  itemId: {
    type: String,
    unique: true,
    default: uuidv4,
  },
  itemName: {
    type: String,
    required: true,
  },
  itemType: {
    type: String,
    required: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  lowStockThreshold: {
    type: Number,
    default: 10,
  },
  barcode: String,
  qrCode: String,
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  externalErpId: String,
});

module.exports = mongoose.model("Inventory", inventorySchema);
