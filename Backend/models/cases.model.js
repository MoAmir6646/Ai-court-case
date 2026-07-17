const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseNumber: { type: String, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer' },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { 
    type: String,
    enum: [
      'criminal', 'civil', 'family', 'corporate', 
      'property', 'tax', 'constitutional', 'labor',
      'ipr', 'environmental', 'cyber', 'banking', 'other'
    ],
    required: true 
  },
  subCategory: { type: String },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { 
    type: String,
    enum: [
      'draft', 'submitted', 'under_review', 'ai_analyzed',
      'lawyer_assigned', 'in_progress', 'pending_documents',
      'hearing_scheduled', 'resolved', 'closed', 'disputed'
    ],
    default: 'draft'
  },
  courtType: { 
    type: String,
    enum: ['supreme_court', 'high_court', 'district_court', 'tribunal', 'not_filed']
  },
  courtName: { type: String },
  courtLocation: { type: String },
  caseFilingDate: { type: Date },
  nextHearingDate: { type: Date },
  city: { type: String },
  state: { type: String },
  budget: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' }
  },
  isPublic: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

caseSchema.pre('save', async function(next) {
  if (!this.caseNumber) {
    const count = await mongoose.model('Case').countDocuments();
    this.caseNumber = `CASE-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
});

caseSchema.index({ userId: 1 });
caseSchema.index({ lawyerId: 1 });
caseSchema.index({ status: 1 });
caseSchema.index({ category: 1 });
caseSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Case', caseSchema);
