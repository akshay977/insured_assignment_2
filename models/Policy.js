const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  policyNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  policyStartDate: {
    type: Date,
    required: true
  },
  policyEndDate: {
    type: Date,
    required: true
  },
  policyCategoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PolicyCategory', // References the PolicyCategory model
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PolicyCarrier', // References the PolicyCarrier model
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User model
    required: true
  }
}, {
  timestamps: true
});

const PolicyInfo = mongoose.model('Policy', policySchema, 'policies');

module.exports = PolicyInfo;
