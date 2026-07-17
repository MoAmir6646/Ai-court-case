// const express = require('express');
// const router = express.Router();
// const lawyerController = require('../controllers/lawyer.controller');
// const { protect, restrictTo } = require('../middleware/authmiddleware');
// const upload = require('../middleware/upload.middleware');



// router.post('/register', protect, restrictTo('user', 'lawyer'), lawyerController.registerLawyer);
// router.get('/profile', protect, restrictTo('lawyer'), lawyerController.getProfile);
// router.put('/profile', protect, restrictTo('lawyer'), lawyerController.updateProfile);
// router.get('/', lawyerController.getAllLawyers);
// router.get('/:id', lawyerController.getLawyerById);
// router.post('/accept-case/:caseId', protect, restrictTo('lawyer'), lawyerController.acceptCase);
// router.post('/reject-case/:caseId', protect, restrictTo('lawyer'), lawyerController.rejectCase);
// router.get('/my-cases', protect, restrictTo('lawyer'), lawyerController.getMyCases);

// module.exports = router;



const express = require('express');
const router = express.Router();
const lawyerController = require('../controllers/lawyer.controller');
const { protect, restrictTo } = require('../middleware/authmiddleware');
const upload = require('../middleware/upload.middleware');

// ==========================================
// 🔥 PUBLIC ROUTES (SPECIFIC FIRST)
// ==========================================
router.get('/search', lawyerController.searchLawyers);           // 🔥 SPECIFIC - pehle
router.get('/stats/categories', lawyerController.getCategoryStats); // 🔥 SPECIFIC - pehle
router.get('/', lawyerController.getAllLawyers);                 // 🔥 Generic

// ==========================================
// 🔒 PROTECTED ROUTES
// ==========================================
router.post('/register', protect, restrictTo('user', 'lawyer'), lawyerController.registerLawyer);
router.get('/profile', protect, restrictTo('lawyer'), lawyerController.getProfile);
router.put('/profile', protect, restrictTo('lawyer'), lawyerController.updateProfile);
router.post('/accept-case/:caseId', protect, restrictTo('lawyer'), lawyerController.acceptCase);
router.post('/reject-case/:caseId', protect, restrictTo('lawyer'), lawyerController.rejectCase);
router.get('/my-cases', protect, restrictTo('lawyer'), lawyerController.getMyCases);

// ==========================================
// 🔥 GENERIC ROUTE (LAST MEIN)
// ==========================================
router.get('/:id', lawyerController.getLawyerById);  // 🔥 LAST - yeh /search ko nahi rokega

module.exports = router;