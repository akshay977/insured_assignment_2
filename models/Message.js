const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
    trim: true
  },
  scheduledFor: { type: Date, required: true },
  insertedAt: { type: Date, default: Date.now },
});

const Message = mongoose.model('Message', messageSchema, 'messages');

module.exports = Message;
