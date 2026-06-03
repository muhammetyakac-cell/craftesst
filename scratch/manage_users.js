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

// Komut satırı argümanları
const action = process.argv[2]; // 'list' veya 'make-admin'
const emailArg = process.argv[3];

async function run() {
  try {
    await client.connect();
    
    if (action === 'make-admin') {
      if (!emailArg) {
        console.error("Lütfen admin yapılacak e-posta adresini girin: node manage_users.js make-admin ornek@email.com");
        return;
      }
      console.log(`E-posta: ${emailArg} hesabı ADMIN yapılıyor...`);
      const res = await client.query(
        "UPDATE public.profiles SET role = 'ADMIN' WHERE email = $1 RETURNING id, email, role",
        [emailArg.trim()]
      );
      if (res.rowCount > 0) {
        console.log("Başarılı! Kullanıcı rolü güncellendi:", res.rows[0]);
      } else {
        console.error("Hata: Bu e-posta adresine ait bir profil bulunamadı. Önce sisteme kaydolduğundan emin olun.");
      }
    } else {
      // Default: List users
      console.log("Kayıtlı kullanıcı profilleri:");
      const res = await client.query("SELECT id, email, full_name, role, created_at FROM public.profiles ORDER BY created_at DESC");
      console.table(res.rows);
    }
  } catch (err) {
    console.error("Hata:", err);
  } finally {
    await client.end();
  }
}

run();
