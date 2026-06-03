# CraftMatch — Fonksiyonel Eksiklik Raporu

> Tarih: 2026-06-02 | Stack: Next.js App Router, Supabase, Stripe, Resend, next-intl

---

## KRİTİK EKSİKLİKLER

### 1. Stripe Webhook — Tamamen Boş
**Dosya:** `src/app/api/webhooks/stripe/route.ts`

Dosya yalnızca `return new Response('OK')` döndürüyor. Şu an hiçbir ödeme işlenmiyor.

Eksikler:
- `checkout.session.completed` event'i yakalanmıyor
- `token_transactions` tablosuna PURCHASE kaydı eklenmiyor
- `professionals.token_balance` güncellenmiyor
- Stripe webhook signature doğrulaması (`stripe.webhooks.constructEvent`) yok
- İdempotency kontrolü yok

---

### 2. Wallet "Satın Al" Butonu — Bağlantısız
**Dosya:** `src/app/[locale]/(professional)/wallet/page.tsx`

Token paketleri listeleniyor ve her paket için "Satın Al" butonu render ediliyor, fakat butona hiçbir `onClick` handler veya server action bağlı değil. `stripe` ve `@stripe/stripe-js` paketleri yüklü; Stripe Checkout Session başlatan kod hiç yazılmamış.

---

### 3. Cron: `expire-tokens` — Tamamen Boş
**Dosya:** `src/app/api/cron/expire-tokens/route.ts`

Yalnızca `return new Response('OK')`. `expires_at` süresi geçmiş `token_transactions` kayıtları expire edilmiyor, professional `token_balance` düşürülmüyor.

---

### 4. Cron: `expire-jobs` — Tamamen Boş
**Dosya:** `src/app/api/cron/expire-jobs/route.ts`

Yalnızca `return new Response('OK')`. Süresi dolan (ör. 30+ günlük) OPEN `job_requests` EXPIRED statüsüne çekilmiyor.

---

## YÜKSEK ÖNCELIKLI EKSİKLİKLER

### 5. Cron: `weekly-digest` — Tamamen Boş
**Dosya:** `src/app/api/cron/weekly-digest/route.ts`

Yalnızca `return new Response('OK')`. Ustaları o haftaki yeni iş taleplerinden haberdar eden haftalık özet maili gönderilemiyor.

---

### 6. Şifre Sıfırlama — Hiç Yok
Login sayfalarında "Şifremi unuttum" linki veya password reset akışı yok. Supabase Auth bunu destekliyor ancak hiç implement edilmemiş.

---

### 7. Teklif Geri Çekme — Eksik
`proposals` tablosunda `WITHDRAWN` statüsü tanımlı ve `proposalStatusColors` içinde rengi var, fakat:
- `withdrawProposal` server action yok
- Usta proposals sayfasında "Teklifi Geri Çek" butonu yok

---

### 8. Feed Filtreleme — Eksik
`/feed` sayfasında tüm OPEN `job_requests` listeleniyor:
- Ustanın seçili kategorilerine göre filtreleme yok
- Şehir/posta kodu bazlı filtreleme yok
- Ustanın daha önce token harcadığı (açtığı) ilanlar özel işaretlenmiyor

---

## ORTA ÖNCELIKLI EKSİKLİKLER

### 9. i18n (Çok Dil) — Yarım
`next-intl v4.13.0` kurulu ancak:
- `messages/` klasörü ve locale mesaj dosyaları (`nl.json`, `fr.json`, `tr.json`) yok
- `i18n/request.ts` konfigürasyonu bulunamadı
- Tüm sayfalar (login, signup, jobs, feed, admin...) Türkçe hardcoded
- Yalnızca landing page kısmi (manuel obje ile) çeviri içeriyor

---

### 10. Müşteri Telefon Numarası — Hardcoded Placeholder
**Dosya:** `src/app/actions/proposals.ts` (`acceptProposal` action)

```typescript
customerPhone: 'E-posta üzerinden ulaşabilirsiniz',
```

`profiles` tablosunda müşteri telefon numarası alanı yok; usta teklifi kabul edildiğinde müşterinin telefon numarası iletilemiyor.

---

### 11. `completed_jobs` Sayacı — Güncellenmiyor
**Dosya:** `completeJobAndLeaveReview` action

`profile/[slug]/page.tsx` içinde `pro.completed_jobs` gösteriliyor, fakat iş tamamlandığında bu sayaç artırılmıyor. `submit_review_and_update_stats` RPC'nin bu alanı güncelleyip güncellemediği doğrulanmalı.

---

### 12. Eksik E-posta Senaryoları
Mevcut e-postalar: usta onayı, yeni teklif bildirimi (müşteriye), teklif kabul (ustaya).

Eksik:
- Müşteri teklifi **reddettiğinde** ustaya bildirim
- Token bakiyesi kritik seviyeye düştüğünde uyarı
- Haftalık digest (cron'da tanımlı, gövde boş — bkz. madde 5)

---

### 13. Profesyonel Reddetme — Hard Delete (Tasarım Sorunu)
**Dosya:** `src/app/actions/admin.ts` (`rejectProfessional`)

Red işleminde professional kaydı tamamen **siliniyor**. Bunun yerine `status: 'REJECTED'` veya `is_rejected: true` gibi bir soft delete yapılmalı; red gerekçesi kaydedilebilmeli ve kişi tekrar kayıt olmaya çalışırsa tespit edilebilmeli.

---

## DÜŞÜK ÖNCELIKLI EKSİKLİKLER

### 14. Arama Sayfası — Sadece Redirect
**Dosya:** `src/app/[locale]/search/page.tsx`

Gerçek bir arama yapmıyor; query parameter'ı ile `/jobs/new` sayfasına yönlendiriyor. Professional arama, konum filtresi, kategori bazlı arama gibi özellikler yok.

### 15. Upload API Route — Boş
**Dosya:** `src/app/api/upload/route.ts`

Yalnızca `return new Response('OK')`. Dosya yükleme client-side Supabase Storage ile yapılıyor; bu route gereksiz olabilir veya server-side validasyon burada yapılmalıydı.

### 16. Admin Layout Kimlik Doğrulama — Kontrol Edilmeli
Admin sayfaları sayfa bazında koruma içeriyor ancak merkezi bir middleware koruması (`middleware.ts` veya admin layout auth guard) doğrulanmalı.

---

## ÖZET TABLO

| Öncelik | Alan | Dosya / Konum |
|---------|------|---------------|
| KRİTİK | Stripe Webhook boş | `api/webhooks/stripe/route.ts` |
| KRİTİK | Wallet "Satın Al" bağlantısız | `(professional)/wallet/page.tsx` |
| KRİTİK | Cron: expire-tokens boş | `api/cron/expire-tokens/route.ts` |
| KRİTİK | Cron: expire-jobs boş | `api/cron/expire-jobs/route.ts` |
| YÜKSEK | Cron: weekly-digest boş | `api/cron/weekly-digest/route.ts` |
| YÜKSEK | Şifre sıfırlama akışı yok | Login sayfaları |
| YÜKSEK | Teklif geri çekme yok | `actions/proposals.ts` |
| YÜKSEK | Feed filtreleme yok | `(professional)/feed/page.tsx` |
| ORTA | i18n mesaj dosyaları yok | `messages/` klasörü |
| ORTA | Müşteri telefonu hardcoded | `actions/proposals.ts` |
| ORTA | `completed_jobs` artırılmıyor | `completeJobAndLeaveReview` |
| ORTA | Teklif red maili yok | `lib/mail.ts` |
| ORTA | Professional hard delete | `actions/admin.ts` |
| DÜŞÜK | Arama sayfası sadece redirect | `search/page.tsx` |
| DÜŞÜK | Upload route boş | `api/upload/route.ts` |
| DÜŞÜK | Admin layout auth kontrolü | `(admin)/admin/layout.tsx` |
