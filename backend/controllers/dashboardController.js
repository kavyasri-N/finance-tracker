const Expense = require('../models/Expense');
const { normalizeCategory, displayCategory } = require('../utils/category');

exports.getDashboard = async (req, res) => {
  try {
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const start = new Date(`${currentMonth}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const prevStart = new Date(start);
    prevStart.setMonth(prevStart.getMonth() - 1);
    const prevEnd = new Date(start);

    const expenses = await Expense.find({ user: req.userId, date: { $gte: start, $lt: end } }).sort({ date: -1 });
    const prevExpenses = await Expense.find({ user: req.userId, date: { $gte: prevStart, $lt: prevEnd } });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryBreakdown = {};

    expenses.forEach((exp) => {
      if (exp.type === 'income') {
        totalIncome += exp.amount;
      } else {
        totalExpense += exp.amount;
        if (exp.items && exp.items.length > 0) {
          exp.items.forEach((item) => {
            const key = displayCategory(item.category);
            categoryBreakdown[key] = (categoryBreakdown[key] || 0) + item.price;
          });
        } else {
          const key = displayCategory(exp.category);
          categoryBreakdown[key] = (categoryBreakdown[key] || 0) + exp.amount;
        }
      }
    });

    let prevIncome = 0;
    let prevExpense = 0;
    prevExpenses.forEach((exp) => {
      if (exp.type === 'income') prevIncome += exp.amount;
      else prevExpense += exp.amount;
    });

    const recentTransactions = expenses.slice(0, 5).map((exp) => ({
      _id: exp._id,
      amount: exp.amount,
      type: exp.type,
      label: exp.note || exp.category,
      date: exp.date
    }));

    res.status(200).json({
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      categoryBreakdown,
      previousMonth: { totalIncome: prevIncome, totalExpense: prevExpense },
      recentTransactions
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCategoryItems = async (req, res) => {
  try {
    const { category } = req.params;
    const { month } = req.query;
    const currentMonth = month || new Date().toISOString().slice(0, 7);
    const start = new Date(`${currentMonth}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const expenses = await Expense.find({ user: req.userId, type: 'expense', date: { $gte: start, $lt: end } });
    const requested = normalizeCategory(category);

    const results = [];
    expenses.forEach((exp) => {
      if (exp.items && exp.items.length > 0) {
        exp.items.forEach((item) => {
          if (normalizeCategory(item.category) === requested) {
            results.push({ name: item.name, price: item.price, date: exp.date, source: exp.note || '' });
          }
        });
      } else if (normalizeCategory(exp.category) === requested) {
        results.push({ name: exp.note || exp.category, price: exp.amount, date: exp.date, source: '' });
      }
    });

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getExpenseTrend = async (req, res) => {
  try {
    const { range } = req.query;
    const now = new Date();
    let start = new Date(now);

    if (range === 'weekly') {
      start.setDate(start.getDate() - 7 * 11);
    } else if (range === 'monthly') {
      start.setMonth(start.getMonth() - 11);
      start.setDate(1);
    } else {
      start.setDate(start.getDate() - 29);
    }

    const expenses = await Expense.find({
      user: req.userId,
      date: { $gte: start, $lte: now }
    });

    const totals = {};

    if (range === 'weekly') {
      let cursor = new Date(start);
      cursor.setDate(cursor.getDate() - cursor.getDay());
      while (cursor <= now) {
        const key = cursor.toISOString().slice(0, 10);
        totals[key] = { income: 0, expense: 0 };
        cursor.setDate(cursor.getDate() + 7);
      }
    } else if (range === 'monthly') {
      let cursor = new Date(start);
      while (cursor <= now) {
        const key = cursor.toISOString().slice(0, 7);
        totals[key] = { income: 0, expense: 0 };
        cursor.setMonth(cursor.getMonth() + 1);
      }
    } else {
      let cursor = new Date(start);
      while (cursor <= now) {
        const key = cursor.toISOString().slice(0, 10);
        totals[key] = { income: 0, expense: 0 };
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    expenses.forEach((exp) => {
      const d = new Date(exp.date);
      let key;

      if (range === 'weekly') {
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else if (range === 'monthly') {
        key = d.toISOString().slice(0, 7);
      } else {
        key = d.toISOString().slice(0, 10);
      }

      if (!totals[key]) totals[key] = { income: 0, expense: 0 };
      if (exp.type === 'income') {
        totals[key].income += exp.amount;
      } else {
        totals[key].expense += exp.amount;
      }
    });

    const result = Object.entries(totals)
      .map(([label, vals]) => ({ label, income: vals.income, expense: vals.expense }))
      .sort((a, b) => (a.label > b.label ? 1 : -1));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};