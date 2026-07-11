import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const query = new Parse.Query('Wishlist_Items');
    query.equalTo('user_id', req.user.id);
    const rows = await query.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, items: rows.map(r => ({ id: r.id, product_id: r.get('product_id'), ...r.attributes })) });
  } catch (err) {
    console.error('Get wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to load wishlist.' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const q = new Parse.Query('Wishlist_Items');
    q.equalTo('user_id', req.user.id);
    q.equalTo('product_id', req.body.product_id);
    const existing = await q.first({ useMasterKey: true });

    if (existing) {
      return jsonResponse(res, { success: false, message: 'Already in wishlist' }, 409);
    }

    const WishlistItem = Parse.Object.extend('Wishlist_Items');
    const item = new WishlistItem();
    item.set('user_id', req.user.id);
    item.set('product_id', req.body.product_id);
    await item.save(null, { useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Added to wishlist' });
  } catch (err) {
    console.error('Add to wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to add to wishlist.' }, 500);
  }
});

router.delete('/:productId', async (req, res) => {
  try {
    const q = new Parse.Query('Wishlist_Items');
    q.equalTo('user_id', req.user.id);
    q.equalTo('product_id', req.params.productId);
    const item = await q.first({ useMasterKey: true });
    if (item) await item.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Removed from wishlist' });
  } catch (err) {
    console.error('Remove from wishlist error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to remove from wishlist.' }, 500);
  }
});

export default router;
