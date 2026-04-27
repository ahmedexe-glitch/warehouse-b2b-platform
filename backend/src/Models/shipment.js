// backend/src/Models/shipment.js
const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  trackingNumber: { type: String, unique: true },
  carrier: { type: String, enum: ['DHL', 'FedEx', 'TCS', 'Leopards'], required: true },
  serviceType: { type: String, enum: ['standard', 'express', 'overnight'] },

  weight: Number, // in kg
  dimensions: { length: Number, width: Number, height: Number },
  shippingCost: Number,
  estimatedDelivery: Date,

  status: {
    type: String,
    enum: ['label_created', 'in_transit', 'out_for_delivery', 'delivered', 'failed'],
    default: 'label_created'
  },

  trackingHistory: [{
    status: String,
    location: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],

  labelUrl: String, // PDF
  podImage: String, // Proof of Delivery
  signature: String // Base64 or URL
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);