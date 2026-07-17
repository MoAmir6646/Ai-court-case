const { Payment, Consultation } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { verifyPayment } = require('../utils/razorpay.util');

// @desc    Create payment order
// @route   POST /api/v1/payments/create-order
// @access  Private
const createOrder = catchAsync(async (req, res, next) => {
  const { amount, consultationId } = req.body;

  const order = await require('../utils/razorpay.util').createOrder(
    amount, 
    'INR', 
    `consult_${consultationId}_${Date.now()}`
  );

  apiResponse(res, 200, 'Order created', { order });
});

// @desc    Verify payment
// @route   POST /api/v1/payments/verify
// @access  Private
const verifyPaymentOrder = catchAsync(async (req, res, next) => {
  const { orderId, paymentId, signature, consultationId } = req.body;

  const isValid = verifyPayment(orderId, paymentId, signature);
  if (!isValid) {
    return next(new AppError('Invalid payment signature', 400));
  }

  // Update payment status
  const payment = await Payment.findOneAndUpdate(
    { gatewayOrderId: orderId },
    { 
      status: 'completed',
      gatewayPaymentId: paymentId,
      gatewaySignature: signature
    },
    { new: true }
  );

  // Update consultation payment status
  await Consultation.findByIdAndUpdate(consultationId, { paymentStatus: 'paid' });

  apiResponse(res, 200, 'Payment verified successfully', { payment });
});

// @desc    Get payment history
// @route   GET /api/v1/payments/history
// @access  Private
const getPaymentHistory = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;

  const query = {
    $or: [{ fromUser: req.user.id }, { toUser: req.user.id }]
  };

  const payments = await Payment.find(query)
    .populate('fromUser', 'name email')
    .populate('toUser', 'name email')
    .populate('consultationId', 'type scheduledAt')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Payment.countDocuments(query);

  apiResponse(res, 200, 'Payment history fetched', { 
    payments, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Request refund
// @route   POST /api/v1/payments/refund
// @access  Private
const requestRefund = catchAsync(async (req, res, next) => {
  const { paymentId, reason } = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    return next(new AppError('Payment not found', 404));
  }

  if (payment.fromUser.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  payment.status = 'refunded';
  await payment.save();

  // Update consultation
  await Consultation.findByIdAndUpdate(payment.consultationId, { paymentStatus: 'refunded' });

  apiResponse(res, 200, 'Refund processed', { payment });
});

module.exports = {
  createOrder,
  verifyPaymentOrder,
  getPaymentHistory,
  requestRefund
};
