const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, default: 'group_invite' }, // 'group_invite' | 'budget_near' | 'budget_exceeded' | 'group_deleted'
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  groupName: { type: String },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: { type: String },
  month: { type: String },
  percent: { type: Number },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'info'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);