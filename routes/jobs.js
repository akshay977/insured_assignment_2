const agenda = require('../utils/agenda');
const express = require('express');
const router = express.Router();

router.post('/schedule-message', async (req, res) => {
  try {
    const { message, day, time } = req.body;

    // 1. Validate required fields
    if (!message || !day || !time) {
      return res.status(400).json({
        error: 'Please provide "message", "day" (DD-MM-YYYY), and "time" (HH:mm) in the request body.',
      });
    }

    // 2. Validate DD-MM-YYYY format and rearrange to YYYY-MM-DD
    const dateParts = day.split('-');
    if (dateParts.length !== 3 || dateParts[0].length !== 2 || dateParts[1].length !== 2 || dateParts[2].length !== 4) {
      return res.status(400).json({
        error: 'Invalid day format. Please use "DD-MM-YYYY" (e.g., "01-12-2026").',
      });
    }

    const [dd, mm, yyyy] = dateParts;
    const isoDateString = `${yyyy}-${mm}-${dd}T${time}:00`;
    const scheduledDate = new Date(isoDateString);

    // 3. Check if the resulting date/time is valid (catches invalid dates like 32-01-2026)
    if (isNaN(scheduledDate.getTime()) || scheduledDate.getDate() !== Number(dd)) {
      return res.status(400).json({
        error: 'Invalid calendar date or time. Ensure day is "DD-MM-YYYY" and time is "HH:mm" (24-hour).',
      });
    }

    // 4. Prevent scheduling in the past
    if (scheduledDate <= new Date()) {
      return res.status(400).json({
        error: 'Scheduled day and time must be in the future.',
      });
    }

    // 5. Schedule the one-time job in Agenda
    await agenda.schedule(scheduledDate, 'insert scheduled message', {
      message,
      scheduledFor: scheduledDate,
    });

    return res.status(201).json({
      success: true,
      info: 'Message scheduled successfully',
      scheduledFor: scheduledDate,
    });
  } catch (error) {
    console.error('Scheduling error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;