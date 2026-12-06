const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const Notification = require('../models/Notification');
const { normalizeCategory, displayCategory } = require('../utils/category');

exports.setBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;
    const normalizedCategory = displayCategory(category);

    let budget = await Budget.findOne({ user: req.userId, category: normalizedCategory, month });
    if (budget) {
      budget.limit = limit;
      await budget.save();
    } else {
      budget = new Budget({ user: req.userId, category: normalizedCategory, limit, month });
      await budget.save();
    }
    res.status(200).json({ message: 'Budget saved successfully', budget });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getBudgets = async (req, res) => {
  try {
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const budgets = await Budget.find({ user: req.userId, month: currentMonth });

    const start = new Date(`${currentMonth}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const expenses = await Expense.find({ user: req.userId, type: 'expense', date: { $gte: start, $lt: end } });

    const result = [];

    for (const b of budgets) {
      const budgetCategoryNorm = normalizeCategory(b.category);
      let spent = 0;

      expenses.forEach((exp) => {
        if (exp.items && exp.items.length > 0) {
          exp.items.forEach((item) => {
            if (normalizeCategory(item.category) === budgetCategoryNorm) spent += item.price;
          });
        } else if (normalizeCategory(exp.category) === budgetCategoryNorm) {
          spent += exp.amount;
        }
      });

      let status = 'ok';
      if (spent >= b.limit) status = 'exceeded';
      else if (spent >= b.limit * 0.8) status = 'near limit';

      if (status === 'exceeded' || status === 'near limit') {
        const alertType = status === 'exceeded' ? 'budget_exceeded' : 'budget_near';
        const existingAlert = await Notification.findOne({
          user: req.userId,
          type: alertType,
          category: b.category,
          month: currentMonth
        });
        if (!existingAlert) {
          await Notification.create({
            user: req.userId,
            type: alertType,
            category: b.category,
            month: currentMonth,
            percent: Math.round((spent / b.limit) * 100),
            status: 'info'
          });
        }
      }

      result.push({ _id: b._id, category: b.category, limit: b.limit, spent, status });
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.status(200).json({ message: 'Budget deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};