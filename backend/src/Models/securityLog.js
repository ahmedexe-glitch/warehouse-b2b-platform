// backend/src/Models/securityLog.js
const mongoose = require('mongoose');

const securityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // login, logout, password_change, etc.
  ipAddress: String,
  userAgent: String,
  status: { type: String, enum: ['success', 'failed'], default: 'success' },
  details: String
}, { timestamps: true });

module.exports = mongoose.model('SecurityLog', securityLogSchema);