const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  action: { 
    type: String,
    enum: [
      'login', 'logout', 'register', 'profile_update',
      'case_created', 'case_updated', 'case_deleted',
      'document_uploaded', 'document_deleted',
      'consultation_booked', 'consultation_cancelled',
      'payment_made', 'payment_refunded',
      'lawyer_verified', 'lawyer_rejected',
      'review_posted', 'message_sent',
      'settings_changed', 'user_blocked', 'user_unblocked'
    ],
    required: true
  },
  targetType: { type: String, enum: ['user', 'lawyer', 'case', 'document', 'consultation', 'payment', 'system'] },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  description: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
  ip: { type: String },
  userAgent: { type: String },
  device: { type: String },
  location: {
    country: String,
    city: String,
    coordinates: [Number]
  },
  status: { type: String, enum: ['success', 'failure', 'warning'], default: 'success' },
  errorMessage: { type: String }
}, { timestamps: true });

activityLogSchema.index({ userId: 1, createdAt: -1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
