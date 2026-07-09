import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'phone', 'type', 'date', 'time']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const [result] = await pool.query(
      'INSERT INTO appointments (name, email, phone, type, date, time, notes, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.body.name, req.body.email, req.body.phone, req.body.type, req.body.date, req.body.time, req.body.notes || null, req.user.id]
    );

    try {
      await sendEmail({
        to: req.body.email,
        subject: 'Consultation Booking Confirmed – Aurum Jewels',
        template: 'consultation-confirmation',
        data: { name: req.body.name, date: req.body.date, time: req.body.time, type: req.body.type },
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'Consultation booked successfully. We will contact you shortly.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
