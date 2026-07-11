import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'message']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { error: insertErr } = await db.from('contact_messages').insert({
      name: req.body.name,
      email: req.body.email,
      message: req.body.message,
      user_id: req.user?.id || null,
    });
    if (insertErr) throw insertErr;

    return jsonResponse(res, { success: true, message: 'Your message has been received. Our concierge will respond shortly.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to send message. Please try again.' }, 500);
  }
});

export default router;
