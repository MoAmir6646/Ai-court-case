const { Case, AIAnalysis, Lawyer } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { analyzeCase, researchAssist } = require('../utils/ai.util');

// Analyze case with AI
const analyzeCaseAI = catchAsync(async (req, res, next) => {
  const { caseId } = req.body;
  
  const caseData = await Case.findById(caseId);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized', 403));
  }

  const analysis = await analyzeCase(caseData.description);

  const aiAnalysis = await AIAnalysis.create({
    caseId: caseData._id,
    type: 'case_summary',
    input: caseData.description,
    output: analysis
  });

  caseData.status = 'ai_analyzed';
  await caseData.save();

  apiResponse(res, 200, 'AI analysis completed', { analysis: aiAnalysis });
});

// AI research assist for lawyer
const researchAssistAI = catchAsync(async (req, res, next) => {
  const { query, caseId } = req.body;

  if (req.user.role !== 'lawyer' && req.user.role !== 'admin') {
    return next(new AppError('Only lawyers can use research assist', 403));
  }

  let caseContext = '';
  if (caseId) {
    const caseData = await Case.findById(caseId);
    if (caseData) caseContext = caseData.description;
  }

  const research = await researchAssist(query, caseContext);

  await AIAnalysis.create({
    caseId: caseId || null,
    type: 'legal_research',
    input: query,
    output: research
  });

  apiResponse(res, 200, 'Research completed', { research });
});

// AI match lawyers for case
const matchLawyersAI = catchAsync(async (req, res, next) => {
  const { caseId } = req.body;
  
  const caseData = await Case.findById(caseId);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  const lawyers = await Lawyer.find({
    verificationStatus: 'verified',
    isAvailable: true,
    specializations: { $in: [caseData.category] },
    $or: [
      { practiceCities: caseData.city },
      { practiceCities: caseData.state }
    ]
  })
  .populate('userId', 'name avatar')
  .sort({ 'stats.rating': -1, 'stats.completedCases': -1 })
  .limit(5);

  const lawyerMatches = lawyers.map(lawyer => ({
    lawyer,
    matchScore: calculateMatchScore(lawyer, caseData),
    reason: `Specializes in ${caseData.category} with ${lawyer.experienceYears} years experience`
  }));

  apiResponse(res, 200, 'Lawyer matches found', { 
    matches: lawyerMatches,
    total: lawyerMatches.length 
  });
});

const calculateMatchScore = (lawyer, caseData) => {
  let score = 0;
  
  if (lawyer.specializations.includes(caseData.category)) score += 40;
  if (lawyer.practiceCities.includes(caseData.city)) score += 30;
  else if (lawyer.practiceCities.includes(caseData.state)) score += 20;
  score += (lawyer.stats.rating / 5) * 20;
  score += Math.min(lawyer.experienceYears * 2, 10);
  
  return Math.min(score, 100);
};

module.exports = {
  analyzeCaseAI,
  researchAssistAI,
  matchLawyersAI
};