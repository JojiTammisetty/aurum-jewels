import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('collections')
      .select('*')
      .or('is_active.eq.1,is_active.is.null')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load collections.' }, 500);
  }
});

router.get('/signature', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('signature_collections')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load signature collections.' }, 500);
  }
});

router.get('/explore', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('explore_cards')
      .select('*')
      .eq('is_active', 1)
      .order('display_order', { ascending: true });
    if (error) throw error;
    return jsonResponse(res, { success: true, cards: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load explore cards.' }, 500);
  }
});

export default router;
