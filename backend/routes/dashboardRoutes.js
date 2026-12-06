const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getDashboard, getCategoryItems, getExpenseTrend } = require('../controllers/dashboardController');

router.use(authMiddleware);

router.get('/', getDashboard);
router.get('/trend', getExpenseTrend);
router.get('/category/:category', getCategoryItems);

module.exports = router;