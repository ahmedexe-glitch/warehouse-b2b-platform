// backend/src/Routes/shipmentRoutes.js
const express = require('express');
const router = express.Router();
const { createShipment, getShipments, updateTracking, uploadPOD } = require('../controllers/shipmentController');
const authMiddleware = require('../Middlewares/authMiddleware');
const roleMiddleware = require('../Middlewares/roleMiddleware');
const multer = require('multer');

const upload = multer({ dest: 'Uploads/pod/' });

router.post('/', authMiddleware, roleMiddleware(['warehouse-owner']), createShipment);
router.get('/owner', authMiddleware, roleMiddleware(['warehouse-owner']), getShipments);
router.get('/customer', authMiddleware, getShipments);
router.patch('/:id/track', authMiddleware, updateTracking);
router.post('/:id/pod', authMiddleware, upload.single('podImage'), uploadPOD);

module.exports = router;