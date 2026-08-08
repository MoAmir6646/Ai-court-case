const express = require('express');
const router = express.Router();
const consultationController = require('../controllers/consultation.controller');
const { protect, restrictTo } = require('../middleware/authmiddleware');

router.post('/', protect, restrictTo('user'), consultationController.bookConsultation);
router.get('/', protect, consultationController.getMyConsultations);

router.get('/lawyer-reviews', protect, restrictTo('lawyer'), consultationController.getLawyerReviews);

router.get('/:id', protect, consultationController.getConsultationById);
router.put('/:id/accept', protect, restrictTo('lawyer'), consultationController.acceptConsultation);
router.put('/:id/reject', protect, restrictTo('lawyer'), consultationController.rejectConsultation);
router.put('/:id/complete', protect, consultationController.completeConsultation);
router.post('/:id/rate', protect, restrictTo('user'), consultationController.rateConsultation);
module.exports = router;
