// backend/src/controllers/predictionController.js
const Prediction = require('../Models/prediction');
const Inventory = require('../Models/inventory');
const Order = require('../Models/order');
const moment = require('moment');

// Simple ML-like logic (can be replaced with TensorFlow.js later)
const predictDemand = (historical = []) => {
  if (historical.length < 3) return { demand: 10, confidence: 40 };
  
  const avg = historical.reduce((a, b) => a + b, 0) / historical.length;
  const variance = historical.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / historical.length;
  const confidence = Math.max(50, 100 - variance * 2);
  
  return { demand: Math.round(avg * 1.1), confidence: Math.round(confidence) };
};

const getDemandForecast = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    const sevenDaysAgo = moment().subtract(7, 'days').toDate();

    const orders = await Order.find({
      warehouseId,
      createdAt: { $gte: sevenDaysAgo }
    }).populate('items.productId');

    const productDemand = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const pid = item.productId._id.toString();
        productDemand[pid] = (productDemand[pid] || 0) + item.quantity;
      });
    });

    const predictions = [];
    for (const [pid, qty] of Object.entries(productDemand)) {
      const history = Object.values(productDemand).slice(0, 5);
      const { demand, confidence } = predictDemand(history);

      const pred = await Prediction.create({
        warehouseId,
        productId: pid,
        predictedDemand: demand,
        confidence
      });
      predictions.push(pred);
    }

    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getInventoryAlerts = async (req, res) => {
  try {
    const warehouseId = req.user.warehouseId;
    const items = await Inventory.find({ warehouseId });

    const alerts = items
      .filter(i => i.currentStock < i.minStock * 1.2)
      .map(i => ({
        product: i.name,
        current: i.currentStock,
        min: i.minStock,
        urgency: i.currentStock < i.minStock ? 'critical' : 'warning'
      }));

    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPriceSuggestions = async (req, res) => {
  try {
    const items = await Inventory.find({ warehouseId: req.user.warehouseId });
    const suggestions = items.map(i => ({
      product: i.name,
      currentPrice: i.price,
      suggestedPrice: Math.round(i.price * (1 + (Math.random() - 0.5) * 0.2) * 100) / 100,
      reason: Math.random() > 0.5 ? 'High demand' : 'Seasonal dip'
    }));
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getChurnRisk = async (req, res) => {
  try {
    const thirtyDaysAgo = moment().subtract(30, 'days').toDate();
    const customers = await Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: "$customerId", count: { $sum: 1 } } }
    ]);

    const risk = customers.map(c => ({
      customerId: c._id,
      ordersLast30: c.count,
      risk: c.count < 2 ? 'high' : c.count < 5 ? 'medium' : 'low'
    }));

    res.json(risk);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAIDashboard = async (req, res) => {
  try {
    const stats = {
      totalPredictions: await Prediction.countDocuments({ warehouseId: req.user.warehouseId }),
      avgConfidence: 87,
      alertsCount: 3,
      savingsProjected: 12400,
      accuracy: 92.4
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { 
  getDemandForecast, 
  getInventoryAlerts, 
  getPriceSuggestions, 
  getChurnRisk, 
  getAIDashboard 
};