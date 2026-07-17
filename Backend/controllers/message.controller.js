const { Message, Consultation } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { emitToConsultation } = require('../utils/socket.util');

// @desc    Send message
// @route   POST /api/v1/messages
// @access  Private
const sendMessage = catchAsync(async (req, res, next) => {
  const { consultationId, content, contentType, fileUrl, fileName, replyTo } = req.body;

  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  // Check if user is part of consultation
  if (consultation.userId.toString() !== req.user.id && 
      consultation.lawyerId.toString() !== req.user.id) {
    return next(new AppError('Not authorized for this consultation', 403));
  }

  const receiverId = consultation.userId.toString() === req.user.id 
    ? consultation.lawyerId 
    : consultation.userId;

  const message = await Message.create({
    consultationId,
    caseId: consultation.caseId,
    senderId: req.user.id,
    receiverId,
    content,
    contentType: contentType || 'text',
    fileUrl,
    fileName,
    replyTo
  });

  // Emit real-time message
  emitToConsultation(consultationId, 'new_message', {
    message,
    consultationId
  });

  apiResponse(res, 201, 'Message sent', { message });
});

// @desc    Get messages for consultation
// @route   GET /api/v1/messages/consultation/:consultationId
// @access  Private
const getMessages = catchAsync(async (req, res, next) => {
  const { consultationId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const consultation = await Consultation.findById(consultationId);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  const messages = await Message.find({ consultationId })
    .populate('senderId', 'name avatar')
    .populate('replyTo', 'content senderId')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: 1 });

  const total = await Message.countDocuments({ consultationId });

  apiResponse(res, 200, 'Messages fetched', { 
    messages, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Mark message as read
// @route   PUT /api/v1/messages/:id/read
// @access  Private
const markAsRead = catchAsync(async (req, res, next) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!message) {
    return next(new AppError('Message not found', 404));
  }

  apiResponse(res, 200, 'Message marked as read', { message });
});

module.exports = {
  sendMessage,
  getMessages,
  markAsRead
};
