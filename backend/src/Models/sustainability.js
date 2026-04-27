// backend/src/Models/sustainability.js
const mongoose = require('mongoose');

const sustainabilitySchema = new mongoose.Schema({
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  
  // Energy & Emissions
  energyConsumption: { type: Number, default: 0 }, // kWh
  carbonFootprint: { type: Number, default: 0 },   // kg CO2e
  renewableEnergyUsed: { type: Number, default: 0 }, // %

  // Transport
  distanceTravelled: { type: Number, default: 0 }, // km
  fuelType: { type: String, enum: ['diesel', 'electric', 'hybrid', 'cng'], default: 'diesel' },
  emissionsPerKm: { type: Number, default: 0.2 }, // kg CO2e per km

  // Packaging
  packagingType: { type: String, enum: ['recyclable', 'biodegradable', 'standard'], default: 'standard' },
  recycledPackagingUsed: { type: Boolean, default: false },

  // Green Score (0-100)
  greenScore: { type: Number, min: 0, max: 100, default: 50 },

  // Reporting
  reportGeneratedAt: Date,
  period: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'monthly' }
}, { timestamps: true });

// Auto-calculate carbon footprint on save
sustainabilitySchema.pre('save', function(next) {
  const transportCO2 = this.distanceTravelled * this.emissionsPerKm;
  const energyCO2 = this.energyConsumption * 0.5; // avg 0.5 kg CO2e per kWh
  this.carbonFootprint = transportCO2 + energyCO2;

  // Green Score Logic
  let score = 50;
  if (this.renewableEnergyUsed > 50) score += 20;
  if (this.packagingType !== 'standard') score += 15;
  if (this.fuelType === 'electric') score += 15;
  this.greenScore = Math.min(100, score);

  next();
});

module.exports = mongoose.model('Sustainability', sustainabilitySchema);