import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// Check if admin already exists
const { data: existing } = await db.from('users').select('*').eq('email', 'admin@aurumjewels.com').maybeSingle();

if (!existing) {
  const bcrypt = (await import('bcryptjs')).default;
  const adminPw = await bcrypt.hash('admin123', 12);

  const { error } = await db.from('users').insert({
    name: 'Admin',
    email: 'admin@aurumjewels.com',
    mobile: '9999999999',
    password: adminPw,
    role: 'admin',
    is_verified: true,
  });

  if (error) {
    console.error('Failed to create admin user:', error.message);
  } else {
    console.log('Admin user created: admin@aurumjewels.com / admin123');
  }
} else {
  console.log('Admin user already exists');
}

console.log('Done');
