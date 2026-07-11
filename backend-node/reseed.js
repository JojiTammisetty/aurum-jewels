import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import Parse from './config/parse.js';

async function reseed() {
  console.log('Re-seeding collections and signature collections...\n');

  const collections = [
    { title: 'Gold Jewellery', description: 'Timeless 22K pure gold masterpieces.', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop', display_order: 0, is_active: 1 },
    { title: 'Diamond Jewellery', description: 'VVS-IF certified brilliant cut diamonds.', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop', display_order: 1, is_active: 1 },
    { title: 'Platinum Collection', description: 'Rare, pure, eternal platinum designs.', image: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop', display_order: 2, is_active: 1 },
    { title: 'Bridal Trousseau', description: 'Grandeur for your most special day.', image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?q=80&w=1200&auto=format&fit=crop', display_order: 3, is_active: 1 },
    { title: 'Antique Heritage', description: 'Heirlooms passed down generations.', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop', display_order: 4, is_active: 1 },
    { title: 'Temple Jewellery', description: 'Divine craftsmanship from the south.', image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop', display_order: 5, is_active: 1 },
    { title: 'Sterling Silver', description: 'Modern elegance in 92.5 silver.', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop', display_order: 6, is_active: 1 },
    { title: 'Bespoke Custom', description: 'Bring your vision to life.', image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop', display_order: 7, is_active: 1 },
  ];

  const sigCollections = [
    { title: 'The Royal Collection', subtitle: 'High Jewellery', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?q=80&w=1600&auto=format&fit=crop' },
    { title: 'Heritage Revived', subtitle: 'Antique Masterpieces', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop' },
    { title: 'The Bridal Edit', subtitle: 'Wedding Trousseau', image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1600&auto=format&fit=crop' },
    { title: 'Solitaire Elegance', subtitle: 'Rare Diamonds', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1600&auto=format&fit=crop' },
  ];

  const exploreCards = [
    { title: 'The Art of Gold', description: 'Discover the ancient craft of goldsmithing.', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1600&auto=format&fit=crop', button_text: 'Explore', button_link: '/collections', display_order: 0, is_active: 1 },
    { title: 'Diamond Grading', description: 'Learn about the 4Cs of diamond quality.', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1600&auto=format&fit=crop', button_text: 'Learn More', button_link: '/collections', display_order: 1, is_active: 1 },
    { title: 'Bridal Styling', description: 'Expert tips for your wedding jewellery.', image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?q=80&w=1600&auto=format&fit=crop', button_text: 'Discover', button_link: '/collections', display_order: 2, is_active: 1 },
  ];

  // Seed Collections (no id field)
  const Col = Parse.Object.extend('Collections');
  for (const c of collections) {
    const obj = new Col();
    Object.entries(c).forEach(([k, v]) => obj.set(k, v));
    await obj.save(null, { useMasterKey: true });
  }
  console.log(`Collections: Seeded ${collections.length} items`);

  // Seed Signature Collections
  const Sig = Parse.Object.extend('Signature_Collections');
  for (const s of sigCollections) {
    const obj = new Sig();
    Object.entries(s).forEach(([k, v]) => obj.set(k, v));
    await obj.save(null, { useMasterKey: true });
  }
  console.log(`Signature_Collections: Seeded ${sigCollections.length} items`);

  // Seed Explore Cards
  const Exp = Parse.Object.extend('Explore_Cards');
  for (const e of exploreCards) {
    const obj = new Exp();
    Object.entries(e).forEach(([k, v]) => obj.set(k, v));
    await obj.save(null, { useMasterKey: true });
  }
  console.log(`Explore_Cards: Seeded ${exploreCards.length} items`);

  console.log('\nDone!');
}

reseed().catch(err => { console.error('Failed:', err); process.exit(1); });
