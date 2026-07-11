import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { category, product_type, search, sort, collection, metal, minPrice, maxPrice } = req.query;
    let query = db.from('products').select('*');

    if (category) query = query.eq('category', category);
    if (product_type) query = query.eq('product_type', product_type);
    if (collection) query = query.in('id', db.from('collection_products').select('product_id').eq('collection_id', collection));
    if (metal) query = query.ilike('purity', `%${metal}%`);
    if (minPrice) query = query.gte('price', parseFloat(minPrice));
    if (maxPrice) query = query.lte('price', parseFloat(maxPrice));
    if (search) {
      query = query.or(`name.ilike.%${search}%,category.ilike.%${search}%,product_type.ilike.%${search}%,description.ilike.%${search}%`);
    }

    switch (sort) {
      case 'price_asc': query = query.order('price', { ascending: true }); break;
      case 'price_desc': query = query.order('price', { ascending: false }); break;
      default: query = query.order('is_new', { ascending: false }).order('created_at', { ascending: false }); break;
    }

    const { data: rows, error } = await query;
    if (error) throw error;

    const parsed = rows.map(r => ({
      ...r,
      gallery: typeof r.gallery === 'string' ? JSON.parse(r.gallery) : (r.gallery || []),
    }));

    return jsonResponse(res, { success: true, products: parsed });
  } catch (err) {
    console.error('Products error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to load products.' }, 500);
  }
});

router.get('/featured', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('featured_products')
      .select('display_order, products(*)')
      .order('display_order', { ascending: true });
    if (error) throw error;

    const parsed = (rows || []).map(r => ({
      ...r.products,
      display_order: r.display_order,
      gallery: typeof r.products?.gallery === 'string' ? JSON.parse(r.products.gallery) : (r.products?.gallery || []),
    }));

    return jsonResponse(res, { success: true, products: parsed });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load featured products.' }, 500);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { data: p, error } = await db.from('products').select('*').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!p) return jsonResponse(res, { success: false, message: 'Product not found' }, 404);

    p.gallery = typeof p.gallery === 'string' ? JSON.parse(p.gallery) : (p.gallery || []);
    return jsonResponse(res, { success: true, product: p });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load product details.' }, 500);
  }
});

export default router;
