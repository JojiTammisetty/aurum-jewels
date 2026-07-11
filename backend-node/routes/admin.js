import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

const count = async (className) => {
  try {
    const q = new Parse.Query(className);
    const results = await q.find({ useMasterKey: true });
    return results.length;
  } catch { return 0; }
};

const formatObj = (obj) => obj ? { id: obj.id, ...obj.attributes } : null;

// Upload image to Back4App Files
router.post('/upload', async (req, res) => {
  try {
    const { file, fileName, contentType } = req.body;
    if (!file || !fileName) {
      return jsonResponse(res, { success: false, message: 'file (base64) and fileName are required' }, 400);
    }

    const buffer = Buffer.from(file, 'base64');
    const parseFile = new Parse.File(fileName, buffer, contentType || 'image/jpeg');
    await parseFile.save({ useMasterKey: true });

    return jsonResponse(res, { success: true, url: parseFile.url(), name: parseFile.name() });
  } catch (err) {
    console.error('Upload error:', err);
    return jsonResponse(res, { success: false, message: 'Upload failed.' }, 500);
  }
});

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, totalAppointments, totalMessages, totalSubscribers] = await Promise.all([
      count('Users'), count('Products'), count('Orders'),
      count('Appointments'), count('Contact_Messages'), count('Newsletter_Subscribers'),
    ]);
    return jsonResponse(res, { success: true, stats: { totalUsers, totalProducts, totalOrders, totalAppointments, totalMessages, totalSubscribers } });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load dashboard stats.' }, 500);
  }
});

// Users
router.get('/users', async (req, res) => {
  try {
    const q = new Parse.Query('Users');
    q.descending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, users: rows.map(r => ({
      id: r.id, name: r.get('name'), email: r.get('email'), mobile: r.get('mobile'),
      role: r.get('role'), is_verified: r.get('is_verified'), created_at: r.get('createdAt'),
    })) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load users.' }, 500);
  }
});

// Products CRUD
router.get('/products', async (req, res) => {
  try {
    const q = new Parse.Query('Products');
    q.descending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, products: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load products.' }, 500);
  }
});

router.post('/products', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['name', 'price', 'category', 'purity', 'image', 'description']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    let obj;
    if (d.id) {
      const q = new Parse.Query('Products');
      try { obj = await q.get(d.id, { useMasterKey: true }); } catch {}
    }
    if (!obj) {
      const Products = Parse.Object.extend('Products');
      obj = new Products();
    }

    obj.set('name', d.name);
    obj.set('price', d.price);
    obj.set('category', d.category);
    obj.set('product_type', d.productType || 'Other');
    obj.set('purity', d.purity);
    obj.set('image', d.image);
    obj.set('gallery', d.gallery || []);
    obj.set('description', d.description);
    obj.set('is_new', d.isNew || false);
    await obj.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Product saved', id: obj.id });
  } catch (err) {
    console.error('Save product error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to save product.' }, 500);
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Products').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Product deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete product.' }, 500);
  }
});

// Collections CRUD
router.get('/collections', async (req, res) => {
  try {
    const q = new Parse.Query('Collections');
    q.ascending('display_order');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, collections: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load collections.' }, 500);
  }
});

router.post('/collections', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    let obj;
    if (d.id) {
      try { obj = await new Parse.Query('Collections').get(d.id, { useMasterKey: true }); } catch {}
    }
    if (!obj) {
      const C = Parse.Object.extend('Collections');
      obj = new C();
    }

    obj.set('title', d.title);
    obj.set('description', d.description);
    obj.set('image', d.image);
    obj.set('display_order', d.display_order || 0);
    obj.set('is_active', d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1);
    await obj.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Collection saved', id: obj.id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save collection.' }, 500);
  }
});

router.delete('/collections/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Collections').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Collection deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete collection.' }, 500);
  }
});

// Explore Cards CRUD
router.get('/explore', async (req, res) => {
  try {
    const q = new Parse.Query('Explore_Cards');
    q.ascending('display_order');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, cards: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load explore cards.' }, 500);
  }
});

router.post('/explore', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    let obj;
    if (d.id) {
      try { obj = await new Parse.Query('Explore_Cards').get(d.id, { useMasterKey: true }); } catch {}
    }
    if (!obj) {
      const C = Parse.Object.extend('Explore_Cards');
      obj = new C();
    }

    obj.set('title', d.title);
    obj.set('description', d.description);
    obj.set('image', d.image);
    obj.set('button_text', d.button_text || 'Explore');
    obj.set('button_link', d.button_link || '/collections');
    obj.set('display_order', d.display_order || 0);
    obj.set('is_active', d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1);
    await obj.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Explore card saved', id: obj.id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save explore card.' }, 500);
  }
});

router.delete('/explore/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Explore_Cards').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Explore card deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete explore card.' }, 500);
  }
});

// Featured Products
router.get('/featured', async (req, res) => {
  try {
    const q = new Parse.Query('Featured_Products');
    q.ascending('display_order');
    const rows = await q.find({ useMasterKey: true });
    const productIds = rows.map(r => r.get('product_id'));

    let prodMap = {};
    if (productIds.length > 0) {
      const pq = new Parse.Query('Products');
      pq.containedIn('objectId', productIds);
      const prods = await pq.find({ useMasterKey: true });
      prods.forEach(p => { prodMap[p.id] = p; });
    }

    const mapped = rows.map(r => {
      const p = prodMap[r.get('product_id')];
      return p ? { ...formatObj(p), display_order: r.get('display_order') } : null;
    }).filter(Boolean);

    return jsonResponse(res, { success: true, products: mapped });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load featured products.' }, 500);
  }
});

router.post('/featured', async (req, res) => {
  try {
    const { product_id, display_order } = req.body;
    if (!product_id) return jsonResponse(res, { success: false, message: 'product_id required' }, 400);

    const q = new Parse.Query('Featured_Products');
    q.equalTo('product_id', product_id);
    const existing = await q.first({ useMasterKey: true });

    if (existing) {
      existing.set('display_order', display_order || 0);
      await existing.save(null, { useMasterKey: true });
    } else {
      const FP = Parse.Object.extend('Featured_Products');
      const fp = new FP();
      fp.set('product_id', product_id);
      fp.set('display_order', display_order || 0);
      await fp.save(null, { useMasterKey: true });
    }

    return jsonResponse(res, { success: true, message: 'Product featured' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to feature product.' }, 500);
  }
});

router.delete('/featured/:productId', async (req, res) => {
  try {
    const q = new Parse.Query('Featured_Products');
    q.equalTo('product_id', req.params.productId);
    const obj = await q.first({ useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Featured status removed' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to remove featured status.' }, 500);
  }
});

// Gold Rates
router.get('/gold-rates', async (req, res) => {
  try {
    const q = new Parse.Query('Gold_Rates');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, rates: rows.map(r => ({ id: r.id, ...r.attributes })) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load gold rates.' }, 500);
  }
});

router.post('/gold-rates', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['metal', 'purity', 'price']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    let obj;
    if (d.id) {
      try { obj = await new Parse.Query('Gold_Rates').get(d.id, { useMasterKey: true }); } catch {}
    }
    if (!obj) {
      const GR = Parse.Object.extend('Gold_Rates');
      obj = new GR();
    }

    obj.set('metal', d.metal);
    obj.set('purity', d.purity);
    obj.set('price', d.price);
    obj.set('unit', d.unit || 'per gram');
    await obj.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Rate saved' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save rate.' }, 500);
  }
});

router.delete('/gold-rates/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Gold_Rates').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Rate deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete rate.' }, 500);
  }
});

// Appointments
router.get('/appointments', async (req, res) => {
  try {
    const q = new Parse.Query('Appointments');
    q.descending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, appointments: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load appointments.' }, 500);
  }
});

// Contact Messages
router.get('/messages', async (req, res) => {
  try {
    const q = new Parse.Query('Contact_Messages');
    q.descending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, messages: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load messages.' }, 500);
  }
});

// Newsletter Subscribers
router.get('/newsletter', async (req, res) => {
  try {
    const q = new Parse.Query('Newsletter_Subscribers');
    q.descending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, subscribers: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load subscribers.' }, 500);
  }
});

// Signature Collections
router.get('/signature', async (req, res) => {
  try {
    const q = new Parse.Query('Signature_Collections');
    q.ascending('createdAt');
    const rows = await q.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, collections: rows.map(formatObj) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load signature collections.' }, 500);
  }
});

router.post('/signature', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'subtitle', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    let obj;
    if (d.id) {
      try { obj = await new Parse.Query('Signature_Collections').get(d.id, { useMasterKey: true }); } catch {}
    }
    if (!obj) {
      const SC = Parse.Object.extend('Signature_Collections');
      obj = new SC();
    }

    obj.set('title', d.title);
    obj.set('subtitle', d.subtitle);
    obj.set('image', d.image);
    await obj.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Signature collection saved', id: obj.id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save signature collection.' }, 500);
  }
});

router.delete('/signature/:id', async (req, res) => {
  try {
    const obj = await new Parse.Query('Signature_Collections').get(req.params.id, { useMasterKey: true });
    if (obj) await obj.destroy({ useMasterKey: true });
    return jsonResponse(res, { success: true, message: 'Signature collection deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete signature collection.' }, 500);
  }
});

export default router;
