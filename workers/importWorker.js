const { workerData, parentPort } = require('worker_threads');
const mongoose = require('mongoose');
const xlsx = require('xlsx');
const fs = require('fs');

// Import your models
const Agent = require('../models/Agent');
const User = require('../models/User');
const UserAccount = require('../models/UserAccount');
const PolicyCategory = require('../models/PolicyCategory');
const PolicyCarrier = require('../models/PolicyCarrier');
const Policy = require('../models/Policy');

async function processExcel() {
  const { filePath, mongoUri } = workerData;

  try {
    // 1. Connect to MongoDB inside the worker thread
    await mongoose.connect(mongoUri);

    // 2. Read and parse the Excel file (cellDates: true converts Excel serial dates)
    const workbook = xlsx.readFile(filePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    // 3. Insert/update records across all collections
    for (const row of rows) {
      if (row.agent) {
        await Agent.findOneAndUpdate(
          { name: String(row.agent).trim() },
          { name: String(row.agent).trim() },
          { upsert: true, new: true }
        );
      }

      const user = await User.findOneAndUpdate(
        { email: String(row.email).toLowerCase().trim() },
        {
          firstName: row.firstname,
          dob: new Date(row.dob),
          address: row.address,
          phoneNumber: String(row.phone),
          state: row.state,
          zipCode: String(row.zip),
          email: String(row.email).toLowerCase().trim(),
          gender: row.gender || 'Other',
          userType: row.userType
        },
        { upsert: true, new: true }
      );

      if (row.account_name) {
        await UserAccount.findOneAndUpdate(
          { account_name: String(row.account_name).trim(), userId: user._id },
          { account_name: String(row.account_name).trim(), userId: user._id },
          { upsert: true, new: true }
        );
      }

      const category = await PolicyCategory.findOneAndUpdate(
        { category_name: String(row.category_name).trim() },
        { category_name: String(row.category_name).trim() },
        { upsert: true, new: true }
      );

      const carrier = await PolicyCarrier.findOneAndUpdate(
        { company_name: String(row.company_name).trim() },
        { company_name: String(row.company_name).trim() },
        { upsert: true, new: true }
      );

      await Policy.findOneAndUpdate(
        { policyNumber: String(row.policy_number).trim() },
        {
          policyNumber: String(row.policy_number).trim(),
          policyStartDate: new Date(row.policy_start_date),
          policyEndDate: new Date(row.policy_end_date),
          policyCategoryId: category._id,
          companyId: carrier._id,
          userId: user._id
        },
        { upsert: true, new: true }
      );
    }

    // 4. Clean up temp file and close worker DB connection
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await mongoose.disconnect();

    // 5. Send result back to the main thread
    parentPort.postMessage({
      status: 'success',
      recordsProcessed: rows.length
    });
  } catch (error) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await mongoose.disconnect();

    // Forward error to the main thread
    parentPort.postMessage({
      status: 'error',
      message: error.message
    });
  }
}

processExcel();
