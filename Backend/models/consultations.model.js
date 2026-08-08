const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true },
  type: { 
    type: String,
    enum: ['chat', 'video_call', 'voice_call', 'in_person'],
    required: true
  },
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 30 },
  timezone: { type: String, default: 'Asia/Kolkata' },
  status: { 
    type: String,
    enum: [
      'pending', 'confirmed', 'in_progress', 
      'completed', 'cancelled', 'no_show', 'rescheduled'
    ],
    default: 'pending'
  },
  meetingLink: { type: String },
  roomId: { type: String },
  fee: { type: Number, required: true },
  platformFee: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { 
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  userNotes: { type: String },
  lawyerNotes: { type: String },
  rating: {
    score: { type: Number, min: 1, max: 5 },
    review: { type: String },
    createdAt: { type: Date },
  isHidden: { type: Boolean, default: false }
  },
  remindersSent: [{
    type: { type: String, enum: ['email', 'sms', 'push'] },
    sentAt: { type: Date }
  }]
}, { timestamps: true });

consultationSchema.index({ caseId: 1 });
consultationSchema.index({ userId: 1 });
consultationSchema.index({ lawyerId: 1 });
consultationSchema.index({ scheduledAt: 1 });
consultationSchema.index({ status: 1 });

module.exports = mongoose.model('Consultation', consultationSchema);
