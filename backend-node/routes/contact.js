import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const error = validateRequired(req.body, ['name', 'email', 'message']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const ContactMessage = Parse.Object.extend('Contact_Messages');
    const msg = new ContactMessage();
    msg.set('name', req.body.name);
    msg.set('email', req.body.email);
    msg.set('message', req.body.message);
    msg.set('user_id', req.user?.id || null);
    await msg.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Your message has been received. Our concierge will respond shortly.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to send message.' }, 500);
  }
});

export default router;
