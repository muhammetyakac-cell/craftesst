const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Read the connection string from .env.local
const envContent = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf8');
const match = envContent.match(/POSTGRES_URL_NON_POOLING="([^"]+)"/);
if (!match) {
  console.error("Could not find POSTGRES_URL_NON_POOLING in .env.local");
  process.exit(1);
}

const connectionString = match[1];
console.log("Connecting to remote database...");

// Manual parsing to prevent pg from overriding SSL options from URL parameters
const matchUrl = connectionString.match(/postgres:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/);
if (!matchUrl) {
  console.error("Invalid database URL format");
  process.exit(1);
}
const [_, user, password, host, port, database] = matchUrl;

const client = new Client({
  user: decodeURIComponent(user),
  password: decodeURIComponent(password),
  host,
  port: parseInt(port),
  database,
  ssl: {
    rejectUnauthorized: false
  }
});

async function main() {
  await client.connect();
  console.log("Connected successfully. Reading migration file...");
  
  const migrationPath = path.join(__dirname, '../supabase/migrations/014_categories_packages_rls_and_admin.sql');
  const sql = fs.readFileSync(migrationPath, 'utf8');
  
  console.log("Executing SQL...");
  await client.query(sql);
  
  console.log("Migration executed successfully!");
  await client.end();
}

main().catch(err => {
  console.error("Error running migration:", err);
  client.end();
  process.exit(1);
});
