const Message = require('../models/Message');
const { Agenda } = require('agenda');
const { MongoBackend } = require('@agendajs/mongo-backend');
const MONGO_URI = 'mongodb://127.0.0.1:27017/insured_mine';

const agenda = new Agenda({
  backend: new MongoBackend({ address: MONGO_URI }),
});

agenda.define('insert scheduled message', async (job) => {
  const { message, scheduledFor } = job.attrs.data;

  await Message.create({
    message,
    scheduledFor,
  });

  console.log(`[EXECUTED] Inserted message into DB: "${message}"`);
});

module.exports = agenda;