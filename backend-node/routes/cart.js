import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const query = new Parse.Query('Cart_Items');
    query.equalTo('user_id', req.user.id);
    const rows = await query.find({ useMasterKey: true });

    const items = rows.map(r => ({
      id: r.id,
      product_id: r.get('product_id'),
      quantity: r.get('quantity'),
      name: r.get('product_name') || '',
      price: r.get('product_price') || 0,
      image: r.get('product_image') || '',
      purity: r.get('product_purity') || '',
    }));

    return jsonResponse(res, { success: true, items });
  } catch (err) {
    console.error('Get cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to load cart.' }, 500);
  }
});

router.post('/', async (req, res) => {
  try {
    const error = validateRequired(req.body, ['product_id']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const query = new Parse.Query('Cart_Items');
    query.equalTo('user_id', req.user.id);
    query.equalTo('product_id', req.body.product_id);
    const existing = await query.first({ useMasterKey: true });

    if (existing) {
      existing.set('quantity', (existing.get('quantity') || 1) + (req.body.quantity || 1));
      await existing.save(null, { useMasterKey: true });
    } else {
      const CartItem = Parse.Object.extend('Cart_Items');
      const item = new CartItem();
      item.set('user_id', req.user.id);
      item.set('product_id', req.body.product_id);
      item.set('quantity', req.body.quantity || 1);

      let productInfo = {};
      try {
        const prodQuery = new Parse.Query('Products');
        const prod = await prodQuery.get(req.body.product_id, { useMasterKey: true });
        if (prod) {
          productInfo = {
            product_name: prod.get('name'),
            product_price: prod.get('price'),
            product_image: prod.get('image'),
            product_purity: prod.get('purity'),
          };
        }
      } catch {}

      Object.entries(productInfo).forEach(([k, v]) => item.set(k, v));
      await item.save(null, { useMasterKey: true });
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
    const obj = await new Parse.Query('Cart_Items').get(req.params.id, { useMasterKey: true });
    if (!obj) return jsonResponse(res, { success: false, message: 'Cart item not found' }, 404);
    obj.set('quantity', quantity);
    await obj.save(null, { useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Cart updated' });
  } catch (err) {
    console.error('Update cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to update cart.' }, 500);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Cart_Items').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Removed from cart' });
  } catch (err) {
    console.error('Delete cart item error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to remove from cart.' }, 500);
  }
});

router.delete('/', async (req, res) => {
  try {
    const query = new Parse.Query('Cart_Items');
    query.equalTo('user_id', req.user.id);
    const items = await query.find({ useMasterKey: true });
    for (const item of items) {
      await item.destroy({ useMasterKey: true });
    }
    return jsonResponse(res, { success: true, message: 'Cart cleared' });
  } catch (err) {
    console.error('Clear cart error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to clear cart.' }, 500);
  }
});

export default router;
