import { Router } from 'express';
import db from '../config/database.js';
import { supabaseAdmin } from '../config/supabase.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

// Setup Supabase storage
router.post('/setup-storage', async (req, res) => {
  try {
    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    const imagesBucket = buckets?.find(b => b.name === 'images');

    if (!imagesBucket) {
      const { error } = await supabaseAdmin.storage.createBucket('images', {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      });
      if (error) return jsonResponse(res, { success: false, message: error.message }, 500);
    }

    return jsonResponse(res, { success: true, message: 'Storage setup complete' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Storage setup failed. Please try again.' }, 500);
  }
});

// Upload image to Supabase Storage via backend (service key bypasses RLS)
router.post('/upload', async (req, res) => {
  try {
    const { file, fileName, contentType } = req.body;
    if (!file || !fileName) {
      return jsonResponse(res, { success: false, message: 'file (base64) and fileName are required' }, 400);
    }

    const buffer = Buffer.from(file, 'base64');
    const filePath = `uploads/${fileName}`;

    const { error } = await supabaseAdmin.storage
      .from('images')
      .upload(filePath, buffer, {
        contentType: contentType || 'image/jpeg',
        upsert: true,
      });

    if (error) {
      console.error('Upload error:', error.message);
      return jsonResponse(res, { success: false, message: error.message }, 500);
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('images')
      .getPublicUrl(filePath);

    return jsonResponse(res, { success: true, url: urlData.publicUrl, path: filePath });
  } catch (err) {
    console.error('Upload error:', err);
    return jsonResponse(res, { success: false, message: 'Upload failed. Please try again.' }, 500);
  }
});

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [users, products, orders, appointments, messages, subscribers] = await Promise.all([
      db.from('users').select('id', { count: 'exact', head: true }),
      db.from('products').select('id', { count: 'exact', head: true }),
      db.from('orders').select('id', { count: 'exact', head: true }),
      db.from('appointments').select('id', { count: 'exact', head: true }),
      db.from('contact_messages').select('id', { count: 'exact', head: true }),
      db.from('newsletter_subscribers').select('id', { count: 'exact', head: true }),
    ]);

    return jsonResponse(res, {
      success: true,
      stats: {
        totalUsers: users.count || 0,
        totalProducts: products.count || 0,
        totalOrders: orders.count || 0,
        totalAppointments: appointments.count || 0,
        totalMessages: messages.count || 0,
        totalSubscribers: subscribers.count || 0,
      },
    });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load dashboard stats.' }, 500);
  }
});

// Users
router.get('/users', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('users')
      .select('id, name, email, mobile, role, is_verified, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, users: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load users.' }, 500);
  }
});

// Products CRUD
router.get('/products', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('products').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, products: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load products.' }, 500);
  }
});

router.post('/products', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['name', 'price', 'category', 'purity', 'image', 'description']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `p${Date.now().toString(36).slice(-7)}`;
    const { error: upsertErr } = await db.from('products').upsert({
      id,
      name: d.name,
      price: d.price,
      category: d.category,
      product_type: d.productType || 'Other',
      purity: d.purity,
      image: d.image,
      gallery: d.gallery || [],
      description: d.description,
      is_new: d.isNew || false,
    });
    if (upsertErr) throw upsertErr;

    return jsonResponse(res, { success: true, message: 'Product saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save product.' }, 500);
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const { error } = await db.from('products').delete().eq('id', req.params.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Product deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete product.' }, 500);
  }
});

// Collections CRUD
router.get('/collections', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('collections')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load collections.' }, 500);
  }
});

router.post('/collections', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `col${Date.now().toString(36).slice(-6)}`;
    const { error: upsertErr } = await db.from('collections').upsert({
      id,
      title: d.title,
      description: d.description,
      image: d.image,
      display_order: d.display_order || 0,
      is_active: d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1,
    });
    if (upsertErr) throw upsertErr;

    return jsonResponse(res, { success: true, message: 'Collection saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save collection.' }, 500);
  }
});

router.delete('/collections/:id', async (req, res) => {
  try {
    const { error } = await db.from('collections').delete().eq('id', req.params.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Collection deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete collection.' }, 500);
  }
});

// Explore Cards CRUD
router.get('/explore', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('explore_cards')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return jsonResponse(res, { success: true, cards: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load explore cards.' }, 500);
  }
});

router.post('/explore', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['title', 'description', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const id = d.id || `exp${Date.now().toString(36).slice(-6)}`;
    const { error: upsertErr } = await db.from('explore_cards').upsert({
      id,
      title: d.title,
      description: d.description,
      image: d.image,
      button_text: d.button_text || 'Explore',
      button_link: d.button_link || '/collections',
      display_order: d.display_order || 0,
      is_active: d.is_active !== undefined ? (d.is_active ? 1 : 0) : 1,
    });
    if (upsertErr) throw upsertErr;

    return jsonResponse(res, { success: true, message: 'Explore card saved', id });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to save explore card.' }, 500);
  }
});

router.delete('/explore/:id', async (req, res) => {
  try {
    const { error } = await db.from('explore_cards').delete().eq('id', req.params.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Explore card deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete explore card.' }, 500);
  }
});

// Featured Products
router.get('/featured', async (req, res) => {
  try {
    const { data: rows, error } = await db
      .from('featured_products')
      .select('display_order, products(*)')
      .order('display_order', { ascending: true });
    if (error) throw error;

    const mapped = (rows || []).map(r => ({ ...r.products, display_order: r.display_order }));
    return jsonResponse(res, { success: true, products: mapped });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load featured products.' }, 500);
  }
});

router.post('/featured', async (req, res) => {
  try {
    const { product_id, display_order } = req.body;
    if (!product_id) return jsonResponse(res, { success: false, message: 'product_id required' }, 400);

    const { error } = await db.from('featured_products').upsert({
      product_id,
      display_order: display_order || 0,
    });
    if (error) throw error;

    return jsonResponse(res, { success: true, message: 'Product featured' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to feature product.' }, 500);
  }
});

router.delete('/featured/:productId', async (req, res) => {
  try {
    const { error } = await db.from('featured_products').delete().eq('product_id', req.params.productId);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Featured status removed' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to remove featured status.' }, 500);
  }
});

// Gold Rates
router.get('/gold-rates', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('gold_rates').select('*');
    if (error) throw error;
    return jsonResponse(res, { success: true, rates: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load gold rates.' }, 500);
  }
});

router.post('/gold-rates', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['metal', 'purity', 'price']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    if (d.id) {
      const { error: updErr } = await db.from('gold_rates').update({ metal: d.metal, purity: d.purity, price: d.price, unit: d.unit || 'per gram' }).eq('id', d.id);
      if (updErr) throw updErr;
    } else {
      const { error: insErr } = await db.from('gold_rates').insert({ metal: d.metal, purity: d.purity, price: d.price, unit: d.unit || 'per gram' });
      if (insErr) throw insErr;
    }
    return jsonResponse(res, { success: true, message: 'Rate saved' });
  } catch (err) {
    console.error('Save gold rate error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to save rate.' }, 500);
  }
});

router.delete('/gold-rates/:id', async (req, res) => {
  try {
    const { error } = await db.from('gold_rates').delete().eq('id', req.params.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Rate deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete rate.' }, 500);
  }
});

// Appointments
router.get('/appointments', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('appointments').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, appointments: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load appointments.' }, 500);
  }
});

// Contact Messages
router.get('/messages', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('contact_messages').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, messages: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load messages.' }, 500);
  }
});

// Newsletter Subscribers
router.get('/newsletter', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false });
    if (error) throw error;
    return jsonResponse(res, { success: true, subscribers: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load subscribers.' }, 500);
  }
});

// Signature Collections
router.get('/signature', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('signature_collections').select('*').order('id', { ascending: true });
    if (error) throw error;
    return jsonResponse(res, { success: true, collections: rows });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load signature collections.' }, 500);
  }
});

router.post('/signature', async (req, res) => {
  try {
    const d = req.body;
    const error = validateRequired(d, ['id', 'title', 'subtitle', 'image']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { error: upsertErr } = await db.from('signature_collections').upsert({
      id: d.id,
      title: d.title,
      subtitle: d.subtitle,
      image: d.image,
    });
    if (upsertErr) throw upsertErr;
    return jsonResponse(res, { success: true, message: 'Signature collection saved', id: d.id });
  } catch (err) {
    console.error('Save signature error:', err.message);
    return jsonResponse(res, { success: false, message: 'Failed to save signature collection.' }, 500);
  }
});

router.delete('/signature/:id', async (req, res) => {
  try {
    const { error } = await db.from('signature_collections').delete().eq('id', req.params.id);
    if (error) throw error;
    return jsonResponse(res, { success: true, message: 'Signature collection deleted' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to delete signature collection.' }, 500);
  }
});

export default router;
