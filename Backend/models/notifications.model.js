const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  type: { 
    type: String,
    enum: [
      'case_update', 'consultation_reminder', 'payment_success',
      'payment_failed', 'message_received', 'lawyer_assigned',
      'document_verified', 'system', 'marketing'
    ],
    required: true
  },
  data: {
    screen: { type: String },
    id: { type: String }
  },
  channels: [{
    type: { type: String, enum: ['push', 'email', 'sms'] },
    status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
    sentAt: { type: Date },
    error: { type: String }
  }],
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  expiresAt: { type: Date }
}, { timestamps: true });

notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
