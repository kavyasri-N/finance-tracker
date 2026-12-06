const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createGroup, joinGroup, getMyGroups, getGroupDetails, deleteGroup, addMemberByPhone, removeMember, leaveGroup } = require('../controllers/groupController');
const { getGroupExpenses, getGroupDashboard } = require('../controllers/groupExpenseController');

router.use(authMiddleware);

router.post('/', createGroup);
router.post('/join/:inviteToken', joinGroup);
router.post('/:id/add-member', addMemberByPhone);
router.delete('/:id/members/:memberId', removeMember);
router.post('/:id/leave', leaveGroup);
router.get('/', getMyGroups);
router.get('/:id', getGroupDetails);
router.delete('/:id', deleteGroup);
router.get('/:groupId/expenses', getGroupExpenses);
router.get('/:groupId/dashboard', getGroupDashboard);

module.exports = router;