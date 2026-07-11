-- Supabase PostgreSQL Migration for Aurum Jewels
-- Run this in the Supabase SQL Editor

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  category VARCHAR(50) NOT NULL,
  product_type VARCHAR(50) DEFAULT 'Other',
  purity VARCHAR(100) NOT NULL,
  image TEXT NOT NULL,
  gallery JSONB DEFAULT '[]',
  description TEXT NOT NULL,
  is_new BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Collections table
CREATE TABLE IF NOT EXISTS collections (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Signature collections table
CREATE TABLE IF NOT EXISTS signature_collections (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NOT NULL,
  image TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  notes TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Newsletter subscribers table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT true,
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  product_id VARCHAR(10) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, product_id)
);

-- Wishlist items table
CREATE TABLE IF NOT EXISTS wishlist_items (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  product_id VARCHAR(10) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, product_id)
);

-- Gold rates table
CREATE TABLE IF NOT EXISTS gold_rates (
  id SERIAL PRIMARY KEY,
  metal VARCHAR(50) NOT NULL,
  purity VARCHAR(50) NOT NULL,
  price VARCHAR(50) NOT NULL,
  unit VARCHAR(20) DEFAULT 'per gram',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Featured products table
CREATE TABLE IF NOT EXISTS featured_products (
  product_id VARCHAR(10) PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Explore cards table
CREATE TABLE IF NOT EXISTS explore_cards (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  button_text VARCHAR(100) DEFAULT 'Explore',
  button_link VARCHAR(255) DEFAULT '/collections',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total DECIMAL(12,2) NOT NULL,
  tax DECIMAL(12,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending',
  payment_method VARCHAR(100),
  shipping_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id VARCHAR(10) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(12,2) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE signature_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE gold_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE featured_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE explore_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Public read access for products, collections, gold_rates
CREATE POLICY "Public read access" ON products FOR SELECT USING (true);
CREATE POLICY "Public read access" ON collections FOR SELECT USING (true);
CREATE POLICY "Public read access" ON signature_collections FOR SELECT USING (true);
CREATE POLICY "Public read access" ON gold_rates FOR SELECT USING (true);
CREATE POLICY "Public read access" ON featured_products FOR SELECT USING (true);
CREATE POLICY "Public read access" ON explore_cards FOR SELECT USING (true);
CREATE POLICY "Public read access" ON newsletter_subscribers FOR SELECT USING (true);

-- Admin full access policies (assuming admin users are identified via a custom claim or user_metadata)
CREATE POLICY "Admin full access" ON products FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON collections FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON signature_collections FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON gold_rates FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON featured_products FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON explore_cards FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON contact_messages FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');
CREATE POLICY "Admin full access" ON appointments FOR ALL USING (auth.jwt() ->> 'user_metadata' LIKE '%"role":"admin"%');

-- User data access policies
CREATE POLICY "Users can manage own cart" ON cart_items FOR ALL USING (session_id = auth.uid()::text);
CREATE POLICY "Users can manage own wishlist" ON wishlist_items FOR ALL USING (session_id = auth.uid()::text);
CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can view own order items" ON order_items FOR SELECT USING (order_id IN (SELECT id FROM orders WHERE user_id = auth.uid()));
CREATE POLICY "Users can manage own messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can manage own appointments" ON appointments FOR INSERT WITH CHECK (true);

-- Seed data: products
INSERT INTO products (id, name, price, category, product_type, purity, image, gallery, description, is_new) VALUES
('p1', 'Imperial Emerald Cut Necklace', 450000.00, 'Diamond', 'Necklaces', '18K White Gold', 'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=1200&auto=format&fit=crop", "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop"]', 'A breathtaking emerald-cut diamond necklace set in 18K white gold.', true),
('p2', 'Royal Heritage Antique Choker', 850000.00, 'Antique', 'Necklaces', '22K Yellow Gold', 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop"]', 'An exquisite heirloom piece featuring intricate filigree work.', false),
('p3', 'Solitaire Promise Ring', 125000.00, 'Diamond', 'Rings', '18K Rose Gold', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop"]', 'A classic 1-carat brilliant cut solitaire diamond.', true),
('p4', 'Temple Lakshmi Coin Haram', 320000.00, 'Temple', 'Necklaces', '22K Yellow Gold', 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop"]', 'Traditional South Indian temple jewellery haram.', false),
('p5', 'Modernist Platinum Cuff', 180000.00, 'Platinum', 'Bracelets', '950 Platinum', 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop"]', 'A sleek, contemporary platinum cuff bracelet.', false),
('p6', 'Bridal Polki Matha Patti', 210000.00, 'Bridal', 'Bangles', '22K Gold', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200&auto=format&fit=crop"]', 'Stunning bridal hair accessory crafted with uncut diamonds.', false),
('p7', 'Vintage Pearl Drop Earrings', 85000.00, 'Gold', 'Earrings', '22K Yellow Gold', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop"]', 'Elegant drop earrings featuring lustrous South Sea pearls.', false),
('p8', 'Ruby & Diamond Cocktail Ring', 275000.00, 'Diamond', 'Rings', '18K White Gold', 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop"]', 'A magnificent cocktail ring centering a vivid red Burmese ruby.', true);

-- Seed data: collections
INSERT INTO collections (id, title, description, image, display_order, is_active) VALUES
('gold', 'Gold Jewellery', 'Timeless 22K pure gold masterpieces.', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop', 1, true),
('diamond', 'Diamond Jewellery', 'VVS-IF certified brilliant cut diamonds.', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop', 2, true),
('platinum', 'Platinum Collection', 'Rare, pure, eternal platinum designs.', 'https://images.unsplash.com/photo-1599643477874-c483a9062bb5?q=80&w=1200&auto=format&fit=crop', 3, true),
('bridal', 'Bridal Trousseau', 'Grandeur for your most special day.', 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?q=80&w=1200&auto=format&fit=crop', 4, true),
('antique', 'Antique Heritage', 'Heirlooms passed down generations.', 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop', 5, true),
('temple', 'Temple Jewellery', 'Divine craftsmanship from the south.', 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop', 6, true),
('silver', 'Sterling Silver', 'Modern elegance in 92.5 silver.', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop', 7, true),
('custom', 'Bespoke Custom', 'Bring your vision to life.', 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop', 8, true);

-- Seed data: signature collections
INSERT INTO signature_collections (id, title, subtitle, image) VALUES
('royal', 'The Royal Collection', 'High Jewellery', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1600&auto=format&fit=crop'),
('heritage', 'Heritage Revived', 'Antique Masterpieces', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop'),
('bridal-edit', 'The Bridal Edit', 'Wedding Trousseau', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1600&auto=format&fit=crop'),
('diamond-solitaire', 'Solitaire Elegance', 'Rare Diamonds', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1600&auto=format&fit=crop');

-- Seed data: gold rates
INSERT INTO gold_rates (metal, purity, price, unit) VALUES
('Gold', '24K Gold', '₹7,150/g', 'per gram'),
('Gold', '22K Gold', '₹6,580/g', 'per gram'),
('Gold', '18K Gold', '₹5,410/g', 'per gram'),
('Silver', 'Silver', '₹92/g', 'per gram'),
('Platinum', 'Platinum', '₹2,650/g', 'per gram');

-- Seed data: featured products
INSERT INTO featured_products (product_id, display_order) VALUES
('p1', 1),
('p3', 2),
('p8', 3),
('p5', 4);

-- Seed data: explore cards
INSERT INTO explore_cards (id, title, description, image, button_text, button_link, display_order, is_active) VALUES
('exp1', 'Wedding Collection', 'Discover our curated bridal jewellery for your special day.', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200&auto=format&fit=crop', 'Explore', '/collections?category=bridal', 1, true),
('exp2', 'Custom Design', 'Bring your vision to life with our bespoke jewellery design service.', 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop', 'Get Started', '/appointment', 2, true),
('exp3', 'Gold Rate Today', 'Stay updated with the latest gold and precious metal prices.', 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=1200&auto=format&fit=crop', 'Check Rates', '/gold-rates', 3, true);

-- Storage policies for the 'images' bucket
-- Allow public read access to all images
CREATE POLICY "Public read access for images"
ON storage.objects FOR SELECT
USING (bucket_id = 'images');

-- Allow any authenticated user to upload images (backend uses service key which bypasses RLS)
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'images');

-- Allow authenticated users to update images
CREATE POLICY "Authenticated users can update images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'images');

-- Allow authenticated users to delete images
CREATE POLICY "Authenticated users can delete images"
ON storage.objects FOR DELETE
USING (bucket_id = 'images');
