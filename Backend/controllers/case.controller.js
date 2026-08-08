const { Case, CaseDocument, Lawyer, AIAnalysis, ActivityLog,User } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const cloudinary = require('../config/cloudinary');
const { analyzeCase } = require('../utils/ai.util');
const { emitToUser } = require('../utils/socket.util');
const { extractTextFromPDF } = require('../utils/pdfExtract.util');
const { summarizeDocument } = require('../utils/ai.util');
const { translateText } = require('../utils/translate.util');
const { sendEmail } = require('../utils/email.util');

// Create new case
// const createCase = catchAsync(async (req, res, next) => {
//   const { title, description, category, subCategory, priority, city, state, budget } = req.body;

//   const caseData = await Case.create({
//     userId: req.user.id,
//     title,
//     description,
//     category,
//     subCategory,
//     priority: priority || 'medium',
//     city,
//     state,
//     budget: budget || { min: 0, max: 0, currency: 'INR' }
//   });

//   await ActivityLog.create({
//     userId: req.user.id,
//     action: 'case_created',
//     targetType: 'case',
//     targetId: caseData._id,
//     description: `Case created: ${title}`
//   });

//   apiResponse(res, 201, 'Case created successfully', { case: caseData });
// });

const createCase = catchAsync(async (req, res, next) => {
  try {
    console.log('📝 Creating case...');
    console.log('User ID:', req.user.id);
    console.log('Request Body:', JSON.stringify(req.body, null, 2));

    const { title, description, category, subCategory, priority, city, state, budget } = req.body;

    // 🔥 Check required fields
    if (!title || !description || !category) {
      console.log('❌ Missing required fields:', { title, description, category });
      return next(new AppError('Title, description and category are required', 400));
    }

    const caseData = await Case.create({
      userId: req.user.id,
      title,
      description,
      category,
      subCategory: subCategory || '',
      priority: priority || 'medium',
      city: city || '',
      state: state || '',
      budget: budget || { min: 0, max: 0, currency: 'INR' },
      status: 'draft'
    });

    console.log('✅ Case created:', caseData._id);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'case_created',
      targetType: 'case',
      targetId: caseData._id,
      description: `Case created: ${title}`
    });

    apiResponse(res, 201, 'Case created successfully', { case: caseData });
  } catch (error) {
    console.error('❌ Case creation error:', error.message);
    console.error('Stack:', error.stack);
    return next(new AppError(error.message, 500));
  }
});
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
  // 🔥 First find if user has access
  const caseData = await Case.findById(req.params.id)
    .populate('userId', 'name email phone')
    .populate({
      path: 'lawyerId',
      populate: {
        path: 'userId',
        select: 'name email phone'
      }
    });

  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (!caseData.userId) {
    return next(new AppError('This case has corrupted owner data — contact support', 500));
  }

  // 🔥 Check access: owner OR assigned lawyer's user ID
  const hasAccess = 
    caseData.userId._id.toString() === req.user.id ||
    (caseData.lawyerId && caseData.lawyerId.userId && caseData.lawyerId.userId._id.toString() === req.user.id) ||
    req.user.role === 'admin';

  if (!hasAccess) {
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

  // 🔥 PERMISSION CHECK: Only case owner OR assigned lawyer
  const isOwner = caseData.userId.toString() === req.user.id;
  const isAssignedLawyer = caseData.lawyerId && caseData.lawyerId.toString() === req.user.id;
  
  if (!isOwner && !isAssignedLawyer) {
    return next(new AppError('You do not have permission to upload documents for this case', 403));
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

  const isOwner = caseData.userId.toString() === req.user.id;

  let isAssignedLawyer = false;
  if (caseData.lawyerId) {
    const lawyerProfile = await Lawyer.findById(caseData.lawyerId);
    isAssignedLawyer = lawyerProfile?.userId.toString() === req.user.id;
  }

  if (!isOwner && !isAssignedLawyer) {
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
const getLawyerMatches = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.id);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  // 🔥 SABHI VERIFIED LAWYERS DIKHAO — CHAHE CATEGORY KUCH BHI HO
  const lawyers = await Lawyer.find({
    verificationStatus: 'verified',
    isAvailable: true
    // ❌ specializations: { $in: [caseData.category.toLowerCase()] }  // 🔥 FILTER HATAO
  })
  .populate('userId', 'name avatar')
  .sort({ 'stats.rating': -1, 'stats.completedCases': -1 })
  .limit(20);

  apiResponse(res, 200, 'Lawyer matches fetched', {
    lawyers,
    totalMatches: lawyers.length,
    category: caseData.category  // Client ko pata chalega kis category ka case hai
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

  // Email bhejo
  const populatedCase = await Case.findById(caseData._id).populate('userId', 'name email');
  const lawyerUser = await User.findById(req.user.id);

if (populatedCase.userId?.email) {
  console.log('📧 Attempting to send email to:', populatedCase.userId.email);
const emailResult = await sendEmail(
  populatedCase.userId.email,
  
    `Aapka case accept ho gaya — ${caseData.caseNumber}`,
    `<h2>Namaste ${populatedCase.userId.name},</h2>
     <p><strong>${lawyerUser.name}</strong> ne aapka case "${caseData.title}" accept kar liya hai.</p>
     <p>Case Number: ${caseData.caseNumber}</p>`
  );
  console.log('📧 Email send result:', emailResult);
}

  apiResponse(res, 200, 'Case accepted', { case: caseData });
}
});


// Summarize a single PDF document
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

// Translate case title/description/summary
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
});
// 🔥 NEW: Turant call/video request bhejo — bina booking/payment ke
const requestCall = catchAsync(async (req, res, next) => {
  const { callType } = req.body; // 'voice' ya 'video'

  const caseData = await Case.findById(req.params.id)
    .populate('userId', 'name email')
    .populate({
      path: 'lawyerId',
      populate: { path: 'userId', select: 'name email' }
    });

  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (!caseData.lawyerId || !caseData.lawyerId.userId) {
    return next(new AppError('Is case par abhi koi lawyer assign nahi hai', 400));
  }

  const isOwner = caseData.userId._id.toString() === req.user.id;
  const isAssignedLawyer = caseData.lawyerId.userId._id.toString() === req.user.id;

  if (!isOwner && !isAssignedLawyer) {
    return next(new AppError('Not authorized', 403));
  }

  // Jo request bhej raha hai, aur jisko request jaani hai
  const requester = isOwner ? caseData.userId : caseData.lawyerId.userId;
  const recipient = isOwner ? caseData.lawyerId.userId : caseData.userId;

  const callLabel = callType === 'video' ? 'Video Call' : 'Voice Call';

  if (recipient?.email) {
    console.log('📧 Attempting to send call request email to:', recipient.email);
    const emailResult = await sendEmail(
      recipient.email,
      `📞 ${callLabel} Request — ${caseData.title}`,
      `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
         <h2 style="color: #a9762f;">⚖️ Nyaya Sahayak</h2>
         <p>Namaste <strong>${recipient.name}</strong>,</p>
         <p><strong>${requester.name}</strong> aapse <strong>${callLabel}</strong> par baat karna chahte hain, case "<strong>${caseData.title}</strong>" (${caseData.caseNumber}) ke baare mein.</p>
         <p>Kripya platform par login karke chat section se call schedule/join karein.</p>
         <div style="margin: 20px 0;">
           <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/cases/${caseData._id}"
              style="background: #a9762f; color: #fff; padding: 10px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
             View Case
           </a>
         </div>
         <p style="font-size: 12px; color: #7f8c8d;">Ye automated notification hai — is email ka reply na karein.</p>
       </div>`
    );
    console.log('📧 Call request email result:', emailResult);
  }

  emitToUser(recipient._id.toString(), 'call_request_received', {
    caseId: caseData._id,
    fromName: requester.name,
    callType
  });

  apiResponse(res, 200, 'Call request sent successfully');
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
  requestCall 
};