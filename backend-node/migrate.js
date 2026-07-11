import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import Parse from './config/parse.js';

const seedClass = async (className, items) => {
  const count = async () => {
    const q = new Parse.Query(className);
    const results = await q.find({ useMasterKey: true });
    return results.length;
  };

  const existingCount = await count();
  if (existingCount > 0) {
    console.log(`  ${className}: ${existingCount} items already exist, skipping...`);
    return;
  }

  const Class = Parse.Object.extend(className);
  for (const item of items) {
    const obj = new Class();
    Object.entries(item).forEach(([key, value]) => obj.set(key, value));
    await obj.save(null, { useMasterKey: true });
  }
  console.log(`  ${className}: Seeded ${items.length} items`);
};

const seedAdminUser = async () => {
  const q = new Parse.Query('Users');
  q.equalTo('email', 'admin@aurumjewels.com');
  const existing = await q.first({ useMasterKey: true });
  if (existing) {
    console.log('  Users: Admin user already exists, skipping...');
    return;
  }

  const bcrypt = await import('bcryptjs');
  const bcryptDefault = bcrypt.default || bcrypt;
  const Users = Parse.Object.extend('Users');
  const admin = new Users();
  admin.set('name', 'Admin');
  admin.set('email', 'admin@aurumjewels.com');
  admin.set('mobile', '9999999999');
  admin.set('password', await bcryptDefault.hash('admin123', 12));
  admin.set('role', 'admin');
  admin.set('is_verified', 1);
  await admin.save(null, { useMasterKey: true });
  console.log('  Users: Admin user seeded (admin@aurumjewels.com / admin123)');
};

const products = [
  { name: 'Imperial Emerald Cut Necklace', price: 450000, category: 'Diamond', product_type: 'Necklaces', purity: '18K White Gold', image: 'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=1200&auto=format&fit=crop','https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop'], description: 'A breathtaking emerald-cut diamond necklace set in 18K white gold, exuding timeless elegance. Certified VVS-IF.', is_new: true },
  { name: 'Royal Heritage Antique Choker', price: 850000, category: 'Antique', product_type: 'Necklaces', purity: '22K Yellow Gold', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop'], description: 'An exquisite heirloom piece featuring intricate filigree work and precious gemstone drops.', is_new: false },
  { name: 'Solitaire Promise Ring', price: 125000, category: 'Diamond', product_type: 'Rings', purity: '18K Rose Gold', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop'], description: 'A classic 1-carat brilliant cut solitaire diamond on a sleek 18K rose gold band.', is_new: true },
  { name: 'Temple Lakshmi Coin Haram', price: 320000, category: 'Temple', product_type: 'Necklaces', purity: '22K Yellow Gold', image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop'], description: 'Traditional South Indian temple jewellery haram featuring Goddess Lakshmi motifs.', is_new: false },
  { name: 'Modernist Platinum Cuff', price: 180000, category: 'Platinum', product_type: 'Bracelets', purity: '950 Platinum', image: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop'], description: 'A sleek contemporary platinum cuff bracelet for the modern individual.', is_new: false },
  { name: 'Bridal Polki Matha Patti', price: 210000, category: 'Bridal', product_type: 'Bangles', purity: '22K Gold', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200&auto=format&fit=crop'], description: 'Stunning bridal hair accessory crafted with uncut diamonds and pearl drops.', is_new: false },
  { name: 'Vintage Pearl Drop Earrings', price: 85000, category: 'Gold', product_type: 'Earrings', purity: '22K Yellow Gold', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop'], description: 'Elegant drop earrings featuring lustrous South Sea pearls.', is_new: false },
  { name: 'Ruby & Diamond Cocktail Ring', price: 275000, category: 'Diamond', product_type: 'Rings', purity: '18K White Gold', image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop', gallery: ['https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop'], description: 'A magnificent cocktail ring centering a vivid red Burmese ruby.', is_new: true },
];

const collections = [
  { id: 'gold', title: 'Gold Jewellery', description: 'Timeless 22K pure gold masterpieces.', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop', display_order: 0, is_active: 1 },
  { id: 'diamond', title: 'Diamond Jewellery', description: 'VVS-IF certified brilliant cut diamonds.', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop', display_order: 1, is_active: 1 },
  { id: 'platinum', title: 'Platinum Collection', description: 'Rare, pure, eternal platinum designs.', image: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop', display_order: 2, is_active: 1 },
  { id: 'bridal', title: 'Bridal Trousseau', description: 'Grandeur for your most special day.', image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?q=80&w=1200&auto=format&fit=crop', display_order: 3, is_active: 1 },
  { id: 'antique', title: 'Antique Heritage', description: 'Heirlooms passed down generations.', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop', display_order: 4, is_active: 1 },
  { id: 'temple', title: 'Temple Jewellery', description: 'Divine craftsmanship from the south.', image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop', display_order: 5, is_active: 1 },
  { id: 'silver', title: 'Sterling Silver', description: 'Modern elegance in 92.5 silver.', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop', display_order: 6, is_active: 1 },
  { id: 'custom', title: 'Bespoke Custom', description: 'Bring your vision to life.', image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop', display_order: 7, is_active: 1 },
];

const signatureCollections = [
  { id: 'royal', title: 'The Royal Collection', subtitle: 'High Jewellery', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?q=80&w=1600&auto=format&fit=crop' },
  { id: 'heritage', title: 'Heritage Revived', subtitle: 'Antique Masterpieces', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop' },
  { id: 'bridal-edit', title: 'The Bridal Edit', subtitle: 'Wedding Trousseau', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1600&auto=format&fit=crop' },
  { id: 'diamond-solitaire', title: 'Solitaire Elegance', subtitle: 'Rare Diamonds', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1600&auto=format&fit=crop' },
];

const goldRates = [
  { metal: 'Gold', purity: '24K Gold', price: '₹7,150/g', unit: 'per gram' },
  { metal: 'Gold', purity: '22K Gold', price: '₹6,580/g', unit: 'per gram' },
  { metal: 'Gold', purity: '18K Gold', price: '₹5,410/g', unit: 'per gram' },
  { metal: 'Silver', purity: '999', price: '₹92/g', unit: 'per gram' },
  { metal: 'Platinum', purity: '950', price: '₹2,650/g', unit: 'per gram' },
];

async function migrate() {
  console.log('Starting migration to Back4App...\n');

  console.log('Seeding admin user...');
  await seedAdminUser();

  console.log('\nSeeding products...');
  await seedClass('Products', products);

  console.log('Seeding collections...');
  await seedClass('Collections', collections);

  console.log('Seeding signature collections...');
  await seedClass('Signature_Collections', signatureCollections);

  console.log('Seeding gold rates...');
  await seedClass('Gold_Rates', goldRates);

  console.log('\nMigration complete!');
  console.log('\nAdmin login: admin@aurumjewels.com / admin123');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
