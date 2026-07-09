import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users');
    const [[{ totalProducts }]] = await pool.query('SELECT COUNT(*) as totalProducts FROM products');
    const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ totalAppointments }]] = await pool.query('SELECT COUNT(*) as totalAppointments FROM appointments');
    const [[{ totalMessages }]] = await pool.query('SELECT COUNT(*) as totalMessages FROM contact_messages');
    const [[{ totalSubscribers }]] = await pool.query('SELECT COUNT(*) as totalSubscribers FROM newsletter_subscribers');
    return jsonResponse(res, { success: true, stats: { totalUsers, totalProducts, totalOrders, totalAppointments, totalMessages, totalSubscribers } });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Users
router.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, mobile, role, is_verified, created_at FROM users ORDER BY created_at DESC');
    return jsonResponse(res, { success: true, users: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Products CRUD
router.get('/products', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    return jsonResponse(res, { success: true, products: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/products', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['name', 'price', 'category', 'purity', 'image', 'description']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `p${Date.now()}`;
    await pool.query(
      'INSERT INTO products (id, name, price, category, purity, image, gallery, description, is_new) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), price=VALUES(price), category=VALUES(category), purity=VALUES(purity), image=VALUES(image), gallery=VALUES(gallery), description=VALUES(description), is_new=VALUES(is_new)',
      [id, d.name, d.price, d.category, d.purity, d.image, JSON.stringify(d.gallery || []), d.description, d.isNew ? 1 : 0]
    );
    return jsonResponse(res, { success: true, message: 'Product saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    return jsonResponse(res, { success: true, message: 'Product deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Collections CRUD
router.get('/collections', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM collections ORDER BY display_order ASC, id ASC');
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/collections', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `col_${Date.now()}`;
    await pool.query(
      'INSERT INTO collections (id, title, description, image, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), image=VALUES(image), display_order=VALUES(display_order), is_active=VALUES(is_active)',
      [id, d.title, d.description, d.image, d.display_order || 0, d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1]
    );
    return jsonResponse(res, { success: true, message: 'Collection saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/collections/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM collections WHERE id = ?', [req.params.id]);
    return jsonResponse(res, { success: true, message: 'Collection deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Explore Cards CRUD
router.get('/explore', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM explore_cards ORDER BY display_order ASC');
    return jsonResponse(res, { success: true, cards: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/explore', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `exp_${Date.now()}`;
    await pool.query(
      'INSERT INTO explore_cards (id, title, description, image, button_text, button_link, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), image=VALUES(image), button_text=VALUES(button_text), button_link=VALUES(button_link), display_order=VALUES(display_order), is_active=VALUES(is_active)',
      [id, d.title, d.description, d.image, d.button_text || 'Explore', d.button_link || '/collections', d.display_order || 0, d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1]
    );
    return jsonResponse(res, { success: true, message: 'Explore card saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/explore/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM explore_cards WHERE id = ?', [req.params.id]);
    return jsonResponse(res, { success: true, message: 'Explore card deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Featured Products
router.get('/featured', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT p.*, fp.display_order FROM products p JOIN featured_products fp ON p.id = fp.product_id ORDER BY fp.display_order ASC'
    );
    return jsonResponse(res, { success: true, products: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/featured', async (req, res) => {
  try {
    const { product_id, display_order } = req.body;
    if (!product_id) return jsonResponse(res, { success: false, message: 'product_id required' }, 400);

    await pool.query(
      'INSERT INTO featured_products (product_id, display_order) VALUES (?, ?) ON DUPLICATE KEY UPDATE display_order = VALUES(display_order)',
      [product_id, display_order || 0]
    );
    return jsonResponse(res, { success: true, message: 'Product featured' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/featured/:productId', async (req, res) => {
  try {
    await pool.query('DELETE FROM featured_products WHERE product_id = ?', [req.params.productId]);
    return jsonResponse(res, { success: true, message: 'Featured status removed' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Gold Rates
router.get('/gold-rates', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM gold_rates');
    return jsonResponse(res, { success: true, rates: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.post('/gold-rates', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['metal', 'purity', 'price']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    if (d.id) {
      await pool.query('UPDATE gold_rates SET metal=?, purity=?, price=?, unit=? WHERE id=?', [d.metal, d.purity, d.price, d.unit || 'per gram', d.id]);
    } else {
      await pool.query('INSERT INTO gold_rates (metal, purity, price, unit) VALUES (?, ?, ?, ?)', [d.metal, d.purity, d.price, d.unit || 'per gram']);
    }
    return jsonResponse(res, { success: true, message: 'Rate saved' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.delete('/gold-rates/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM gold_rates WHERE id = ?', [req.params.id]);
    return jsonResponse(res, { success: true, message: 'Rate deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Appointments
router.get('/appointments', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM appointments ORDER BY created_at DESC');
    return jsonResponse(res, { success: true, appointments: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Contact Messages
router.get('/messages', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    return jsonResponse(res, { success: true, messages: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// Newsletter Subscribers
router.get('/newsletter', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC');
    return jsonResponse(res, { success: true, subscribers: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
