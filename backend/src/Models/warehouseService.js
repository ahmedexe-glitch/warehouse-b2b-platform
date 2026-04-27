// models/warehouseService.js
const mongoose = require("mongoose");

const WarehouseServiceSchema = new mongoose.Schema({
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service",
    required: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse",
    required: true,
  },
  assignedAt: { type: Date, default: Date.now },
});

module.exports =
  mongoose.models.WarehouseService ||
  mongoose.model("WarehouseService", WarehouseServiceSchema);
