const mongoose = require('mongoose');

const policyCategorySchema = new mongoose.Schema({
  category_name: {
    type: String,
    required: true,
    unique: true, // Prevents duplicate LOB categories (e.g., Health, Auto, Life)
    trim: true
  }
}, {
  timestamps: true
});

const PolicyCategory = mongoose.model('PolicyCategory', policyCategorySchema, 'policy_categories');

module.exports = PolicyCategory;
