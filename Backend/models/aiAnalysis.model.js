const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema({
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: false },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'CaseDocument' },
  model: { type: String, default: 'gpt-4' },
  version: { type: String },
  type: { 
    type: String,  
    enum: [
      'case_summary', 'legal_research', 'document_analysis',
      'risk_assessment', 'judgment_prediction', 'similar_cases',
      'compliance_check', 'contract_review'
    ],
    required: true
  },
  input: { type: String, required: true },
  output: {
    summary: { type: String },
    keyPoints: [{ type: String }],
    relevantLaws: [{
      act: String,
      section: String,
      description: String
    }],
    similarCases: [{
      title: String,
      citation: String,
      summary: String,
      relevanceScore: Number
    }],
    riskAssessment: {
      score: { type: Number, min: 0, max: 100 },
      factors: [{ type: String }],
      recommendation: { type: String }
    },
    suggestedLawyers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer' }],
    confidence: { type: Number, min: 0, max: 100 }
  },
  tokensUsed: { type: Number },
  processingTime: { type: Number },
  cost: { type: Number },
  userFeedback: {
    isHelpful: { type: Boolean },
    comment: { type: String }
  },
  isCached: { type: Boolean, default: false },
  expiresAt: { type: Date }
}, { timestamps: true });

aiAnalysisSchema.index({ caseId: 1, type: 1 });
aiAnalysisSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
