const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createGoal, getGoals, addSavings, deleteGoal } = require('../controllers/savingsGoalController');

router.use(authMiddleware);

router.post('/', createGoal);
router.get('/', getGoals);
router.post('/:id/add', addSavings);
router.delete('/:id', deleteGoal);

module.exports = router;