const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  professionalism: { type: Number, min: 1, max: 5 },
  communication: { type: Number, min: 1, max: 5 },
  knowledge: { type: Number, min: 1, max: 5 },
  valueForMoney: { type: Number, min: 1, max: 5 },
  title: { type: String, maxlength: 100 },
  comment: { type: String, maxlength: 1000 },
  isApproved: { type: Boolean, default: true },
  isReported: { type: Boolean, default: false },
  reportReason: { type: String },
  lawyerResponse: {
    comment: { type: String },
    respondedAt: { type: Date }
  }
}, { timestamps: true });

reviewSchema.index({ lawyerId: 1, rating: -1 });
reviewSchema.index({ userId: 1 });

module.exports = mongoose.model('Review', reviewSchema);
