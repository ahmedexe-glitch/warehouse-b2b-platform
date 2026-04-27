const mongoose = require("mongoose");

const inventoryWarehouseSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Inventory", // Reference to the inventory model
    required: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse", // Reference to the Warehouse model
    required: true,
  },
  assignedAt: {
    type: Date,
    default: Date.now, // Timestamp for when the item was added to the warehouse.
  },
});

module.exports = mongoose.model("InventoryWarehouse", inventoryWarehouseSchema);