const { Notification } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// @desc    Get notifications
// @route   GET /api/v1/notifications
// @access  Private
const getNotifications = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const query = { userId: req.user.id };

  if (unreadOnly === 'true') query.isRead = false;

  const notifications = await Notification.find(query)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({ userId: req.user.id, isRead: false });

  apiResponse(res, 200, 'Notifications fetched', { 
    notifications, 
    unreadCount,
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Mark notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
const markAsRead = catchAsync(async (req, res, next) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    return next(new AppError('Notification not found', 404));
  }

  apiResponse(res, 200, 'Notification marked as read', { notification });
});

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
const markAllAsRead = catchAsync(async (req, res, next) => {
  await Notification.updateMany(
    { userId: req.user.id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  apiResponse(res, 200, 'All notifications marked as read');
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
