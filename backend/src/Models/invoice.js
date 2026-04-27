// backend/src/Models/invoice.js
const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
  invoiceNumber: { type: String, unique: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: Date,
  
  billingAddress: {
    name: String,
    email: String,
    country: String,
    city: String,
    address: String
  },
  
  items: [{
    description: String,
    quantity: Number,
    unitPrice: Number,
    total: Number
  }],
  
  subtotal: Number,
  tax: Number,
  total: Number,
  currency: String
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);