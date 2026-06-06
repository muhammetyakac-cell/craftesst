const http = require('http');

async function runTests() {
  require('dotenv').config({ path: '.env.local' });
  const cronSecret = process.env.CRON_SECRET;
  
  if (!cronSecret) {
    console.error('❌ Test iptal: .env.local dosyasında CRON_SECRET bulunamadı.');
    process.exit(1);
  }

  const baseUrl = 'http://localhost:3000/api/cron';
  console.log(`\n🔍 Testler başlıyor. Cron Secret: ${cronSecret.substring(0, 5)}***`);

  let allPassed = true;

  // 1. Test: Secret olmadan erişim yasaklanmalı
  console.log('\nTest 1: Kimlik doğrulamasız istek');
  try {
    const res = await fetch(`${baseUrl}?task=distribute-weekly-tokens`);
    if (res.status === 401) {
      console.log('✅ PASS: Kimlik doğrulamasız erişim beklendiği gibi reddedildi (401)');
    } else {
      console.log(`❌ FAIL: Beklenen durum 401, Alınan durum ${res.status}`);
      allPassed = false;
    }
  } catch (error) {
    console.error('❌ FAIL: Sunucuya ulaşılamıyor. Uygulamanın çalıştığından emin misiniz? (npm run dev)');
    allPassed = false;
  }

  // 2. Test: Query param ile gelen secret reddedilmeli
  console.log('\nTest 2: Query parametresi ile eski yöntem istek');
  try {
    const res = await fetch(`${baseUrl}?task=distribute-weekly-tokens&secret=${cronSecret}`);
    if (res.status === 401) {
      console.log('✅ PASS: Query string ile gönderilen secret beklendiği gibi reddedildi (401)');
    } else {
      console.log(`❌ FAIL: Query string secret halen kabul ediliyor! Durum: ${res.status}`);
      allPassed = false;
    }
  } catch (error) {
    console.error('❌ FAIL: İstek başarısız oldu.', error);
    allPassed = false;
  }

  // 3. Test: Header ile gelen secret kabul edilmeli
  console.log('\nTest 3: Authorization Header ile istek');
  try {
    const res = await fetch(`${baseUrl}?task=test-invalid-task`, {
      headers: {
        'Authorization': `Bearer ${cronSecret}`
      }
    });
    
    // Geçersiz task gönderiyoruz ki token dağıtımı çalışmasın, ama auth'u geçmeli
    if (res.status === 200 || res.status === 400 || res.status === 500) {
      // 401 OLMAMASI auth'un başarılı olduğunu gösterir
      console.log(`✅ PASS: Header tabanlı kimlik doğrulama başarılı oldu. (Sunucu yanıtı: ${res.status})`);
    } else if (res.status === 401) {
      console.log('❌ FAIL: Header tabanlı kimlik doğrulama reddedildi (401)');
      allPassed = false;
    }
  } catch (error) {
    console.error('❌ FAIL: İstek başarısız oldu.', error);
    allPassed = false;
  }

  console.log('\n----------------------------------------');
  if (allPassed) {
    console.log('🎉 TÜM TESTLER BAŞARIYLA GEÇTİ! Cron Endpoint Güvende.');
  } else {
    console.log('⚠️ BAZI TESTLER BAŞARISIZ OLDU. Lütfen çıktıları kontrol edin.');
  }
}

runTests();
