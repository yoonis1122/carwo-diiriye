require('dotenv').config();
const supabase = require('../config/supabase');

async function createBucket() {
  console.log('Creating "products" bucket...');
  
  const { data, error } = await supabase.storage.createBucket('products', {
    public: true,
    fileSizeLimit: 5242880, // 5MB
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp']
  });

  if (error) {
    if (error.message.includes('already exists')) {
      console.log('Bucket already exists!');
    } else {
      console.error('Error creating bucket:', error);
    }
  } else {
    console.log('Successfully created "products" bucket!', data);
  }

  // Also create one for settings and users just in case we need them later
  await supabase.storage.createBucket('settings', { public: true });
  await supabase.storage.createBucket('users', { public: true });
}

createBucket();
