import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 8081;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:8080',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const [
  authRoutes,
  productRoutes,
  collectionRoutes,
  cartRoutes,
  wishlistRoutes,
  goldRateRoutes,
  adminRoutes,
  contactRoutes,
  appointmentRoutes,
  newsletterRoutes,
] = await Promise.all([
  import('./routes/auth.js'),
  import('./routes/products.js'),
  import('./routes/collections.js'),
  import('./routes/cart.js'),
  import('./routes/wishlist.js'),
  import('./routes/goldRates.js'),
  import('./routes/admin.js'),
  import('./routes/contact.js'),
  import('./routes/appointment.js'),
  import('./routes/newsletter.js'),
]).then(mods => mods.map(m => m.default));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/gold-rates', goldRateRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/appointment', appointmentRoutes);
app.use('/api/newsletter', newsletterRoutes);

app.get('/api/health', async (req, res) => {
  try {
    const { default: db } = await import('./config/database.js');
    const { error } = await db.from('users').select('id').limit(1);
    if (error) throw error;
    res.json({ success: true, message: 'Aurum Jewels API running', db: 'connected' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'API running but database error', db: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
