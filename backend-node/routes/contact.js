import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'message']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    await pool.query(
      'INSERT INTO contact_messages (name, email, message, user_id) VALUES (?, ?, ?, ?)',
      [req.body.name, req.body.email, req.body.message, req.user.id]
    );
    return jsonResponse(res, { success: true, message: 'Your message has been received. Our concierge will respond shortly.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
