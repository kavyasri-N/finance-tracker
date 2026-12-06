const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getNotifications, acceptInvite, declineInvite } = require('../controllers/notificationController');

router.use(authMiddleware);

router.get('/', getNotifications);
router.post('/:id/accept', acceptInvite);
router.post('/:id/decline', declineInvite);

module.exports = router;