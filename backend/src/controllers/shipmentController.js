// backend/src/controllers/shipmentController.js
const Shipment = require('../Models/shipment');
const Order = require('../Models/order');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const carriers = {
  DHL: { base: 15, perKg: 5 },
  FedEx: { base: 12, perKg: 4.5 },
  TCS: { base: 8, perKg: 3 },
  Leopards: { base: 6, perKg: 2.5 }
};

const createShipment = async (req, res) => {
  try {
    const { orderId, carrier, serviceType, weight, dimensions } = req.body;
    const ownerId = req.user.id;

    // ✅ Validate carrier
    if (!carriers[carrier]) {
      return res.status(400).json({ message: "Invalid carrier" });
    }

    // ✅ Load order with warehouse + customer
    const order = await Order.findById(orderId)
      .populate("warehouseId")
      .populate("customerId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // ✅ FIX: Correct warehouse owner check
    if (order.warehouseId.userId.toString() !== ownerId) {
      return res.status(403).json({ message: "Not your warehouse" });
    }

    // ✅ Shipment cost
    const cost = carriers[carrier].base + carriers[carrier].perKg * weight;
    const days =
      serviceType === "express"
        ? 1
        : serviceType === "overnight"
        ? 0
        : 3;

    const estimated = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const tracking = `TRK${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // ✅ Ensure label folder exists
    const labelDir = path.join(__dirname, "../../Uploads/labels");
    if (!fs.existsSync(labelDir)) fs.mkdirSync(labelDir, { recursive: true });

    const labelPath = path.join(labelDir, `${tracking}.pdf`);

    // ✅ Generate PDF label
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(labelPath);
    doc.pipe(stream);

    doc.fontSize(20).text("SHIPPING LABEL", 50, 50);
    doc.fontSize(12).text(`Tracking: ${tracking}`, 50, 100);
    doc.text(`From: ${order.warehouseId.warehouseName}`, 50, 120);
    
    // ✅ FIX: customer full name
    const customerName =
      `${order.customerId.firstName || ""} ${order.customerId.lastName || ""}`.trim();

    doc.text(`To: ${customerName}`, 50, 140);
    doc.text(`Weight: ${weight}kg | Cost: $${cost}`, 50, 160);
    doc.end();

    await new Promise(resolve => stream.on("finish", resolve));

    // ✅ Create shipment
    const shipment = await Shipment.create({
      orderId,
      warehouseId: order.warehouseId._id,
      customerId: order.customerId._id,
      trackingNumber: tracking,
      carrier,
      serviceType,
      weight,
      dimensions,
      shippingCost: cost,
      estimatedDelivery: estimated,
      labelUrl: `/Uploads/labels/${tracking}.pdf`,
      trackingHistory: [
  {
    status: "label_created",
    note: "Label generated",
    timestamp: new Date(),
    location: "Warehouse"
  }
]

    });

    // ✅ Update order to shipped
    await Order.findByIdAndUpdate(orderId, {
      status: "shipped",
      trackingNumber: tracking,
      carrier
    });

    res.json({ shipment, message: "Shipment created successfully" });

  } catch (err) {
    console.error("Shipment Error:", err);
    res.status(500).json({ message: err.message });
  }
};

const getShipments = async (req, res) => {
  const condition =
    req.user.role === "warehouse-owner"
      ? { warehouseId: req.user.warehouseId }
      : { customerId: req.user.id };

  const shipments = await Shipment.find(condition)
    .populate("orderId", "orderNumber")
    .sort({ createdAt: -1 });

  res.json(shipments);
};

const updateTracking = async (req, res) => {
  const { id } = req.params;
  const { status, location, note } = req.body;

  const shipment = await Shipment.findById(id);
  if (!shipment)
    return res.status(404).json({ message: "Shipment not found" });

  shipment.status = status;
  shipment.trackingHistory.push({ status, location, note });
  await shipment.save();

  res.json({ message: "Tracking updated successfully" });
};

const uploadPOD = async (req, res) => {
  const { id } = req.params;
  const podImage = req.file?.path;

  if (!podImage)
    return res.status(400).json({ message: "No POD image uploaded" });

  await Shipment.findByIdAndUpdate(id, {
    podImage: `/${podImage}`,
    status: "delivered"
  });

  res.json({ message: "POD uploaded successfully" });
};

module.exports = { createShipment, getShipments, updateTracking, uploadPOD };
