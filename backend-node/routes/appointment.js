import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { optionalAuth } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'phone', 'type', 'date', 'time']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const Appointment = Parse.Object.extend('Appointments');
    const appt = new Appointment();
    appt.set('name', req.body.name);
    appt.set('email', req.body.email);
    appt.set('phone', req.body.phone);
    appt.set('type', req.body.type);
    appt.set('date', req.body.date);
    appt.set('time', req.body.time);
    appt.set('notes', req.body.notes || '');
    await appt.save(null, { useMasterKey: true });

    sendEmail({
      to: req.body.email,
      subject: 'Consultation Booking Confirmed – Aurum Jewels',
      template: 'consultation-confirmation',
      data: { name: req.body.name, date: req.body.date, time: req.body.time, type: req.body.type },
    }).catch(emailErr => console.error('Email send failed:', emailErr.message));

    return jsonResponse(res, { success: true, message: 'Consultation booked successfully.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to book consultation.' }, 500);
  }
});

export default router;
