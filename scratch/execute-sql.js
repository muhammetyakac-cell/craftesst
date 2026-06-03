const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// We load the POSTGRES_URL from .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const match = envContent.match(/POSTGRES_URL="([^"]+)"/);

if (!match) {
  console.error("POSTGRES_URL not found in .env.local");
  process.exit(1);
}

const connectionString = match[1];

const sqlPath = path.join(__dirname, '..', 'supabase', 'migrations', '008_reviews_and_ratings.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

async function run() {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    await client.connect();
    console.log("Connected to Supabase Postgres.");
    
    // We execute the migration SQL
    await client.query(sql);
    console.log("Migration 005_fix_rls_policies.sql successfully applied!");
  } catch (err) {
    console.error("Failed to run SQL migration:", err);
  } finally {
    await client.end();
  }
}

run();
