
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// 🔥 Function name: createRazorpayOrder (taki duplicate na ho)
const createRazorpayOrder = async (amount, currency = 'INR', receipt) => {
  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1
    });
    return order;
  } catch (error) {
    console.error('Razorpay Order Error:', error.message);
    throw new Error('Failed to create payment order');
  }
};

const verifyPayment = (orderId, paymentId, signature) => {
  try {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    console.error('Payment Verification Error:', error.message);
    return false;
  }
};

// 🔥 NEW: Razorpay se actual refund process karo
const refundPayment = async (razorpayPaymentId, amount) => {
  try {
    const refund = await razorpay.payments.refund(razorpayPaymentId, {
      amount: Math.round(amount * 100), // paise me convert
      speed: 'normal',
    });
    return refund;
  } catch (error) {
    console.error('Razorpay Refund Error:', error.message);
    throw new Error('Failed to process refund');
  }
};

module.exports = { createRazorpayOrder, verifyPayment, refundPayment, razorpay };