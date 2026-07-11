import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const q = new Parse.Query('Newsletter_Subscribers');
    q.equalTo('email', email);
    const existing = await q.first({ useMasterKey: true });
    if (existing) {
      return jsonResponse(res, { success: true, message: 'You are already subscribed.' });
    }

    const Sub = Parse.Object.extend('Newsletter_Subscribers');
    const sub = new Sub();
    sub.set('email', email);
    await sub.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Subscribed successfully!' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Subscription failed.' }, 500);
  }
});

export default router;
