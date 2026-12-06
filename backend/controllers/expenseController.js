const Expense = require('../models/Expense');
const { displayCategory } = require('../utils/category');

exports.addExpense = async (req, res) => {
  try {
    const { amount, type, category, date, note, group, visibility, items } = req.body;

    let finalAmount = amount;
    let finalCategory = category ? displayCategory(category) : category;
    let finalItems = [];

    if (items && items.length > 0) {
      finalItems = items.map((item) => ({ ...item, category: displayCategory(item.category) }));
      finalAmount = finalItems.reduce((sum, item) => sum + Number(item.price), 0);
      finalCategory = 'Mixed';
    }

    const newExpense = new Expense({
      user: req.userId,
      amount: finalAmount,
      type,
      category: finalCategory,
      date,
      note,
      items: finalItems,
      group: group || null,
      visibility: visibility || 'private'
    });
    await newExpense.save();
    res.status(201).json({ message: 'Expense added successfully', expense: newExpense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.userId }).sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    const { amount, type, category, date, note, group, visibility, items } = req.body;

    let finalAmount = amount;
    let finalCategory = category ? displayCategory(category) : category;
    let finalItems = [];

    if (items && items.length > 0) {
      finalItems = items.map((item) => ({ ...item, category: displayCategory(item.category) }));
      finalAmount = finalItems.reduce((sum, item) => sum + Number(item.price), 0);
      finalCategory = 'Mixed';
    }

    Object.assign(expense, {
      amount: finalAmount,
      type,
      category: finalCategory,
      date,
      note,
      items: finalItems,
      group: group || null,
      visibility: visibility || 'private'
    });

    await expense.save();
    res.status(200).json({ message: 'Expense updated successfully', expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.status(200).json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};