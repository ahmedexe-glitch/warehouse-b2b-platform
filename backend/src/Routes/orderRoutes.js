// backend/src/Routes/orderRoutes.js
const express = require('express');
const router = express.Router();

const {
  createOrderFromBooking,
  getOwnerOrders,
  updateOrderStatus,
  getCustomerOrders,
  confirmDelivery
} = require('../controllers/orderController');

const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');

// POST create order from booking (customer)
router.post('/create-from-booking', authMiddleware, createOrderFromBooking);

// Owner routes (accept both possible role names)
router.get('/owner', authMiddleware, roleMiddleware(['warehouse-owner', 'owner']), getOwnerOrders);

// Customer orders
router.get('/customer', authMiddleware, getCustomerOrders);

// Owner update status
router.patch('/:orderId/status', authMiddleware, roleMiddleware(['warehouse-owner', 'owner']), updateOrderStatus);

// Customer confirm delivery
router.patch('/:orderId/confirm-delivery', authMiddleware, confirmDelivery);

module.exports = router;
