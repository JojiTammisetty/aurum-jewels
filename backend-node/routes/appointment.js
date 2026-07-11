import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { optionalAuth } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'phone', 'type', 'date', 'time']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { error: insertErr } = await db.from('appointments').insert({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      type: req.body.type,
      date: req.body.date,
      time: req.body.time,
      notes: req.body.notes || null,
    });
    if (insertErr) throw insertErr;

    try {
      sendEmail({
        to: req.body.email,
        subject: 'Consultation Booking Confirmed – Aurum Jewels',
        template: 'consultation-confirmation',
        data: { name: req.body.name, date: req.body.date, time: req.body.time, type: req.body.type },
      }).catch(emailErr => console.error('Email send failed:', emailErr.message));
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'Consultation booked successfully. We will contact you shortly.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to book consultation. Please try again.' }, 500);
  }
});

export default router;
