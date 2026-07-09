import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM gold_rates ORDER BY id ASC');
    return jsonResponse(res, { success: true, rates: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
