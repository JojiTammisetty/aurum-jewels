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
    return jsonResponse(res, { success: true, items: rows || [] });
  } catch (err) {
    console.error('Get wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to load wishlist.' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { data: existing, error: selErr } = await db
      .from('wishlist_items')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('product_id', req.body.product_id)
      .maybeSingle();
    if (selErr) throw selErr;

    if (existing) {
      return jsonResponse(res, { success: false, message: 'Already in wishlist' }, 409);
    }

    const { error: insErr } = await db.from('wishlist_items').insert({ user_id: req.user.id, product_id: req.body.product_id });
    if (insErr) throw insErr;
    return jsonResponse(res, { success: true, message: 'Added to wishlist' });
  } catch (err) {
    console.error('Add to wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to add to wishlist.' }, 500);
  }
});

router.delete('/:productId', async (req, res) => {
  try {
    const { error: delErr } = await db.from('wishlist_items').delete().eq('user_id', req.user.id).eq('product_id', req.params.productId);
    if (delErr) throw delErr;
    return jsonResponse(res, { success: true, message: 'Removed from wishlist' });
  } catch (err) {
    console.error('Remove from wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to remove from wishlist.' }, 500);
  }
});

export default router;
