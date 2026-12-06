const Expense = require('../models/Expense');
const Group = require('../models/Group');

// Get all group-visible expenses for a specific group
exports.getGroupExpenses = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findOne({ _id: groupId, members: req.userId });
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const expenses = await Expense.find({
      group: groupId,
      visibility: 'group'
    }).populate('user', 'name phoneNumber').sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get combined group dashboard: total + per-member breakdown
exports.getGroupDashboard = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findOne({ _id: groupId, members: req.userId });
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const expenses = await Expense.find({
      group: groupId,
      visibility: 'group',
      type: 'expense'
    }).populate('user', 'name');

    let total = 0;
    const perMember = {};

    expenses.forEach((item) => {
      total += item.amount;
      const memberName = item.user.name;
      perMember[memberName] = (perMember[memberName] || 0) + item.amount;
    });

    res.status(200).json({ total, perMember });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};