import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const { data: existing } = await db.from('newsletter_subscribers').select('id').eq('email', email).maybeSingle();
    if (existing) {
      return jsonResponse(res, { success: true, message: 'You are already subscribed.' });
    }

    const { error } = await db.from('newsletter_subscribers').insert({ email });
    if (error) throw error;

    return jsonResponse(res, { success: true, message: 'Subscribed successfully!' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Subscription failed. Please try again.' }, 500);
  }
});

export default router;
