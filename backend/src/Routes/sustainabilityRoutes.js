// backend/src/Routes/sustainabilityRoutes.js
const express = require('express');
const router = express.Router();
const { 
  trackSustainability, 
  getWarehouseReport, 
  getGreenLeaderboard,
  getOwnerDashboard 
} = require('../controllers/sustainabilityController');
const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');

router.post('/track', authMiddleware, trackSustainability);
router.get('/report/:warehouseId', authMiddleware, getWarehouseReport);
router.get('/leaderboard', getGreenLeaderboard);
router.get('/dashboard', authMiddleware, roleMiddleware(['warehouse-owner']), getOwnerDashboard);

module.exports = router;