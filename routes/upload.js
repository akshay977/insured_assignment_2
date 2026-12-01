const express = require('express');
const multer = require('multer');
const path = require('path');
const { Worker } = require('worker_threads');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

const MONGO_URI = 'mongodb://127.0.0.1:27017/insured_mine';

router.post('/upload-excel', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload an Excel or CSV file.' });
  }

  const workerPath = path.resolve(__dirname, '../workers/importWorker.js');

  // Spawn a new Worker Thread
  const worker = new Worker(workerPath, {
    workerData: {
      filePath: req.file.path,
      mongoUri: MONGO_URI
    }
  });

  // Listen for messages from the worker
  worker.on('message', (result) => {
    if (result.status === 'success') {
      return res.status(200).json({
        message: 'Excel data imported successfully via Worker Thread',
        recordsProcessed: result.recordsProcessed
      });
    } else {
      return res.status(500).json({ error: result.message });
    }
  });

  // Handle uncaught worker crashes
  worker.on('error', (err) => {
    return res.status(500).json({ error: `Worker error: ${err.message}` });
  });
});

module.exports = router;
