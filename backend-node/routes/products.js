import { Router } from 'express';
import Parse from '../config/parse.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { category, product_type, search, sort, collection, minPrice, maxPrice } = req.query;
    const query = new Parse.Query('Products');

    if (category) query.equalTo('category', category);
    if (product_type) query.equalTo('product_type', product_type);
    if (minPrice) query.greaterThanOrEqualTo('price', parseFloat(minPrice));
    if (maxPrice) query.lessThanOrEqualTo('price', parseFloat(maxPrice));
    if (search) {
      const nameQ = new Parse.Query('Products');
      nameQ.contains('name', search);
      const catQ = new Parse.Query('Products');
      catQ.contains('category', search);
      const typeQ = new Parse.Query('Products');
      typeQ.contains('product_type', search);
      const descQ = new Parse.Query('Products');
      descQ.contains('description', search);
      const mainQuery = Parse.Query.or(nameQ, catQ, typeQ, descQ);
      if (category) mainQuery.equalTo('category', category);
      if (product_type) mainQuery.equalTo('product_type', product_type);
      const rows = await mainQuery.find({ useMasterKey: true });
      return jsonResponse(res, { success: true, products: rows.map(formatProduct) });
    }

    switch (sort) {
      case 'price_asc': query.ascending('price'); break;
      case 'price_desc': query.descending('price'); break;
      default: query.descending('is_new'); query.descending('created_at'); break;
    }

    const rows = await query.find({ useMasterKey: true });
    return jsonResponse(res, { success: true, products: rows.map(formatProduct) });
  } catch (err) {
    console.error('Products error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to load products.' }, 500);
  }
});

router.get('/featured', async (req, res) => {
  try {
    const fpQuery = new Parse.Query('Featured_Products');
    fpQuery.ascending('display_order');
    const fpRows = await fpQuery.find({ useMasterKey: true });

    const productIds = fpRows.map(r => r.get('product_id'));
    if (productIds.length === 0) return jsonResponse(res, { success: true, products: [] });

    const prodQuery = new Parse.Query('Products');
    prodQuery.containedIn('objectId', productIds);
    const products = await prodQuery.find({ useMasterKey: true });
    const prodMap = {};
    products.forEach(p => { prodMap[p.id] = p; });

    const parsed = fpRows
      .map(r => {
        const p = prodMap[r.get('product_id')];
        if (!p) return null;
        return { ...formatProduct(p), display_order: r.get('display_order') };
      })
      .filter(Boolean);

    return jsonResponse(res, { success: true, products: parsed });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load featured products.' }, 500);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const query = new Parse.Query('Products');
    const p = await query.get(req.params.id, { useMasterKey: true });
    if (!p) return jsonResponse(res, { success: false, message: 'Product not found' }, 404);
    return jsonResponse(res, { success: true, product: formatProduct(p) });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load product details.' }, 500);
  }
});

function formatProduct(p) {
  if (!p) return null;
  const attrs = p.attributes;
  let gallery = attrs.gallery;
  if (typeof gallery === 'string') {
    try { gallery = JSON.parse(gallery); } catch { gallery = []; }
  }
  return {
    id: p.id,
    name: attrs.name,
    price: attrs.price,
    category: attrs.category,
    product_type: attrs.product_type,
    purity: attrs.purity,
    image: attrs.image,
    gallery: gallery || [],
    description: attrs.description,
    is_new: attrs.is_new,
    created_at: attrs.createdAt?.toISOString() || '',
  };
}

export default router;
