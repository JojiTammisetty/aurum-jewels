import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('cart_items')
      .select('*, products(name, price, image, purity)')
      .eq('user_id', req.user.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, items: rows || [] });
  } catch (err) {
    console.error('Get cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to load cart.' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { data: existing, error: selErr } = await db
      .from('cart_items')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('product_id', req.body.product_id)
      .maybeSingle();
    if (selErr) throw selErr;

    if (existing) {
      const { error: updErr } = await db.from('cart_items').update({ quantity: existing.quantity + (req.body.quantity || 1) }).eq('id', existing.id);
      if (updErr) throw updErr;
    } else {
      const { error: insErr } = await db.from('cart_items').insert({ user_id: req.user.id, product_id: req.body.product_id, quantity: req.body.quantity || 1 });
      if (insErr) throw insErr;
    }
    return jsonResponse(res, { success: true, message: 'Added to cart' });
  } catch (err) {
    console.error('Add to cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to add to cart.' }, 500);
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) return jsonResponse(res, { success: false, message: 'Invalid quantity' }, 400);
    const { error: updErr } = await db.from('cart_items').update({ quantity }).eq('id', req.params.id).eq('user_id', req.user.id);
    if (updErr) throw updErr;
    return jsonResponse(res, { success: true, message: 'Cart updated' });
  } catch (err) {
    console.error('Update cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to update cart.' }, 500);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { error: delErr } = await db.from('cart_items').delete().eq('id', req.params.id).eq('user_id', req.user.id);
    if (delErr) throw delErr;
    return jsonResponse(res, { success: true, message: 'Removed from cart' });
  } catch (err) {
    console.error('Delete cart item error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to remove from cart.' }, 500);
  }
});

router.delete('/', async (req, res) => {
  try {
    const { error: delErr } = await db.from('cart_items').delete().eq('user_id', req.user.id);
    if (delErr) throw delErr;
    return jsonResponse(res, { success: true, message: 'Cart cleared' });
  } catch (err) {
    console.error('Clear cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to clear cart.' }, 500);
  }
});

export default router;
