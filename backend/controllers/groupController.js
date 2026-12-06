const Group = require('../models/Group');
const Expense = require('../models/Expense');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;

    const existing = await Group.findOne({
      owner: req.userId,
      name: { $regex: `^${name}$`, $options: 'i' }
    });
    if (existing) {
      return res.status(400).json({ message: 'You already have a group with this name' });
    }

    const group = new Group({ name, description, owner: req.userId, members: [req.userId] });
    await group.save();

    await Notification.create({
      user: req.userId,
      type: 'group_created',
      groupName: group.name,
      status: 'info'
    });

    res.status(201).json({ message: 'Group created successfully', group });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.joinGroup = async (req, res) => {
  try {
    const { inviteToken } = req.params;
    const group = await Group.findOne({ inviteToken });
    if (!group) return res.status(404).json({ message: 'Invalid invite link or code' });

    if (group.members.includes(req.userId)) {
      return res.status(400).json({ message: 'You are already a member of this group' });
    }

    group.members.push(req.userId);
    await group.save();

    await Notification.create({
      user: req.userId,
      type: 'group_joined',
      groupName: group.name,
      status: 'info'
    });

    res.status(200).json({ message: `Joined "${group.name}" successfully` });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.userId }).populate('members', 'name phoneNumber');

    const groupsWithTotals = await Promise.all(
      groups.map(async (group) => {
        const expenses = await Expense.find({ group: group._id, visibility: 'group', type: 'expense' });
        const total = expenses.reduce((sum, e) => sum + e.amount, 0);
        return { ...group.toObject(), totalExpenses: total };
      })
    );

    res.status(200).json(groupsWithTotals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getGroupDetails = async (req, res) => {
  try {
    const group = await Group.findOne({ _id: req.params.id, members: req.userId })
      .populate('members', 'name phoneNumber');
    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.status(200).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findOne({ _id: req.params.id });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the group owner can delete this group' });
    }

    const pendingInvites = await Notification.find({ group: group._id, type: 'group_invite' });
    const notifyUserIds = new Set();
    group.members.forEach((m) => {
      if (m.toString() !== req.userId) notifyUserIds.add(m.toString());
    });
    pendingInvites.forEach((inv) => {
      if (inv.user.toString() !== req.userId) notifyUserIds.add(inv.user.toString());
    });

    await Notification.deleteMany({ group: group._id });

    const groupName = group.name;
    const deleteNotifications = Array.from(notifyUserIds).map((userId) => ({
      user: userId,
      type: 'group_deleted',
      groupName,
      status: 'info'
    }));
    if (deleteNotifications.length > 0) {
      await Notification.insertMany(deleteNotifications);
    }

    await Expense.updateMany({ group: group._id }, { $set: { group: null, visibility: 'private' } });
    await Group.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.addMemberByPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (!group.members.includes(req.userId)) {
      return res.status(403).json({ message: 'You are not a member of this group' });
    }

    const user = await User.findOne({ phoneNumber });
    if (!user) return res.status(404).json({ message: 'No account found with this phone number' });

    if (group.members.includes(user._id)) {
      return res.status(400).json({ message: 'This person is already a member' });
    }

    const existingInvite = await Notification.findOne({ user: user._id, group: group._id, status: 'pending' });
    if (existingInvite) {
      return res.status(400).json({ message: 'An invite is already pending for this person' });
    }

    await Notification.create({
      user: user._id,
      type: 'group_invite',
      group: group._id,
      invitedBy: req.userId,
      status: 'pending'
    });

    res.status(200).json({ message: 'Invite sent. They need to accept it from their Notifications page.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the group owner can remove members' });
    }

    if (req.params.memberId === group.owner.toString()) {
      return res.status(400).json({ message: 'The owner cannot be removed from the group' });
    }

    group.members = group.members.filter((m) => m.toString() !== req.params.memberId);
    await group.save();

    await Notification.create({
      user: req.params.memberId,
      type: 'member_removed',
      groupName: group.name,
      status: 'info'
    });

    res.status(200).json({ message: 'Member removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.owner.toString() === req.userId) {
      return res.status(400).json({ message: 'As the owner, you cannot leave. Delete the group instead if you want to remove it.' });
    }

    group.members = group.members.filter((m) => m.toString() !== req.userId);
    await group.save();
    res.status(200).json({ message: 'You have left the group' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};