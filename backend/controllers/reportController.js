const Expense = require('../models/Expense');
const { displayCategory } = require('../utils/category');

exports.getReport = async (req, res) => {
  try {
    const { startMonth, endMonth } = req.query; // format 'YYYY-MM'

    const [startYear, startMon] = startMonth.split('-').map(Number);
    const [endYear, endMon] = endMonth.split('-').map(Number);

    const rangeStart = new Date(startYear, startMon - 1, 1);
    const rangeEnd = new Date(endYear, endMon, 0, 23, 59, 59);

    const expenses = await Expense.find({
      user: req.userId,
      date: { $gte: rangeStart, $lte: rangeEnd }
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals = {};
    const monthlyTotals = {};

    // Pre-fill every month in the range with zeros so the chart has no gaps
    let cursorYear = startYear;
    let cursorMon = startMon;
    while (cursorYear < endYear || (cursorYear === endYear && cursorMon <= endMon)) {
      const key = `${cursorYear}-${String(cursorMon).padStart(2, '0')}`;
      monthlyTotals[key] = { income: 0, expense: 0 };
      cursorMon++;
      if (cursorMon > 12) {
        cursorMon = 1;
        cursorYear++;
      }
    }

    expenses.forEach((exp) => {
      const monthKey = `${exp.date.getFullYear()}-${String(exp.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyTotals[monthKey]) monthlyTotals[monthKey] = { income: 0, expense: 0 };

      if (exp.type === 'income') {
        totalIncome += exp.amount;
        monthlyTotals[monthKey].income += exp.amount;
      } else {
        totalExpense += exp.amount;
        monthlyTotals[monthKey].expense += exp.amount;

        if (exp.items && exp.items.length > 0) {
          exp.items.forEach((item) => {
            const cat = displayCategory(item.category || exp.category || 'Other');
            categoryTotals[cat] = (categoryTotals[cat] || 0) + item.price;
          });
        } else {
          const cat = displayCategory(exp.category || 'Other');
          categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amount;
        }
      }
    });

    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    const monthlyTrend = Object.entries(monthlyTotals)
      .map(([month, vals]) => ({ month, ...vals }))
      .sort((a, b) => (a.month > b.month ? 1 : -1));

    res.status(200).json({
      totalIncome,
      totalExpense,
      netSavings: totalIncome - totalExpense,
      categoryBreakdown,
      monthlyTrend
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};