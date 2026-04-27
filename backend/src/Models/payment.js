// backend/src/Models/payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  
  amount: { type: Number, required: true }, // in base currency (e.g., USD cents)
  currency: { type: String, default: 'USD', uppercase: true },
  convertedAmount: { type: Number }, // local currency
  exchangeRate: { type: Number },

  stripePaymentIntentId: String,
  paypalOrderId: String,
  
  status: { 
    type: String, 
    enum: ['pending', 'succeeded', 'failed', 'refunded'], 
    default: 'pending' 
  },
  
  invoiceUrl: String,
  taxAmount: Number,
  totalAmount: Number,

  metadata: Object
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);