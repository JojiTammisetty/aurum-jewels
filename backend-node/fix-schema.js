/**
 * fix-schema.js
 * Run this once to add missing columns to cart_items and wishlist_items tables
 * in Supabase using the service-role key (bypasses RLS).
 *
 * Usage: node fix-schema.js
 */

import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// We use the REST API with a raw SQL migration endpoint
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

async function runSQL(sql) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'apikey': SERVICE_KEY,
    },
    body: JSON.stringify({ sql }),
  });
  const text = await response.text();
  return { status: response.status, body: text };
}

// Alternative: use pg directly via Supabase's direct connection
// Since exec_sql doesn't exist, we'll recreate tables with the right schema
// by dropping and recreating — but that would lose data.
// Instead, let's try using the management API

const mgmtBase = SUPABASE_URL.replace('https://', 'https://').replace('.supabase.co', '.supabase.co');
const projectRef = SUPABASE_URL.replace('https://', '').replace('.supabase.co', '');

console.log('Project ref:', projectRef);

const alterSQL = `
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT '';
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS product_id TEXT NOT NULL DEFAULT '';
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 1;
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT '';
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS product_id TEXT NOT NULL DEFAULT '';
`;

console.log('\n=== MANUAL MIGRATION REQUIRED ===');
console.log('The cart_items and wishlist_items tables are missing required columns.');
console.log('Please run the following SQL in your Supabase SQL Editor:');
console.log('URL: https://supabase.com/dashboard/project/' + projectRef + '/sql');
console.log('\n--- SQL TO RUN ---\n');
console.log(alterSQL);
console.log('--- END SQL ---\n');
