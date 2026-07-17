const mongoose = require('mongoose');

const caseDocumentSchema = new mongoose.Schema({
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalName: { type: String, required: true },
  fileName: { type: String, required: true },
  url: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  documentType: { 
    type: String,
    enum: [
      'fir', 'complaint', 'evidence', 'witness_statement',
      'court_order', 'judgment', 'notice', 'affidavit',
      'contract', 'medical_report', 'photo', 'video', 'audio', 'other'
    ],
    default: 'other'
  },
  aiAnalysis: {
    isProcessed: { type: Boolean, default: false },
    extractedText: { type: String },
    summary: { type: String },
    keyPoints: [{ type: String }],
    confidence: { type: Number, min: 0, max: 100 }
  },
  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isConfidential: { type: Boolean, default: false },
  accessibleBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

caseDocumentSchema.index({ caseId: 1 });
caseDocumentSchema.index({ uploadedBy: 1 });

module.exports = mongoose.model('CaseDocument', caseDocumentSchema);
