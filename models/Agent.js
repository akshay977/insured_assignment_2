const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true // Optional: removes extra spaces around the name
  }
});

// Passing 'agents' as the 3rd argument guarantees it maps to your exact collection
const Agent = mongoose.model('Agent', agentSchema, 'agents');

module.exports = Agent;
