import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const query = new Parse.Query('Collections');
    query.descending('createdAt');
    const rows = await query.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, collections: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load collections.' }, 500);
  }
});

router.get('/signature', async (req, res) => {
  try {
    const query = new Parse.Query('Signature_Collections');
    query.descending('created_at');
    const rows = await query.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, collections: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load signature collections.' }, 500);
  }
});

router.get('/explore', async (req, res) => {
  try {
    const query = new Parse.Query('Explore_Cards');
    query.ascending('display_order');
    const rows = await query.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, cards: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load explore cards.' }, 500);
  }
});

function formatObj(obj) {
  if (!obj) return null;
  return { id: obj.id, ...obj.attributes };
}

export default router;
