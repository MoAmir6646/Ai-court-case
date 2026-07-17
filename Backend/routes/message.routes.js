const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { protect } = require('../middleware/authmiddleware');

router.post('/', protect, messageController.sendMessage);
router.get('/consultation/:consultationId', protect, messageController.getMessages);
router.put('/:id/read', protect, messageController.markAsRead);

module.exports = router;
