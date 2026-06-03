const { Client } = require('pg');
const fs = require('fs');

async function runMigration() {
  const connectionString = "postgres://postgres.tpmtvsoqtljpaihygyct:Mami%40%40%402812@aws-1-eu-central-2.pooler.supabase.com:5432/postgres?sslmode=require";
  const client = new Client({ 
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log("Connected to database.");
    
    const sql = fs.readFileSync('c:/Users/Deniz/Desktop/Projeler/craftmatch.be/supabase/migrations/018_fix_recursion.sql', 'utf8');
    
    await client.query(sql);
    console.log("Migration executed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await client.end();
  }
}

runMigration();
