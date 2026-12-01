const express = require('express');
const mongoose = require('mongoose');
const Message = require('./models/Message');
const monitorCpuUsage = require('./utils/cpuMonitor');
const agenda = require('./utils/agenda');
const uploadRoute = require('./routes/upload');
const jobRoute = require('./routes/jobs');
const policyRoute = require('./routes/policy');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/insured_mine';

app.use(express.json());

app.use('/api/policy', policyRoute);
app.use('/api/jobs', jobRoute);
app.use('/api', uploadRoute);

app.get('/', (req, res, next) => {
	res.send('Hello, world!');
});

async function startServer() {
	try {
		await mongoose.connect(MONGO_URI);
		console.log('Connected to MongoDB');

	    await agenda.start();
	    console.log('Agenda worker started');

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