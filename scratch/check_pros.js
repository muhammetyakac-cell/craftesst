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
const client = new Client({
  connectionString,
});

async function run() {
  try {
    await client.connect();
    console.log("Connected successfully!");

    const res = await client.query(`
      SELECT p.id, p.display_name, p.is_active, p.created_at, pr.email, pr.role
      FROM public.professionals p
      LEFT JOIN public.profiles pr ON pr.id = p.user_id
    `);
    
    console.log("Professionals in DB:");
    console.table(res.rows);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.end();
  }
}

run();
