const SavingsGoal = require('../models/SavingsGoal');

exports.createGoal = async (req, res) => {
  try {
    const { title, targetAmount, targetDate } = req.body;
    const goal = new SavingsGoal({ user: req.userId, title, targetAmount, targetDate: targetDate || null });
    await goal.save();
    res.status(201).json({ message: 'Savings goal created', goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getGoals = async (req, res) => {
  try {
    const goals = await SavingsGoal.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.addSavings = async (req, res) => {
  try {
    const { amount } = req.body;
    const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.userId });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    goal.savedAmount += Number(amount);
    await goal.save();
    res.status(200).json({ message: 'Amount added', goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.status(200).json({ message: 'Goal deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};