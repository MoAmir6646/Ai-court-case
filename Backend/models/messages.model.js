const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation' },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  contentType: { 
    type: String,
    enum: ['text', 'image', 'document', 'voice', 'system'],
    default: 'text'
  },
  fileUrl: { type: String },
  fileName: { type: String },
  fileSize: { type: Number },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  isAiGenerated: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  deletedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

messageSchema.index({ consultationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ receiverId: 1 });
messageSchema.index({ isRead: 1 });

module.exports = mongoose.model('Message', messageSchema);
