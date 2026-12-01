const express = require('express');
require('../models/PolicyCategory');
require('../models/PolicyCarrier');
const User = require('../models/User');
const Policy = require('../models/Policy');

const router = express.Router();

router.post('/search', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: 'Please provide a username' });
    }

    // 1. Find users matching the firstName (case-insensitive partial match)
    const users = await User.find({
      firstName: { $regex: username.trim(), $options: 'i' }
    }).select('_id');

    if (users.length === 0) {
      return res.status(404).json({ message: 'No users found matching that username.' });
    }

    const userIds = users.map((user) => user._id);

    // 2. Find all policies belonging to those user IDs and populate references
    const policies = await Policy.find({ userId: { $in: userIds } })
      .populate('userId', 'firstName email phoneNumber state zipCode')
      .populate('policyCategoryId', 'category_name')
      .populate('companyId', 'company_name');

    res.status(200).json({
      count: policies.length,
      policies
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
