// backend/src/controllers/paymentController.js
const Payment = require("../Models/payment");
const Invoice = require("../Models/invoice");
const Booking = require("../Models/booking");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const createPayment = async (req, res) => {
  try {
    const { bookingId, currency = "USD" } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findById(bookingId).populate("warehouseId");

    if (!booking || booking.customerId.toString() !== userId) {
      return res.status(404).json({ message: "Booking not found or unauthorized" });
    }

    // ✅ FIX: Ensure amount ALWAYS exists (new & old bookings)
    const amount =
      booking.totalPrice ||
      booking.capacityBooked * (booking.pricePerUnit || 0);

    if (!amount) {
      return res.status(400).json({ message: "Invalid booking price" });
    }

    const payment = await Payment.create({
      bookingId,
      userId,
      warehouseId: booking.warehouseId._id,

      amount,              // ✅ Always valid now
      currency,
      convertedAmount: amount,
      exchangeRate: 1,
      totalAmount: amount,
      taxAmount: 0,

      status: "succeeded",
      stripePaymentIntentId: "dummy_payment_" + Date.now(),
      metadata: { dummy: true }
    });

    await generateInvoice(payment);

    res.json({
      success: true,
      message: "Dummy payment processed successfully",
      paymentId: payment._id,
    });
  } catch (err) {
    console.error("Dummy payment error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// ✅ Invoice generator remains same
const generateInvoice = async (payment) => {
  const invoiceNumber = `INV-${Date.now()}`;

  const invoice = await Invoice.create({
    paymentId: payment._id,
    invoiceNumber,
    items: [
      {
        description: "Warehouse Booking",
        quantity: 1,
        unitPrice: payment.amount,
        total: payment.amount,
      },
    ],
    subtotal: payment.amount,
    total: payment.amount,
    currency: payment.currency,
  });

  const dir = path.join(__dirname, "../../Uploads/invoices");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const filePath = path.join(dir, `${invoiceNumber}.pdf`);
  const doc = new PDFDocument();
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(22).text("INVOICE", { align: "center" });
  doc.moveDown();
  doc.text(`Invoice #: ${invoiceNumber}`);
  doc.text(`Amount: ${invoice.total} ${invoice.currency}`);
  doc.text("Status: Paid");

  doc.end();

  invoice.invoiceUrl = `/Uploads/invoices/${invoiceNumber}.pdf`;
  await invoice.save();
};

const getUserPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate("bookingId warehouseId")
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createPayment, getUserPayments };
