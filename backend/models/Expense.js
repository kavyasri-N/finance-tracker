const mongoose = require('mongoose');

const expenseItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true }
}, { _id: false });

const expenseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  date: { type: Date, required: true },
  note: { type: String },
  items: [expenseItemSchema],
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', default: null },
  visibility: { type: String, enum: ['private', 'group'], default: 'private' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);