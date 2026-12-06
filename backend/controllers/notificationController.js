const Notification = require('../models/Notification');
const Group = require('../models/Group');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate('group', 'name')
      .populate('invitedBy', 'name');
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.acceptInvite = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.userId });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    if (notification.status !== 'pending') {
      return res.status(400).json({ message: 'This invite has already been responded to' });
    }

    const group = await Group.findById(notification.group);
    if (!group) return res.status(404).json({ message: 'Group no longer exists' });

    if (!group.members.includes(req.userId)) {
      group.members.push(req.userId);
      await group.save();
    }

    notification.status = 'accepted';
    await notification.save();
    res.status(200).json({ message: 'Joined group successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.declineInvite = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.userId });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    if (notification.status !== 'pending') {
      return res.status(400).json({ message: 'This invite has already been responded to' });
    }
    notification.status = 'declined';
    await notification.save();
    res.status(200).json({ message: 'Invite declined' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};