const mongoose = require('mongoose');
const crypto = require('crypto');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  inviteToken: {
    type: String,
    unique: true,
    default: () => crypto.randomBytes(8).toString('hex')
  }
}, { timestamps: true });

module.exports = mongoose.model('Group', groupSchema);