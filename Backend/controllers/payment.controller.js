const { Payment, Consultation, Case } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { createOrder: createRazorpayOrder, verifyPayment,refundPayment  } = require('../utils/razorpay.util');

// ==========================================
// 1. CREATE ORDER
// ==========================================
const createOrder = catchAsync(async (req, res, next) => {
  const { amount, consultationId, caseId, type = 'consultation' } = req.body;

  if (!amount) {
    return next(new AppError('Amount is required', 400));
  }

  const platformFee = Math.round(amount * 0.05);
  const gst = Math.round(platformFee * 0.18);
  const totalAmount = amount + platformFee + gst;

  const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  let toUser = null;
  if (consultationId) {
    const consultation = await Consultation.findById(consultationId);
    if (consultation) toUser = consultation.lawyerId;
  } else if (caseId) {
    const caseData = await Case.findById(caseId);
    if (caseData) toUser = caseData.lawyerId;
  }

  if (!toUser) {
    return next(new AppError('Lawyer not found for this consultation/case', 404));
  }

  const razorpayOrder = await createRazorpayOrder(totalAmount, 'INR', transactionId);

  const payment = await Payment.create({
    transactionId,
    consultationId,
    caseId,
    fromUser: req.user.id,
    toUser,
    amount,
    platformFee,
    gst,
    totalAmount,
    currency: 'INR',
    type,
    status: 'pending',
    gateway: 'razorpay',
    gatewayOrderId: razorpayOrder.id,
    payoutStatus: 'pending'
  });

  apiResponse(res, 201, 'Order created successfully', {
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    key: process.env.RAZORPAY_KEY_ID,
    payment
  });
});

// ==========================================
// 2. VERIFY PAYMENT
// ==========================================
const verifyPaymentOrder = catchAsync(async (req, res, next) => {
  const { orderId, paymentId, signature, consultationId, caseId } = req.body;

  if (!orderId || !paymentId || !signature) {
    return next(new AppError('Missing required payment details', 400));
  }

  const isValid = verifyPayment(orderId, paymentId, signature);
  if (!isValid) {
    return next(new AppError('Invalid payment signature', 400));
  }

  const payment = await Payment.findOne({ gatewayOrderId: orderId });
  if (!payment) {
    return next(new AppError('Payment record not found', 404));
  }

  payment.gatewayPaymentId = paymentId;
  payment.gatewaySignature = signature;
  payment.status = 'completed';
  payment.paidAt = new Date();
  await payment.save();

  if (payment.consultationId) {
    await Consultation.findByIdAndUpdate(payment.consultationId, { paymentStatus: 'paid' });
  }
  if (payment.caseId) {
    await Case.findByIdAndUpdate(payment.caseId, { paymentStatus: 'paid' });
  }

  apiResponse(res, 200, 'Payment verified successfully', { payment });
});

// ==========================================
// 3. GET PAYMENT HISTORY
// ==========================================
const getPaymentHistory = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20, status, type } = req.query;

  const query = {
    $or: [{ fromUser: req.user.id }, { toUser: req.user.id }]
  };

  if (status) query.status = status;
  if (type) query.type = type;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const payments = await Payment.find(query)
    .populate('fromUser', 'name email')
    .populate('toUser', 'name email')
    .populate('consultationId', 'type scheduledAt')
    .populate('caseId', 'title caseNumber')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Payment.countDocuments(query);

  apiResponse(res, 200, 'Payment history fetched', {
    payments,
    meta: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit))
    }
  });
});

// ==========================================
// 4. REQUEST REFUND
// ==========================================
const requestRefund = catchAsync(async (req, res, next) => {
  const { paymentId, reason } = req.body;

  if (!paymentId) {
    return next(new AppError('Payment ID is required', 400));
  }

  const payment = await Payment.findOne({
    _id: paymentId,
    fromUser: req.user.id,
    status: 'completed'
  });

  if (!payment) {
    return next(new AppError('Payment not found or cannot be refunded', 404));
  }

  if (!payment.gatewayPaymentId) {
    return next(new AppError('Cannot refund — original payment reference missing', 400));
  }

  // 🔥 NEW: Actual Razorpay refund
  const refund = await refundPayment(payment.gatewayPaymentId, payment.totalAmount);

  payment.status = 'refunded';
  payment.payoutStatus = 'failed';
  payment.metadata = { ...payment.metadata, refundId: refund.id, refundReason: reason, refundedAt: new Date() };
  await payment.save();

  if (payment.consultationId) {
    await Consultation.findByIdAndUpdate(payment.consultationId, { paymentStatus: 'refunded' });
  }

  apiResponse(res, 200, 'Refund processed successfully', { payment });
});

// ==========================================
// 5. GET PAYMENT STATS
// ==========================================
const getPaymentStats = catchAsync(async (req, res, next) => {
  const stats = await Payment.aggregate([
    {
      $match: {
        $or: [{ fromUser: req.user.id }, { toUser: req.user.id }],
        status: 'completed'
      }
    },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$totalAmount' },
        count: { $sum: 1 }
      }
    }
  ]);

  apiResponse(res, 200, 'Payment stats fetched', { stats });
});

// ==========================================
// EXPORTS
// ==========================================
module.exports = {
  createOrder,
  verifyPaymentOrder,
  getPaymentHistory,
  requestRefund,
  getPaymentStats
};