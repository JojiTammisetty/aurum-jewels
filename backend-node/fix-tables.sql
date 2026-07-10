-- Fix users table: email is TEXT[] (array), needs to be TEXT
ALTER TABLE users 
  ALTER COLUMN email TYPE TEXT USING email::TEXT,
  ALTER COLUMN email SET NOT NULL;

-- Fix cart_items: add missing columns
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT '';
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS product_id TEXT NOT NULL DEFAULT '';
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 1;

-- Fix wishlist_items: add missing columns
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT '';
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS product_id TEXT NOT NULL DEFAULT '';
