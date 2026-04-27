// backend/src/Routes/predictionRoutes.js
const express = require('express');
const router = express.Router();
const { 
  getDemandForecast,
  getInventoryAlerts,
  getPriceSuggestions,
  getChurnRisk,
  getAIDashboard 
} = require('../controllers/predictionController');
const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');

router.get('/demand/:warehouseId', authMiddleware, getDemandForecast);
router.get('/alerts', authMiddleware, roleMiddleware(['warehouse-owner']), getInventoryAlerts);
router.get('/pricing', authMiddleware, getPriceSuggestions);
router.get('/churn', authMiddleware, roleMiddleware(['admin']), getChurnRisk);
router.get('/dashboard', authMiddleware, roleMiddleware(['warehouse-owner']), getAIDashboard);

module.exports = router;