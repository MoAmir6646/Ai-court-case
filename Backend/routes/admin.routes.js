const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middleware/authmiddleware');

router.get('/dashboard', protect, restrictTo('admin'), adminController.getDashboard);
router.get('/users', protect, restrictTo('admin'), adminController.getAllUsers);
router.get('/lawyers', protect, restrictTo('admin'), adminController.getAllLawyers);
router.get('/unverified-users', protect, restrictTo('admin'), adminController.getUnverifiedUsers);
router.put('/verify-user/:userId', protect, restrictTo('admin'), adminController.verifyUser);
router.put('/verify-lawyer/:lawyerId', protect, restrictTo('admin'), adminController.verifyLawyer);
router.put('/reject-lawyer/:lawyerId', protect, restrictTo('admin'), adminController.rejectLawyer);
router.put('/block-user/:userId', protect, restrictTo('admin'), adminController.blockUser);
router.put('/unblock-user/:userId', protect, restrictTo('admin'), adminController.unblockUser);
router.get('/stats', protect, restrictTo('admin'), adminController.getStats);
router.get('/activity-logs', protect, restrictTo('admin'), adminController.getActivityLogs);
router.get('/reviews', protect, restrictTo('admin'), adminController.getAllReviews);
router.put('/reviews/:consultationId/moderate', protect, restrictTo('admin'), adminController.moderateReview);
module.exports = router;