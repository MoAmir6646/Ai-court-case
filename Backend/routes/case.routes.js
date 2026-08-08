
const express = require('express');
const router = express.Router();
const caseController = require('../controllers/case.controller');
const { protect, restrictTo } = require('../middleware/authmiddleware');
const upload = require('../middleware/upload.middleware');

// ==========================================
// 🔒 PROTECTED ROUTES (Authentication needed)
// ==========================================

router.get('/my-cases', protect, caseController.getMyCases);
router.post('/:id/documents/:docId/summarize', protect, caseController.summarizeDocumentAI);
router.post('/:id/documents', protect, upload.array('documents', 5), caseController.uploadDocuments);
router.post('/:id/analyze', protect, caseController.analyzeCaseAI);
router.get('/:id/lawyer-matches', protect, caseController.getLawyerMatches);
router.post('/:id/select-lawyer', protect, restrictTo('user'), caseController.selectLawyer);
router.post('/:id/lawyer-response', protect, restrictTo('lawyer'), caseController.lawyerResponse);
router.post('/:id/translate', protect, caseController.translateCase);
router.post('/:id/request-call', protect, caseController.requestCall);   // 👈 naya route
router.put('/:id', protect, caseController.updateCase);
router.delete('/:id', protect, caseController.deleteCase);

// 🔥 GENERIC routes (LAST mein)
router.post('/', protect, restrictTo('user'), caseController.createCase);
router.get('/:id', protect, caseController.getCaseById);

module.exports = router;