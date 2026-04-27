// models/service.js
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const ServiceSchema = new mongoose.Schema({
  serviceId: { type: String, unique: true, default: uuidv4 },
  serviceName: { type: String, required: true },
  serviceType: { type: String, required: true },
  price: { type: Number, required: true },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Warehouse",
    required: true,
  },
});

module.exports = mongoose.model("Service", ServiceSchema);
