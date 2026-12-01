const mongoose = require('mongoose');

const userAccountSchema = new mongoose.Schema({
  account_name: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

const UserAccount = mongoose.model('UserAccount', userAccountSchema, 'user_accounts');

module.exports = UserAccount;
