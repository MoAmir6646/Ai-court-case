const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect, restrictTo } = require('../middleware/authmiddleware');

router.post('/', protect, restrictTo('user'), reviewController.createReview);
router.get('/lawyer/:lawyerId', reviewController.getLawyerReviews);
router.put('/:id/response', protect, restrictTo('lawyer'), reviewController.respondToReview);

module.exports = router;
