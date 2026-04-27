// backend/src/Models/prediction.js
const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
  
  // Predictions
  predictedDemand: { type: Number, default: 0 }, // units next 7 days
  confidence: { type: Number, min: 0, max: 100 }, // %
  churnRisk: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  optimalPrice: { type: Number }, // suggested price
  
  // Model Info
  modelVersion: { type: String, default: 'v1.0' },
  generatedAt: { type: Date, default: Date.now },
  validUntil: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Prediction', predictionSchema);