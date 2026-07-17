const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  transactionId: { type: String, unique: true, required: true },
  consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation' },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  platformFee: { type: Number, default: 0 },
  gst: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  type: { 
    type: String,
    enum: ['consultation', 'case_advance', 'case_full', 'refund', 'platform_fee', 'payout'],
    required: true
  },
  status: { 
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'disputed'],
    default: 'pending'
  },
  gateway: { 
    type: String,
    enum: ['razorpay', 'stripe', 'upi', 'bank_transfer'],
    required: true 
  },
  gatewayOrderId: { type: String },
  gatewayPaymentId: { type: String },
  gatewaySignature: { type: String },
  payoutStatus: { 
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  payoutId: { type: String },
  payoutDate: { type: Date },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ fromUser: 1 });
paymentSchema.index({ toUser: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
