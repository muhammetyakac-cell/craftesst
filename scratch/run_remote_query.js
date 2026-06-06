const { Client } = require('pg');
require('dotenv').config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.POSTGRES_URL_NON_POOLING,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to remote DB');
    
    // Apply 0182_fix_recursion logic
    const fixRecursionQuery = `
      CREATE OR REPLACE FUNCTION public.is_admin(p_user_id UUID)
      RETURNS BOOLEAN AS $$
      BEGIN
        RETURN EXISTS (
          SELECT 1 FROM auth.users
          WHERE id = p_user_id AND (raw_user_meta_data->>'role') = 'ADMIN'
        );
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `;
    
    await client.query(fixRecursionQuery);
    console.log('Successfully fixed infinite recursion (is_admin)');

    // Also let's fix the schema_migrations table so `supabase db push` knows we are at 025!
    // Since we applied up to 025 manually, let's insert them into schema_migrations so it's clean.
    const migrations = [
      '005', '006', '007', '008', '009', '010', '011', '012', '013', '014',
      '015', '016', '017', '0181', '0182', '019', '020', '021', '022', '023', '024', '025'
    ];
    
    for (const m of migrations) {
      await client.query('INSERT INTO supabase_migrations.schema_migrations (version) VALUES ($1) ON CONFLICT DO NOTHING;', [m]);
    }
    console.log('Updated schema_migrations table so supabase db push is clean!');
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
