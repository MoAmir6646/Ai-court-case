const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/lawyers', require('./lawyer.routes'));
router.use('/users', require('./user.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/cases', require('./case.routes'));
router.use('/consultations', require('./consultation.routes'));
router.use('/messages', require('./message.routes'));
router.use('/payments', require('./payment.routes'));
router.use('/reviews', require('./review.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/ai', require('./ai.routes'));

module.exports = router;