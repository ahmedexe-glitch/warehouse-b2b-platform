// backend/src/Routes/securityRoutes.js
const express = require('express');
const router = express.Router();

const {
  enable2FA,
  getAuditLogs,
  downloadGDPRReport
} = require('../controllers/securityController');

const authMiddleware = require('../Middlewares/authMiddleware');
const verify2FA = require('../Middlewares/2faMiddleware'); // ✅ Keep only this one

/* =========================================================
   🔐 Security Routes
========================================================= */

// Enable 2FA
router.post('/2fa/enable', authMiddleware, enable2FA);

// Verify 2FA
router.post('/2fa/verify', authMiddleware, verify2FA);

// View Audit Logs
router.get('/audit-logs', authMiddleware, getAuditLogs);

// Download GDPR Data Report
router.get('/gdpr-report', authMiddleware, downloadGDPRReport);

module.exports = router;
