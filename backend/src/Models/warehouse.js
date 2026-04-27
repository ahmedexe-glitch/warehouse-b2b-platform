const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const warehouseSchema = new mongoose.Schema({
  warehouseId: {
    type: String,
    unique: true,
    default: uuidv4,
  },
  warehouseName: {
    type: String,
    required: true,
  },
  regStatus: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  warehouseType: {
    type: String,
    required: true,
  },
  ownerName: {
    type: String,
    required: true,
  },
  ownerContact: {
    type: String,
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    min: 0,
  },
  pricePerMonth: {
    type: Number,
    required: true,
    min: 0,
  },
  businessRegNo: {
    type: String,
    required: true,
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  streetAddress: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zipCode: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    required: true,
  },
  contactEmail: {
    type: String,
    required: true,
  },
  operatingHours: {
    type: String,
    required: true,
  },
  amenities: {
    type: [String],
    default: [],
  },
  safetyCertifications: {
    type: [String],
    default: [],
  },
  services: {
    type: [String],
    default: [],
  },
  image: {
    type: String,
  },
  businessDoc: {
    type: String,
  },
  insuranceDoc: {
    type: String,
  },
});

// Create 2dsphere index for geospatial queries
warehouseSchema.index({ location: "2dsphere" });

// ✅ Prevent OverwriteModelError
const Warehouse =
  mongoose.models.Warehouse || mongoose.model("Warehouse", warehouseSchema);

module.exports = Warehouse;
