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

// GET /api/policies/aggregate-by-user
router.get('/aggregate-by-user', async (req, res) => {
  try {
    const aggregatedPolicies = await Policy.aggregate([
      // 1. Join PolicyCategory details
      {
        $lookup: {
          from: 'policy_categories', // Exact MongoDB collection name
          localField: 'policyCategoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },

      // 2. Join PolicyCarrier details
      {
        $lookup: {
          from: 'policy_carriers', // Exact MongoDB collection name
          localField: 'companyId',
          foreignField: '_id',
          as: 'carrier'
        }
      },
      { $unwind: { path: '$carrier', preserveNullAndEmptyArrays: true } },

      // 3. Group all policies by userId
      {
        $group: {
          _id: '$userId',
          totalPolicies: { $sum: 1 },
          policies: {
            $push: {
              policyId: '$_id',
              policyNumber: '$policyNumber',
              policyStartDate: '$policyStartDate',
              policyEndDate: '$policyEndDate',
              category: '$category.category_name',
              carrier: '$carrier.company_name'
            }
          }
        }
      },

      // 4. Join User details for each grouped userId
      {
        $lookup: {
          from: 'users', // Exact MongoDB collection name
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },

      // 5. Shape the final clean output
      {
        $project: {
          _id: 0,
          userId: '$_id',
          firstName: '$userDetails.firstName',
          email: '$userDetails.email',
          phoneNumber: '$userDetails.phoneNumber',
          totalPolicies: 1,
          policies: 1
        }
      },

      // 6. Optional: Sort users with the most policies first
      { $sort: { totalPolicies: -1 } }
    ]);

    res.status(200).json({
      totalUsers: aggregatedPolicies.length,
      data: aggregatedPolicies
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
