// backend/src/Routes/supportRoutes.js
const express = require('express');
const router = express.Router();
const { 
  createTicket, 
  getTickets, 
  getTicketById, 
  addMessage, 
  updateStatus,
  getFAQs 
} = require('../controllers/supportController');
const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');

router.post('/tickets', authMiddleware, createTicket);
router.get('/tickets', authMiddleware, getTickets);
router.get('/tickets/:id', authMiddleware, getTicketById);
router.post('/tickets/:id/message', authMiddleware, addMessage);
router.patch('/tickets/:id/status', authMiddleware, roleMiddleware(['admin', 'warehouse-owner']), updateStatus);
router.get('/faqs', getFAQs);

module.exports = router;