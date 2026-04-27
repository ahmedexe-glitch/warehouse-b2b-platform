// backend/src/Routes/analyticsRoutes.js
const express = require('express');
const router = express.Router();
const { 
  getRevenueReport, 
  getUtilizationReport, 
  getInventoryMovement,
  getMarketTrends,
  getOwnerDashboard 
} = require('../controllers/analyticsController');
const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');

router.get('/revenue', authMiddleware, roleMiddleware(['warehouse-owner']), getRevenueReport);
router.get('/utilization', authMiddleware, roleMiddleware(['warehouse-owner']), getUtilizationReport);
router.get('/inventory-movement', authMiddleware, roleMiddleware(['warehouse-owner']), getInventoryMovement);
router.get('/market-trends', authMiddleware, roleMiddleware(['warehouse-owner']), getMarketTrends);
router.get('/dashboard', authMiddleware, roleMiddleware(['warehouse-owner']), getOwnerDashboard);

module.exports = router;