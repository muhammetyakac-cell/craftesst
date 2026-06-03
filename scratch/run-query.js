const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const match = envContent.match(/POSTGRES_URL="([^"]+)"/);

if (!match) {
  console.error("POSTGRES_URL not found in .env.local");
  process.exit(1);
}

const connectionString = match[1];

async function run() {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  const client = new Client({
    connectionString: connectionString,
  });

  const query = process.argv[2] || "SELECT prosrc FROM pg_proc WHERE proname = 'handle_new_user';";
  
  try {
    await client.connect();
    const res = await client.query(query);
    console.log("Query Result:");
    console.log(JSON.stringify(res.rows, null, 2));
  } catch (err) {
    console.error("Query failed:", err);
  } finally {
    await client.end();
  }
}

run();
