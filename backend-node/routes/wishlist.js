import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('wishlist_items')
      .select('*, products(name, price, image, purity, category)')
      .eq('user_id', req.user.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, items: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load wishlist.' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { data: existing } = await db
      .from('wishlist_items')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('product_id', req.body.product_id)
      .maybeSingle();

    if (existing) {
      return jsonResponse(res, { success: false, message: 'Already in wishlist' }, 409);
    }

    await db.from('wishlist_items').insert({ user_id: req.user.id, product_id: req.body.product_id });
    return jsonResponse(res, { success: true, message: 'Added to wishlist' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to add to wishlist.' }, 500);
  }
});

router.delete('/:productId', async (req, res) => {
  try {
    await db.from('wishlist_items').delete().eq('user_id', req.user.id).eq('product_id', req.params.productId);
    return jsonResponse(res, { success: true, message: 'Removed from wishlist' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to remove from wishlist.' }, 500);
  }
});

export default router;
