const { Case, CaseDocument, Lawyer, AIAnalysis, ActivityLog } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const cloudinary = require('../config/cloudinary');
const { analyzeCase } = require('../utils/ai.util');
const { emitToUser } = require('../utils/socket.util');
const { extractTextFromPDF } = require('../utils/pdfExtract.util');
const { summarizeDocument } = require('../utils/ai.util');
const { translateText } = require('../utils/translate.util');
const { sendCaseUpdateDigest } = require('../utils/email.service');
const { getNewsBriefing } = require('../utils/news.service');
// Create new case
const createCase = catchAsync(async (req, res, next) => {
  const { title, description, category, subCategory, priority, city, state, budget } = req.body;

  const caseData = await Case.create({
    userId: req.user.id,
    title,
    description,
    category,
    subCategory,
    priority: priority || 'medium',
    city,
    state,
    budget: budget || { min: 0, max: 0, currency: 'INR' }
  });

  await ActivityLog.create({
    userId: req.user.id,
    action: 'case_created',
    targetType: 'case',
    targetId: caseData._id,
    description: `Case created: ${title}`
  });

  apiResponse(res, 201, 'Case created successfully', { case: caseData });
});

// Get user's cases
// Get user's cases
const getMyCases = catchAsync(async (req, res, next) => {
  const { status, search, page = 1, limit = 12 } = req.query;
  const query = { userId: req.user.id, isDeleted: false };
  
  if (status) query.status = status;

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { caseNumber: { $regex: search, $options: 'i' } }
    ];
  }

  const cases = await Case.find(query)
    .populate('lawyerId', 'specializations stats.rating')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Case.countDocuments(query);

  apiResponse(res, 200, 'Cases fetched', { 
    cases, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// Get case by ID
const getCaseById = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id)
    .populate('userId', 'name email phone')
    .populate('lawyerId', 'specializations stats.rating consultationFee');

  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId._id.toString() !== req.user.id && 
      caseData.lawyerId?.userId?.toString() !== req.user.id &&
      req.user.role !== 'admin') {
    return next(new AppError('Not authorized to view this case', 403));
  }

  const documents = await CaseDocument.find({ caseId: caseData._id });
  const aiAnalysis = await AIAnalysis.find({ caseId: caseData._id }).sort({ createdAt: -1 });

  apiResponse(res, 200, 'Case fetched', { 
    case: caseData, 
    documents, 
    aiAnalysis: aiAnalysis[0] || null 
  });
});

// Update case
const updateCase = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized', 403));
  }

  const updatedCase = await Case.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  apiResponse(res, 200, 'Case updated', { case: updatedCase });
});

// Delete case (soft delete)
const deleteCase = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized', 403));
  }

  caseData.isDeleted = true;
  caseData.deletedAt = new Date();
  await caseData.save();

  apiResponse(res, 200, 'Case deleted');
});

// Upload documents to case
const uploadDocuments = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (!req.files || req.files.length === 0) {
    return next(new AppError('Please upload at least one file', 400));
  }

  const uploadedDocs = [];

  for (const file of req.files) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: `cases/${req.params.id}`, resource_type: 'auto' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(file.buffer);
    });

    let extractedText = '';
    if (file.mimetype === 'application/pdf') {
      extractedText = await extractTextFromPDF(file.buffer);
    }

    const doc = await CaseDocument.create({
      caseId: req.params.id,
      uploadedBy: req.user.id,
      originalName: file.originalname,
      fileName: result.public_id,
      url: result.secure_url,
      mimeType: file.mimetype,
      size: file.size,
      documentType: req.body.documentType || 'other',
      aiAnalysis: {
        isProcessed: !!extractedText,
        extractedText: extractedText.slice(0, 10000)
      }
    });

    uploadedDocs.push(doc);
  }

  await ActivityLog.create({
    userId: req.user.id,
    action: 'document_uploaded',
    targetType: 'document',
    targetId: caseData._id,
    description: `${uploadedDocs.length} documents uploaded`
  });

  apiResponse(res, 201, 'Documents uploaded', { documents: uploadedDocs });
});

// AI analyze case
const analyzeCaseAI = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  const documents = await CaseDocument.find({ caseId: caseData._id });
  let caseText = caseData.description;
  documents.forEach(doc => {
    if (doc.aiAnalysis?.extractedText) {
      caseText += '\n' + doc.aiAnalysis.extractedText;
    }
  });

  const analysis = await analyzeCase(caseText);

  const aiAnalysis = await AIAnalysis.create({
    caseId: caseData._id,
    type: 'case_summary',
    input: caseText,
    output: analysis
  });

  caseData.status = 'ai_analyzed';
  await caseData.save();

  apiResponse(res, 200, 'Case analyzed successfully', { analysis: aiAnalysis });
});

// Get lawyer matches for case
// const getLawyerMatches = catchAsync(async (req, res, next) => {
//   const caseData = await Case.findById(req.params.id);
//   if (!caseData) {
//     return next(new AppError('Case not found', 404));
//   }

//   const lawyers = await Lawyer.find({
//     verificationStatus: 'verified',
//     isAvailable: true,
//     specializations: { $in: [caseData.category] },
//     $or: [
//       { practiceCities: caseData.city },
//       { practiceCities: caseData.state }
//     ]
//   })
//   .populate('userId', 'name avatar')
//   .sort({ 'stats.rating': -1, 'stats.completedCases': -1 })
//   .limit(5);

//   apiResponse(res, 200, 'Lawyer matches fetched', { 
//     lawyers, 
//     totalMatches: lawyers.length 
//   });
// });
// Get lawyer matches for case
const getLawyerMatches = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  console.log('🔍 Case category:', caseData.category);
  console.log('🔍 Case city:', caseData.city);
  console.log('🔍 Case state:', caseData.state);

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

  console.log('🔍 Lawyers found:', lawyers.length);

  apiResponse(res, 200, 'Lawyer matches fetched', { 
    lawyers, 
    totalMatches: lawyers.length 
  });
});
// Select lawyer for case
const selectLawyer = catchAsync(async (req, res, next) => {
  const { lawyerId } = req.body;
  const caseData = await Case.findById(req.params.id);
  
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  const lawyer = await Lawyer.findById(lawyerId);
  if (!lawyer || lawyer.verificationStatus !== 'verified') {
    return next(new AppError('Lawyer not found or not verified', 404));
  }

  caseData.lawyerId = lawyerId;
  caseData.status = 'lawyer_assigned';
  await caseData.save();

  emitToUser(lawyer.userId.toString(), 'new_case_request', {
    caseId: caseData._id,
    title: caseData.title,
    message: 'You have a new case request'
  });

  apiResponse(res, 200, 'Lawyer selected. Request sent to lawyer.', { case: caseData });
});

// Lawyer response to case (accept/reject)
const lawyerResponse = catchAsync(async (req, res, next) => {
  const { action } = req.body;
  const caseData = await Case.findById(req.params.id);
  
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (caseData.lawyerId?.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized for this case', 403));
  }

  if (action === 'accept') {
    caseData.status = 'in_progress';
    await caseData.save();

    lawyer.stats.activeCases += 1;
    await lawyer.save();

    emitToUser(caseData.userId.toString(), 'lawyer_accepted', {
      caseId: caseData._id,
      message: 'Lawyer has accepted your case!'
    });

    apiResponse(res, 200, 'Case accepted', { case: caseData });
  } else {
    caseData.lawyerId = null;
    caseData.status = 'ai_analyzed';
    await caseData.save();

    emitToUser(caseData.userId.toString(), 'lawyer_rejected', {
      caseId: caseData._id,
      message: 'Lawyer rejected. Please select another lawyer.'
    });

    apiResponse(res, 200, 'Case rejected. User notified.');
  }
});


const summarizeDocumentAI = catchAsync(async (req, res, next) => {
  const { id, docId } = req.params;

  const doc = await CaseDocument.findById(docId);
  if (!doc || doc.caseId.toString() !== id) {
    return next(new AppError('Document not found', 404));
  }

  if (!doc.aiAnalysis?.extractedText) {
    return next(new AppError('Sirf PDF documents summarize ho sakte hain — is file mein extractable text nahi mila', 400));
  }

  const summary = await summarizeDocument(doc.aiAnalysis.extractedText, doc.originalName);

  doc.aiAnalysis.summary = summary;
  doc.aiAnalysis.isProcessed = true;
  await doc.save();

  apiResponse(res, 200, 'Document summarized', { document: doc });
});
const translateCase = catchAsync(async (req, res, next) => {
  const { lang } = req.body;
  if (!lang) {
    return next(new AppError('Target language code zaroori hai (e.g. hi, bn, ta)', 400));
  }

  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  const [translatedTitle, translatedDescription] = await Promise.all([
    translateText(caseData.title, lang),
    translateText(caseData.description, lang)
  ]);

  let translatedSummary = null;
  const latestAnalysis = await AIAnalysis.findOne({ caseId: caseData._id }).sort({ createdAt: -1 });
  if (latestAnalysis?.output?.summary) {
    translatedSummary = await translateText(latestAnalysis.output.summary, lang);
  }

  apiResponse(res, 200, 'Translation complete', {
    lang,
    title: translatedTitle,
    description: translatedDescription,
    summary: translatedSummary
  });
  
// @desc    Update case status
// @route   PUT /api/v1/cases/:id/status
// @access  Private
const updateCaseStatus = catchAsync(async (req, res, next) => {
  const { status, notes } = req.body;
  
  const caseData = await Case.findById(req.params.id)
    .populate('userId', 'name email')
    .populate('lawyerId', 'name email');
  
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }
  
  // Update status
  caseData.status = status;
  caseData.statusHistory.push({
    status,
    notes,
    changedBy: req.user.id,
    changedAt: new Date()
  });
  await caseData.save();
  
  // 🔥 Get news briefing for this category
  const newsBriefing = await getNewsBriefing(caseData.category);
  
  // 🔥 Send email to client
  if (caseData.userId?.email) {
    await sendCaseUpdateDigest(
      caseData.userId.email,
      caseData.userId.name,
      caseData,
      newsBriefing
    );
  }
  
  // 🔥 Send email to lawyer (if assigned)
  if (caseData.lawyerId?.email) {
    await sendCaseUpdateDigest(
      caseData.lawyerId.email,
      caseData.lawyerId.name,
      caseData,
      newsBriefing
    );
  }
  
  apiResponse(res, 200, 'Case status updated and email sent', { case: caseData });
});
});
module.exports = {
  createCase,
  getMyCases,
  getCaseById,
  updateCase,
  deleteCase,
  uploadDocuments,
  analyzeCaseAI,
  getLawyerMatches,
  selectLawyer,
  lawyerResponse,
  summarizeDocumentAI,
    translateCase,
    // updateCaseStatus
};

