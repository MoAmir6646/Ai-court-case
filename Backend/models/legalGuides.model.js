const mongoose = require('mongoose');

const legalGuideSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    unique: true,
    enum: [
      'criminal', 'civil', 'family', 'corporate',
      'property', 'tax', 'constitutional', 'labor',
      'ipr', 'environmental', 'cyber', 'banking', 'other'
    ]
  },
  overview: { type: String },
  commonScenarios: [{ type: String }],
  applicableLaws: [{ act: String, section: String, description: String }],
  generalRights: [{ type: String }],
  typicalProcess: [{ type: String }],
  faqs: [{ question: String, answer: String }],
  generatedAt: { type: Date, default: Date.now },
  translations: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('LegalGuide', legalGuideSchema);