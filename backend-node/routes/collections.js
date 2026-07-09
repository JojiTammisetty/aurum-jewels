import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM collections WHERE is_active = 1 OR is_active IS NULL ORDER BY display_order ASC, id ASC');
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.get('/signature', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM signature_collections ORDER BY id ASC');
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.get('/explore', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM explore_cards WHERE is_active = 1 ORDER BY display_order ASC');
    return jsonResponse(res, { success: true, cards: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
