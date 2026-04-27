const mongoose = require("mongoose");

const userWarehouseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Reference to the User model
    required: true,
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse", // Reference to the Warehouse model
    required: true,
  },
  assignedAt: {
    type: Date,
    default: Date.now, // Timestamp for when the warehouse was assigned to the user
  },
});

module.exports = mongoose.model("UserWarehouse", userWarehouseSchema);