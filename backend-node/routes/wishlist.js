import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT w.*, p.name, p.price, p.image, p.purity, p.category FROM wishlist_items w JOIN products p ON w.product_id = p.id WHERE w.user_id = ?',
      [req.user.id]
    );
    return jsonResponse(res, { success: true, items: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const [existing] = await pool.query('SELECT * FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, req.body.product_id]);
    if (existing.length > 0) {
      return jsonResponse(res, { success: false, message: 'Already in wishlist' }, 409);
    }

    await pool.query('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)', [req.user.id, req.body.product_id]);
    return jsonResponse(res, { success: true, message: 'Added to wishlist' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/:productId', async (req, res) => {
  try {
    await pool.query('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, req.params.productId]);
    return jsonResponse(res, { success: true, message: 'Removed from wishlist' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
