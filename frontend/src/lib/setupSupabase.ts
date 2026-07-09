import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ssmwhauqtbgnnfgvghbs.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzbXdoYXVxdGJnbm5mZ3ZnaGJzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzU5MTU3OCwiZXhwIjoyMDk5MTY3NTc4fQ.giRuaTM-y7exK5ZSyRCK7cF7QvMpiQLojhXDGddh9ag';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export const setupStorage = async () => {
  // Create 'images' bucket if it doesn't exist
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const imagesBucket = buckets?.find(b => b.name === 'images');

  if (!imagesBucket) {
    const { error } = await supabaseAdmin.storage.createBucket('images', {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024, // 5MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    });

    if (error && !error.message.includes('already exists')) {
      console.error('Error creating bucket:', error);
      return false;
    }
  }

  return true;
};
