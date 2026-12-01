const express = require('express');
const mongoose = require('mongoose');
const monitorCpuUsage = require('./utils/cpuMonitor');
const uploadRoute = require('./routes/upload');
const policyRoute = require('./routes/policy');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/insured_mine';

app.use(express.json());

app.use('/api/policy', policyRoute);
app.use('/api', uploadRoute);

app.get('/', (req, res, next) => {
	res.send('Hello, world!');
});

async function startServer() {
	try {
		await mongoose.connect(MONGO_URI);
		console.log('Connected to MongoDB');

		app.listen(PORT, () => {
			console.log(`Server is running at ${PORT}`);
			monitorCpuUsage(70, 2000);
		});
	} catch (err) {
		console.error('Failed to connect to MongoDB. Server not started:', err.message);
		process.exit(1);
	}
}

startServer();