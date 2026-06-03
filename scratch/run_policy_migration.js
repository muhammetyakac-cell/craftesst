const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Read .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

// Parse POSTGRES_URL
const postgresUrlMatch = envContent.match(/POSTGRES_URL="([^"]+)"/);
if (!postgresUrlMatch) {
  console.error("POSTGRES_URL not found in .env.local");
  process.exit(1);
}

const connectionString = postgresUrlMatch[1];
console.log("Connecting to database...");

const client = new Client({
  connectionString,
});

async function run() {
  try {
    await client.connect();
    console.log("Connected successfully!");

    const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '010_professionals_select_policy.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log("Executing policy migration...");
    await client.query(sql);
    console.log("Policy migration executed successfully!");
  } catch (err) {
    console.error("Error running policy migration:", err);
  } finally {
    await client.end();
  }
}

run();
