const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/authmiddleware');
const upload = require('../middleware/upload.middleware');

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, userController.updateProfile);
router.put('/avatar', protect, upload.single('avatar'), userController.uploadAvatar);
router.delete('/account', protect, userController.deleteAccount);

module.exports = router;
