const mongoose = require('mongoose');

const policyCarrierSchema = new mongoose.Schema({
  company_name: {
    type: String,
    required: true,
    unique: true, // Prevents duplicate carrier entries
    trim: true
  }
}, {
  timestamps: true
});

const PolicyCarrier = mongoose.model('PolicyCarrier', policyCarrierSchema, 'policy_carriers');

module.exports = PolicyCarrier;
