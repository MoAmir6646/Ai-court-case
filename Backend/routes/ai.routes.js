const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const { protect } = require('../middleware/authmiddleware');

router.post('/analyze-case', protect, aiController.analyzeCaseAI);
router.post('/research-assist', protect, aiController.researchAssistAI);
router.post('/match-lawyers', protect, aiController.matchLawyersAI);

module.exports = router;
