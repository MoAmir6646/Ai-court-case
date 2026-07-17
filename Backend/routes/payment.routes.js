const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect } = require('../middleware/authmiddleware');

router.post('/create-order', protect, paymentController.createOrder);
router.post('/verify', protect, paymentController.verifyPaymentOrder);
router.get('/history', protect, paymentController.getPaymentHistory);
router.post('/refund', protect, paymentController.requestRefund);

module.exports = router;
