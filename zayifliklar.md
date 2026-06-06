# CraftMatch.be — Zayıflıklar ve Eksiklikler Raporu

> Tarih: 2026-06-03 | Stack: Next.js 16.2 (App Router), React 19, Supabase SSR, Tailwind v4, shadcn/ui (Base UI nova), Stripe, Resend, next-intl, Framer Motion

Bu rapor, CraftMatch platformunun kod tabanı (`src/`, `supabase/`, `proxy.ts`, `next.config.ts`) ve yapılandırma dosyaları incelenerek tespit edilen zayıflıkları öncelik sırasına göre belgelemektedir.

---

## 🚨 KRİTİK SEVİYE EKSİKLİKLER (Production Blockers)

### 1. Stripe Webhook Tamamen Boş

**Dosya:** `src/app/api/webhooks/stripe/route.ts`

```ts
export async function GET() { return new Response('OK'); }
```

Route sadece `OK` döndürüyor. Şu an **hiçbir ödeme işlenmiyor**.

Eksik olan parçalar:
- `checkout.session.completed` event'i yakalanmıyor
- `token_transactions` tablosuna `PURCHASE` kaydı eklenmiyor
- `professionals.token_balance` güncellenmiyor
- Stripe webhook signature doğrulaması (`stripe.webhooks.constructEvent`) yok
- Idempotency kontrolü yok (aynı event iki kez işlenirse çift bakiye riski)
- `STRIPE_WEBHOOK_SECRET` env variable kontrolü yok

**Etki:** Ödeme altyapısı tamamen kırık. Para kabul edilemez.

---

### 2. Wallet "Satın Al" Butonu Bağlantısız

**Dosya:** `src/app/[locale]/(professional)/wallet/page.tsx`

Token paketleri listeleniyor, her paket için "Satın Al" butonu render ediliyor, fakat butonların `onClick` handler'ı veya bağlı olduğu server action **yok**. `stripe` ve `@stripe/stripe-js` paketleri `package.json`'da yüklü olmasına rağmen Stripe Checkout Session başlatan kod hiç yazılmamış.

**Etki:** Gelir akışı pasif. Müşteri token satın alamaz.

---

### 3. Middleware (proxy.ts) Auth Koruması Yok

**Dosya:** `src/proxy.ts:8`

```ts
const protectedPaths = ['/jobs', '/feed', '/wallet', '/proposals', '/settings', '/admin']
```

`protectedPaths` sabiti tanımlı fakat fonksiyon içinde **hiçbir yerde kullanılmıyor**. `/jobs`, `/feed`, `/wallet`, `/admin` gibi hassas rotalara kimlik doğrulama olmadan erişim sağlanabiliyor.

Sayfa bazlı kontroller (örn. `admin/layout.tsx` içindeki `useEffect` ile admin kontrolü) mevcut, ancak:
- Bunlar client-side yapıldığı için sayfa kısa süreliğine "unauthorized" içerik gösterebiliyor (FOUC benzeri).
- Server-side redirect yok; sayfa yüklenir, ardından client `router.push` ile login'e atar.
- Hassas veriler SSR response'unda dönebiliyor.

**Etki:** Güvenlik açığı. Middleware seviyesinde merkezi koruma şart.

---

### 4. proxy.ts Session Yenileme Eksik

**Dosya:** `src/proxy.ts:52-58`

Yorumda da belirtildiği gibi `getUser()` çağrılmıyor; sadece cookie'ler forward ediliyor. Supabase'in SSR middleware pattern'i tam uygulanmamış. Bu durum session cookie'lerinin doğru yenilenmemesine, uzun süreli oturumlarda kullanıcının düşmesine yol açabilir.

---

### 5. Dead / Çelişkili API Route'ları

Birden fazla API route dosyası `return new Response('OK')` ile stub edilmiş:

| Dosya | Durum | Gerçek Mantık |
|---|---|---|
| `src/app/api/webhooks/stripe/route.ts` | Stub | Yok (Kritik — madde 1) |
| `src/app/api/cron/expire-tokens/route.ts` | Stub | `api/cron/route.ts` içinde (task=...) |
| `src/app/api/cron/expire-jobs/route.ts` | Stub | `api/cron/route.ts` içinde |
| `src/app/api/cron/weekly-digest/route.ts` | Stub | `api/cron/route.ts` içinde |
| `src/app/api/upload/route.ts` | Stub | Client-side Supabase Storage kullanılıyor, bu route gereksiz |
| `src/app/api/auth/callback/route.ts` | Stub | OAuth (Google, Apple, Facebook) callback'i yok |

`/api/cron` klasöründeki üç stub ile merkezi `/api/cron/route.ts` çelişiyor. Geliştirici hangi dosyanın aktif olduğunu bilemiyor.

**Etki:** Bakım zorluğu, yanıltıcı kod tabanı, OAuth akışı kırık.

---

## 🟠 ORTA SEVİYE EKSİKLİKLER

### 6. Test Altyapısı Yok

- `package.json`'da `test` script yok
- vitest, jest, playwright gibi framework'ler kurulu değil
- `src/` altında `.test.ts`, `.spec.ts` veya `__tests__` klasörü sıfır
- 10KB+ server action kodu, 24 SQL migration, çok sayıda RPC fonksiyonu — hiçbiri test edilmiyor

**Etki:** Refactor güvensiz, RLS politikaları regression'a açık, business logic (token harcama, teklif kabul/red) test edilmiyor.

---

### 7. App Router Boundary Dosyaları Eksik

| Dosya | Adet | Etki |
|---|---|---|
| `loading.tsx` | 0 | Yavaş veri çekimlerinde blank flash, layout shift |
| `error.tsx` | 0 | Component crash'lerinde tüm sayfa bozulur, root'a düşer |
| `not-found.tsx` | 0 | 404'te default Next.js sayfası gösterilir |

Bu üç dosya App Router'ın temel sözleşmesinin parçası; hepsi `src/app/[locale]/` ağacında ve route group'larında eksik.

**Etki:** Kötü UX (yükleme durumları, hata yönetimi, özel 404).

---

### 8. Arama Sayfası Sahte

**Dosya:** `src/app/[locale]/search/page.tsx`

Sadece `/jobs/new`'e redirect ediyor:

```tsx
router.replace(`/${locale}/jobs/new${query ? `?${query}` : ''}`)
```

Gerçek bir arama motoru yok:
- Usta arama yok
- Kategori bazlı filtreleme yok
- Konum (şehir/postal code) filtresi yok
- Full-text search yok
- Sıralama (puan, fiyat, mesafe) yok

**Etki:** `Search` linkine tıklayan kullanıcı (örn. navbar'dan) iş ilanı oluşturma sayfasına yönlendirilir. Bumerang.

---

### 9. Müşteri Telefon Numarası Hardcoded

**Dosya:** `src/app/actions/proposals.ts:90`

```ts
customerPhone: 'E-posta üzerinden ulaşabilirsiniz',
```

Migration `018_customer_phone.sql` ile `profiles` tablosuna `phone` alanı eklendiği halde, `acceptProposal` action'ı bu alanı kullanmıyor, placeholder metin gönderiyor.

**Etki:** Teklif kabul edildiğinde usta müşteriyi arayamıyor. İşin başlaması gecikir, "disintermediation" riski artar (WhatsApp üzerinden anlaşma).

---

### 10. `completed_jobs` Sayacı Güncellenmiyor

**Dosya:** `src/app/[locale]/(shared)/profile/[slug]/page.tsx` ve `completeJobAndLeaveReview` action

`profile/[slug]` sayfasında `pro.completed_jobs` gösteriliyor, fakat `completeJobAndLeaveReview` çağrıldığında bu sayaç artırılmıyor. Migration `021_advanced_cron_and_stats.sql` ile bu alan eklendi mi, RPC `submit_review_and_update_stats` güncelliyor mu — belirsiz.

**Etki:** Usta profili yanlış/tutarsız veri gösterir. Sosyal kanıt zayıflar.

---

### 11. Profesyonel Reddetme → Hard Delete

**Dosya:** `src/app/actions/admin.ts:97-107`

```ts
const { error: deleteError } = await supabase
  .from('professionals')
  .delete()
  .eq('id', professionalId)
```

`rejectProfessional(professionalId, reason)` fonksiyonu `reason` parametresini **alıyor ama kullanmıyor**, profesyonel kaydını **tamamen siliyor**.

Beklenen davranış:
- `status: 'REJECTED'` veya `is_rejected: true` ile soft delete
- Red gerekçesinin `rejection_reason` alanına kaydedilmesi
- Red edilen kişinin aynı e-posta ile tekrar kayıt olmasının tespit edilebilmesi

**Etki:** Operasyonel veri kaybı, suiistimal kapısı, denetim izi yok.

---

### 12. Tip Güvensizliği Yaygın

**Örnekler:** `src/app/actions/proposals.ts:68-82`, `src/app/actions/admin.ts:67-69`

```ts
const professionalsObj: any = Array.isArray(proposalData?.professionals)
  ? proposalData.professionals[0]
  : proposalData?.professionals
```

Supabase join sonuçlarını normalleştirmek için `Array.isArray` + `as any` workaround'ları. Tekrarlayan pattern:
- `as any` cast'ler
- Manuel Array/Object unwrap
- Tip tanımsız dönüş değerleri

Daha sağlam yaklaşım: `SupabaseClient['from']` generic'leri veya tip kütüphanesi (örn. `supabase-js` v2 typegen) ile her sorguya açık tip vermek.

**Etki:** IDE desteği zayıf, refactor riski yüksek, runtime hataları type-check sırasında yakalanmıyor.

---

### 13. next-intl Yüklü Ama Kullanılmıyor

**Dosyalar:** `package.json:24`, `src/lib/i18n.ts`, `src/i18n/messages/*.json`

- `package.json`'da `next-intl: ^4.13.0` var
- Ancak `i18n/request.ts` config yok
- `src/i18n/messages/` next-intl'in beklediği konumda değil
- Bunun yerine **kendi basit sözlük sistemi** yazılmış (`getTranslator` fonksiyonu)
- Pluralization, ICU format, RTL desteği yok
- next-intl'in sayfa başına namespace özelliği kullanılmıyor

**Etki:** Bundle boyutu artar (~50KB+ gereksiz), gelecekteki i18n geliştirmeleri çetrefil olur, iki paralel çözüm sürdürülebilir değil.

---

### 14. lucide-react Sürümü Şüpheli

**Dosya:** `package.json:22`

```json
"lucide-react": "^1.17.0"
```

Gerçek `lucide-react` paketi 2026'da 0.4xx sürümündedir. `1.17.0` ya eski major fork ya da hatalı sürüm kaydı. Bu sürümün modern API'si (örn. `size-*` Tailwind class'ları) mevcut `button.tsx`'te kullanılıyor; uyumluluk riski.

**Etki:** Build sırasında sorun çıkabilir, sürdürülebilirlik şüpheli.

---

### 15. Debug Endpoint Production'da Açık

**Dosya:** `src/app/api/debug-auth/route.ts`

```ts
return NextResponse.json({
  user: user ? user.id : null,
  userError,
  profile,
  profileError
})
```

Login olan kullanıcının ID'si ve role bilgisi auth olmadan döndürüyor. Development'ta faydalı olabilir ancak production'da bilgi sızıntısı riski.

**Etki:** Orta seviye bilgi sızıntısı, attack surface genişliyor.

---

## 🟡 DÜŞÜK SEVİYE EKSİKLİKLER

### 16. README Default Şablon

**Dosya:** `README.md`

`create-next-app` tarafından üretilen metin kalmış (`Geist`, `Vercel` font tanıtımı, vs.). Proje hakkında:
- Kurulum adımları
- Environment değişkenleri listesi
- Mimari açıklama
- Supabase migration çalıştırma

Yok.

**Etki:** Yeni geliştirici onboarding zorlaşır.

---

### 17. Dokümantasyon Dağınık ve Güncel Değil

Kök dizinde 4 büyük .md dosyası var:
- `altyapi.md` (152 satır)
- `fonksiyonel.md` (155 satır)
- `tasarim.md` (455 satır)
- `yapilacaklar.md` (102 satır)
- `PLAN.md` (~48KB, 1.400+ satır)

Sorunlar:
- `fonksiyonel.md` "i18n mesaj dosyaları yok" diyor, **mevcut** (`src/i18n/messages/{tr,en,fr,nl}.json`).
- Hangi dosya "source of truth" belirsiz.
- Tarihler yok, status (✅/⬜) tutulmuyor.
- AGENTS.md'de "This is NOT the Next.js you know" uyarısı var; bu kurala dokümanlarda referans yok.

**Etki:** Bilgi dağınıklığı, yanlış aksiyon alınması.

---

### 18. Public'te Kullanılmayan Next.js Şablon SVG'leri

**Klasör:** `public/`

- `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`

Kullanımda olanlar: `images/customer_auth_bg.png`, `images/hero_background.png`, `images/join_pro.png`, `images/pro_auth_bg.png`, `images/simplify_life.png`.

Kullanılmayan 5 SVG, deploy bundle'ında gereksiz yer kaplıyor (toplam ~3KB).

---

### 19. Global Hata Loglama / Sentry Yok

- `package.json`'da `@sentry/*` yok
- `lib/error-logger.ts` yok
- Server action'larda `console.error` ile sınırlı loglama (admin.ts:75, proposals.ts:94, tokens.ts:136)
- Frontend'de `error.tsx` boundary olmadığı için hatalar tamamen kayboluyor

**Etki:** Production'da hata ayıklama zor, kullanıcı hataları sessizce yutuluyor.

---

### 20. i18n Locale Tespiti Default=tr Sabit

**Dosya:** `src/proxy.ts:5`

```ts
const defaultLocale = 'tr'
```

`Accept-Language` header'ına göre otomatik tespit yapılmıyor. Belçika pazarı hedefleniyor (`.be` domain) fakat tüm misafirler Türkçe'ye yönlendiriliyor. Hollandaca (`nl`) ve Fransızca (`fr`) ana dil olan kullanıcılar için kötü ilk izlenim.

**Etki:** Belçika'da NL/FR konuşanların %60+'ı ilk ziyarette Türkçe arayüz görüyor, muhtemelen çıkış oranı artar.

---

### 21. Veritabanı Şemasında Yumuşak Silme (Soft Delete) Yapısı Eksik

- `rejectProfessional` hard delete yapıyor (madde 11).
- `deleteJobRequest` (admin) hard delete.
- `deleteReview` (admin) hard delete.
- `professionals` ve `job_requests` tablolarında `deleted_at` kolonu yok.

**Etki:** Geri alma (undo) imkânsız, analytics zor, GDPR "right to erasure" ile çelişen durumlar oluşabilir.

---

### 22. Server Action'larda Transaction Güvenliği Yok

**Örnekler:**
- `admin.ts:40-58` — `approveProfessional`: token insert + balance update **iki ayrı sorgu**, atomik değil. Arada hata olursa bakiye yanlış kalır.
- `admin.ts:202-259` — `adjustProfessionalTokens`: aynı sorun.
- `tokens.ts:49-54` — `spendTokenToUnlock`: RPC kullanıyor ✅ (iyi).

Bunun yerine her durumda Postgres RPC fonksiyonu (örn. `spend_token_and_unlock`) kullanılmalı veya Supabase transaction'ları tercih edilmeli.

**Etki:** Veri tutarsızlığı, yarış koşulları (race conditions).

---

### 23. Image Upload'da Virüs / MIME Tipi Kontrolü Yok

`lib/image-compress.ts` client-side sıkıştırma yapıyor, ancak:
- Server-side MIME doğrulaması yok
- Magic number kontrolü yok
- Dosya boyutu limiti Supabase Storage RLS ile mi, yoksa client'ta mı kontrol ediliyor belirsiz
- EXIF metadata temizleme yok (kişisel konum verisi sızabilir)

**Etki:** Düşük-orta güvenlik riski, gizlilik açığı (EXIF GPS).

---

## 📊 Öncelik Özet Tablosu

| # | Öncelik | Konu | Dosya / Konum |
|---|---|---|---|
| 1 | KRİTİK | Stripe webhook boş | `api/webhooks/stripe/route.ts` |
| 2 | KRİTİK | Wallet "Satın Al" bağlantısız | `(professional)/wallet/page.tsx` |
| 3 | KRİTİK | Middleware auth guard yok | `proxy.ts` |
| 4 | KRİTİK | proxy.ts session yenileme eksik | `proxy.ts:52-58` |
| 5 | KRİTİK | Dead API stub'ları | `api/cron/*`, `api/upload`, `api/auth/callback` |
| 6 | ORTA | Test altyapısı sıfır | (yok) |
| 7 | ORTA | loading.tsx / error.tsx / not-found.tsx yok | `app/[locale]/` ağacı |
| 8 | ORTA | Arama sayfası sahte redirect | `search/page.tsx` |
| 9 | ORTA | Müşteri telefonu hardcoded | `actions/proposals.ts:90` |
| 10 | ORTA | completed_jobs artırılmıyor | `completeJobAndLeaveReview` |
| 11 | ORTA | Profesyonel reddetme hard delete | `actions/admin.ts:97-107` |
| 12 | ORTA | Tip güvensizliği (`as any`) | `actions/proposals.ts`, `actions/admin.ts` |
| 13 | ORTA | next-intl yüklü ama kullanılmıyor | `package.json`, `lib/i18n.ts` |
| 14 | ORTA | lucide-react sürümü şüpheli | `package.json:22` |
| 15 | ORTA | debug-auth production'da açık | `api/debug-auth/route.ts` |
| 16 | DÜŞÜK | README default şablon | `README.md` |
| 17 | DÜŞÜK | Dokümantasyon dağınık, güncel değil | kök dizin .md'ler |
| 18 | DÜŞÜK | Public'te kullanılmayan SVG'ler | `public/*.svg` |
| 19 | DÜŞÜK | Sentry / global error logger yok | (yok) |
| 20 | DÜŞÜK | Locale tespiti default=tr | `proxy.ts:5` |
| 21 | DÜŞÜK | Soft delete altyapısı yok | SQL şema |
| 22 | DÜŞÜK | Server action transaction güvensizliği | `actions/admin.ts`, `actions/proposals.ts` |
| 23 | DÜŞÜK | Upload'da MIME/EXIF kontrolü yok | `lib/image-compress.ts` |

---

## 🛠️ Önerilen Aksiyon Sırası

### Faz 1 — Acil (Para & Güvenlik)
1. Stripe webhook'u implemente et
2. Wallet → Stripe Checkout session action
3. proxy.ts'e auth guard ekle (`protectedPaths` kullan)
4. proxy.ts session yenileme düzelt
5. Dead API stub'larını sil veya doldur

### Faz 2 — Stabilizasyon (1-2 hafta)
6. Vitest kur, kritik server action'lar + RPC'ler için test yaz
7. loading.tsx / error.tsx / not-found.tsx ekle
8. Müşteri telefonu, completed_jobs, hard delete düzeltmeleri
9. `/api/debug-auth` production guard

### Faz 3 — Teknik Borç (1 ay+)
10. Tip güvenliği (Supabase typegen veya zod ile)
11. next-intl ya da custom i18n seç, diğerini kaldır
12. Server action'ları RPC transaction'a taşı
13. lucide-react sürüm doğrulaması
14. Global error logger (Sentry veya lib/error-logger.ts)
15. Soft delete şema altyapısı
16. Dokümantasyon konsolidasyonu
