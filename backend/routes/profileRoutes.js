const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getProfile, updateName, changePassword } = require('../controllers/profileController');

router.use(authMiddleware);

router.get('/', getProfile);
router.put('/name', updateName);
router.put('/password', changePassword);

module.exports = router;