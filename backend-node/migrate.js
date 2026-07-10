import mysql from 'mysql2/promise';
import 'dotenv/config';

async function migrate() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aurum_jewels',
  });

  console.log('Connected. Running migration...');

  // Users table - add missing columns
  const userCols = ['mobile', 'role', 'is_verified', 'verify_token', 'reset_token', 'reset_expires', 'supabase_uid'];
  for (const col of userCols) {
    try {
      if (col === 'mobile') await db.execute('ALTER TABLE users ADD COLUMN mobile VARCHAR(20) DEFAULT NULL AFTER email');
      else if (col === 'role') await db.execute("ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user' AFTER password");
      else if (col === 'is_verified') await db.execute('ALTER TABLE users ADD COLUMN is_verified TINYINT(1) DEFAULT 0 AFTER role');
      else if (col === 'verify_token') await db.execute('ALTER TABLE users ADD COLUMN verify_token VARCHAR(255) DEFAULT NULL AFTER is_verified');
      else if (col === 'reset_token') await db.execute('ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) DEFAULT NULL AFTER verify_token');
      else if (col === 'reset_expires') await db.execute('ALTER TABLE users ADD COLUMN reset_expires DATETIME DEFAULT NULL AFTER reset_token');
      else if (col === 'supabase_uid') await db.execute('ALTER TABLE users ADD COLUMN supabase_uid VARCHAR(255) DEFAULT NULL AFTER reset_expires');
      console.log(`  Added column: ${col}`);
    } catch (e) {
      if (!e.message.includes('Duplicate column')) console.log(`  Skipped ${col}: ${e.message}`);
    }
  }

  // Collections - add display_order and is_active
  const colCols = ['display_order', 'is_active'];
  for (const col of colCols) {
    try {
      if (col === 'display_order') await db.execute('ALTER TABLE collections ADD COLUMN display_order INT DEFAULT 0');
      else if (col === 'is_active') await db.execute('ALTER TABLE collections ADD COLUMN is_active TINYINT(1) DEFAULT 1');
      console.log(`  Added column: collections.${col}`);
    } catch (e) {
      if (!e.message.includes('Duplicate column')) console.log(`  Skipped ${col}: ${e.message}`);
    }
  }

  // contact_messages - add user_id
  try { await db.execute('ALTER TABLE contact_messages ADD COLUMN user_id INT DEFAULT NULL AFTER message'); console.log('  Added: contact_messages.user_id'); } catch (e) { if (!e.message.includes('Duplicate column')) console.log('  Skipped contact_messages.user_id: ' + e.message); }

  // appointments - add user_id
  try { await db.execute('ALTER TABLE appointments ADD COLUMN user_id INT DEFAULT NULL AFTER notes'); console.log('  Added: appointments.user_id'); } catch (e) { if (!e.message.includes('Duplicate column')) console.log('  Skipped appointments.user_id: ' + e.message); }

  // Create featured_products table
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS featured_products (
        product_id VARCHAR(10) NOT NULL PRIMARY KEY,
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('  Created: featured_products');
  } catch (e) { console.log('  Skipped featured_products: ' + e.message); }

  // Create explore_cards table
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS explore_cards (
        id VARCHAR(50) NOT NULL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        button_text VARCHAR(100) DEFAULT 'Explore',
        button_link VARCHAR(255) DEFAULT '/collections',
        display_order INT DEFAULT 0,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('  Created: explore_cards');
  } catch (e) { console.log('  Skipped explore_cards: ' + e.message); }

  // Create orders table
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        total DECIMAL(12,2) NOT NULL,
        tax DECIMAL(12,2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(100) DEFAULT NULL,
        shipping_address TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('  Created: orders');
  } catch (e) { console.log('  Skipped orders: ' + e.message); }

  // Create order_items table
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id VARCHAR(10) NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        price DECIMAL(12,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('  Created: order_items');
  } catch (e) { console.log('  Skipped order_items: ' + e.message); }

  // Make admin user
  try {
    const bcrypt = (await import('bcryptjs')).default;
    const adminPw = await bcrypt.hash('admin123', 12);
    await db.execute(
      "INSERT IGNORE INTO users (name, email, mobile, password, role, is_verified) VALUES ('Admin', 'admin@aurumjewels.com', '9999999999', ?, 'admin', 1)",
      [adminPw]
    );
    console.log('  Admin user created: admin@aurumjewels.com / admin123');
  } catch (e) { console.log('  Skipped admin user: ' + e.message); }

  // Seed explore_cards
  try {
    const [existing] = await db.execute('SELECT COUNT(*) as c FROM explore_cards');
    if (existing[0].c === 0) {
      await db.execute("INSERT INTO explore_cards (id, title, description, image, button_text, button_link, display_order, is_active) VALUES ('bespoke', 'Bespoke Creations', 'Work with our master artisans to create a one-of-a-kind piece.', 'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=1200&auto=format&fit=crop', 'Book Consultation', '/appointment', 1, 1)");
      await db.execute("INSERT INTO explore_cards (id, title, description, image, button_text, button_link, display_order, is_active) VALUES ('heritage', 'Heritage Collection', 'Timeless heirloom pieces passed down through generations.', 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop', 'Explore Heritage', '/collections?category=antique', 2, 1)");
      await db.execute("INSERT INTO explore_cards (id, title, description, image, button_text, button_link, display_order, is_active) VALUES ('diamond', 'Diamond Mastery', 'VVS-IF certified brilliant cut diamonds set in precious metals.', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200&auto=format&fit=crop', 'View Diamonds', '/collections?category=diamond', 3, 1)");
      console.log('  Seeded explore_cards');
    }
  } catch (e) { console.log('  Skipped explore seed: ' + e.message); }

  console.log('Migration complete.');
  await db.end();
}

migrate().catch(err => { console.error('Migration failed:', err); process.exit(1); });
