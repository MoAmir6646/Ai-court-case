const mongoose = require('mongoose');

const lawyerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
 barCouncilId: {
  type: String,
  unique: true,
  sparse: true  
},
  barCouncilState: { type: String, required: false },
  enrollmentYear: { type: Number, required: false },
  specializations: [{ 
    type: String,
    enum: [
      'criminal', 'civil', 'family', 'corporate', 
      'property', 'tax', 'constitutional', 'labor',
      'ipr', 'environmental', 'cyber', 'banking'
    ]
  }],
  experienceYears: { type: Number, default: 0 },
  education: [{ degree: String, university: String, year: Number }],
  courts: [{ 
    type: String,
    enum: ['supreme_court', 'high_court', 'district_court', 'tribunal']
  }],
  practiceCities: [{ type: String }],
  consultationFee: { type: Number, required: true, min: 0 },
  feePerHearing: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  verificationStatus: { 
    type: String, 
    enum: ['pending', 'under_review', 'verified', 'rejected'], 
    default: 'pending' 
  },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: { type: Date },
  documents: [{
    type: { type: String, enum: ['bar_certificate', 'degree_certificate', 'identity_proof', 'address_proof'] },
    url: String,
    verified: { type: Boolean, default: false }
  }],
  availability: {
    monday: [{ start: String, end: String }],
    tuesday: [{ start: String, end: String }],
    wednesday: [{ start: String, end: String }],
    thursday: [{ start: String, end: String }],
    friday: [{ start: String, end: String }],
    saturday: [{ start: String, end: String }],
    sunday: [{ start: String, end: String }]
  },
  isAvailable: { type: Boolean, default: true },
  stats: {
    totalCases: { type: Number, default: 0 },
    completedCases: { type: Number, default: 0 },
    activeCases: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 }
  },
  bio: { type: String, maxlength: 1000 },
  languages: [{ type: String }],
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String
  }
}, { timestamps: true });

lawyerSchema.index({ userId: 1 });
lawyerSchema.index({ verificationStatus: 1 });
lawyerSchema.index({ specializations: 1 });
lawyerSchema.index({ 'stats.rating': -1 });
lawyerSchema.index({ practiceCities: 1 });

module.exports = mongoose.model('Lawyer', lawyerSchema);
