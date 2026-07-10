import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ssmwhauqtbgnnfgvghbs.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzbXdoYXVxdGJnbm5mZ3ZnaGJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1OTE1NzgsImV4cCI6MjA5OTE2NzU3OH0.3YlKWwjdUw0ERuDbwwgHuVHF79XfZ6WRpzfavyIIzcg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
