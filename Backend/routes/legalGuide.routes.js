const express = require('express');
const router = express.Router();
const legalGuideController = require('../controllers/legalGuide.controller');

// Public routes — no protect middleware
router.get('/categories', legalGuideController.getCategories);
router.get('/:category', legalGuideController.getGuideByCategory);

module.exports = router;