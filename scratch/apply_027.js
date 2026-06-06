const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.POSTGRES_URL_NON_POOLING,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to remote DB');
    
    const query = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'migrations', '027_add_rejection_reason.sql'), 'utf8');
    
    await client.query(query);
    console.log('Successfully applied 027_add_rejection_reason.sql to remote DB');

    await client.query("INSERT INTO supabase_migrations.schema_migrations (version) VALUES ('027') ON CONFLICT DO NOTHING;");
    console.log('Updated schema_migrations table!');
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
