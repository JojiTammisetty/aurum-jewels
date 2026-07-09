import { Router } from 'express';
import pool from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { category, search, sort, collection, metal, minPrice, maxPrice } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (search) { sql += ' AND (name LIKE ? OR category LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (collection) { sql += ' AND id IN (SELECT product_id FROM collection_products WHERE collection_id = ?)'; params.push(collection); }
    if (metal) { sql += ' AND purity LIKE ?'; params.push(`%${metal}%`); }
    if (minPrice) { sql += ' AND price >= ?'; params.push(parseFloat(minPrice)); }
    if (maxPrice) { sql += ' AND price <= ?'; params.push(parseFloat(maxPrice)); }

    switch (sort) {
      case 'price_asc': sql += ' ORDER BY price ASC'; break;
      case 'price_desc': sql += ' ORDER BY price DESC'; break;
      case 'newest': sql += ' ORDER BY created_at DESC'; break;
      default: sql += ' ORDER BY is_new DESC, created_at DESC';
    }

    const [rows] = await pool.query(sql, params);
    const parsed = rows.map(r => ({ ...r, gallery: typeof r.gallery === 'string' ? JSON.parse(r.gallery) : r.gallery }));
    return jsonResponse(res, { success: true, products: parsed });
  } catch (err) {
    console.error('Products error:', err);
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.get('/featured', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT p.*, fp.display_order FROM products p JOIN featured_products fp ON p.id = fp.product_id ORDER BY fp.display_order ASC'
    );
    const parsed = rows.map(r => ({ ...r, gallery: typeof r.gallery === 'string' ? JSON.parse(r.gallery) : r.gallery }));
    return jsonResponse(res, { success: true, products: parsed });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return jsonResponse(res, { success: false, message: 'Product not found' }, 404);
    const p = rows[0];
    p.gallery = typeof p.gallery === 'string' ? JSON.parse(p.gallery) : p.gallery;
    return jsonResponse(res, { success: true, product: p });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
