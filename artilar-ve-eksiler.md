# CraftMatch.be — Proje Değerlendirmesi (Ödeme Sistemleri Hariç)

> Tarih: 2026-06-04 (güncellendi) | Stack: Next.js 16.2 (App Router), React 19, Supabase (PostgreSQL + Auth + Storage + Realtime), Tailwind CSS v4, shadcn/ui, TypeScript, Framer Motion, Resend, Vitest, Playwright

> **Not:** Ödeme (Stripe) entegrasyonu bu analizde kapsam dışıdır.

> **Bu rapor, kod tabanının doğrudan incelenmesiyle hazırlanmıştır.** Önceki sürümde listelenen bazı eksikler, güncel kodda düzeltilmiş olduğu için bu revizyondan çıkarılmıştır. Düzeltilenlerin listesi için bkz. "DÜZELTİLEN EKSİKLER" bölümü.

---

## ✅ ARTILAR

### 1. Mimari & Teknoloji Seçimi

| # | Artı | Açıklama |
|---|---|---|
| 1.1 | **Next.js 16 + App Router** | Modern, edge-ready, React Server Components ve Streaming destekli. Doğru ve güncel teknoloji seçimi. |
| 1.2 | **Supabase (BaaS)** | PostgreSQL + Auth + Storage + Realtime tek platformda. Ölçeklenebilir, maliyet etkin, yönetimi kolay. |
| 1.3 | **TypeScript** | Tip güvenliği, geliştirici deneyimi, IDE desteği. |
| 1.4 | **Tailwind CSS v4** | Utility-first CSS, OKLCH renk uzayı (HDR uyumlu), dark/light mode CSS variables ile hazır. |
| 1.5 | **shadcn/ui (Base UI Nova)** | Özelleştirilebilir, ağırlık yapmayan, kopyala-yapıştır mantığıyla çalışan komponent sistemi. |
| 1.6 | **Framer Motion** | Sayfa geçişleri, scroll animasyonları, hover efektleri için profesyonel animasyon kütüphanesi. |
| 1.7 | **Custom i18n Sistemi** | `next-intl` yerine geliştirilen, namespace'lere göre anahtarları destekleyen hafif çözüm. `tr/en/nl/fr` için mesaj dosyaları mevcut. |
| 1.8 | **Test Altyapısı Kurulu** | Vitest (unit) + Playwright (e2e) bağımlılıkları yüklü, `npm test` ve `npm run e2e` scriptleri tanımlı. |
| 1.9 | **Tüm Route Groups İçin Boundary Dosyaları** | `(auth)`, `(customer)`, `(professional)`, `(admin)`, `(shared)` route gruplarında `loading.tsx` ve `error.tsx` mevcut. |
| 1.10 | **Merkezi Cron Yönetimi** | `api/cron/route.ts` ile tek bir route'tan `?task=` parametresiyle görev bazlı cron yönetimi. |

### 2. Proje Organizasyonu

| # | Artı | Açıklama |
|---|---|---|
| 2.1 | **Route Groups** | `(auth)`, `(customer)`, `(professional)`, `(admin)`, `(shared)` ile rol bazlı net ayrıştırma. |
| 2.2 | **Server Actions** | 18+ server action ile iş mantığı düzgün soyutlanmış. API katmanı temiz. |
| 2.3 | **Rol Tabanlı Middleware Koruması** | `protectedPaths` + rol-bazlı yönlendirme + `cm-user-role` cookie önbellekleme ile 3 katmanlı auth guard. |
| 2.4 | **25 SQL Migration** | Tüm şema değişiklikleri version-controlled. Trigger ile otomatik profil oluşturma. |

### 3. Mevcut Özellikler (MVP Seviyesinde Çalışıyor)

| # | Özellik | Detay |
|---|---|---|
| 3.1 | **Auth Sistemi** | Email/şifre kayıt-giriş, rol bazlı yönlendirme, cookie ile rol önbellekleme, session yenileme middleware'de. |
| 3.2 | **Admin Paneli** | Dashboard (KPI'lar), profesyonel onay/red + token hediye, belge doğrulama (KBO, BTW, ID, Insurance), token bakiyesi düzenleme, kategori CRUD, iş talebi yönetimi, review moderasyonu, kampanya ayarları. |
| 3.3 | **Müşteri İş Akışı** | İş talebi oluşturma (multi-step form), listeleme + filtre, teklifleri görüntüleme/kabul/red, iş tamamlama + review. |
| 3.4 | **Profesyonel İş Akışı** | İş feed'i (kategori/şehir/urgency/sort filtreleri), token harcayarak müşteri bilgisi açma (RPC ile atomik), teklif gönderme/güncelleme, **teklif geri çekme (withdraw)**, portföy yönetimi. |
| 3.5 | **Cüzdan Sistemi** | Token bakiyesi görüntüleme, işlem geçmişi, paket listeleme (UI hazır). |
| 3.6 | **Bildirim Sistemi** | Veritabanı seviyesinde bildirim altyapısı, bildirim zili bileşeni. |
| 3.7 | **Chat Sistemi** | Supabase Realtime ile gerçek zamanlı mesajlaşma. |
| 3.8 | **Portföy Yönetimi** | Profesyonellerin portföy görseli ekleme/silme, profil sayfasında görüntüleme. |
| 3.9 | **İnceleme (Review)** | İş tamamlama sonrası puanlama ve yorum, istatistik güncelleme RPC'si. |
| 3.10 | **Cron Job'lar** | Token expiry, job expiry, weekly digest, email hatırlatmaları için merkezi cron API'si. |

### 4. Veritabanı & İş Mantığı

| # | Artı | Açıklama |
|---|---|---|
| 4.1 | **Token Sistemi (Pay-per-lead)** | İş modeli doğru kurgulanmış. `spend_token_and_unlock` RPC ile atomik işlem. |
| 4.2 | **RLS Politikaları** | Tüm major tablolarda Row Level Security aktif. Veri sızıntısına karşı önlem. |
| 4.3 | **Trigger ile Otomasyon** | `handle_new_user` trigger'ı ile auth sonrası otomatik profil oluşturma. |
| 4.4 | **RPC Fonksiyonları** | Kritik işlemler (token harcama, review gönderme) PostgreSQL fonksiyonları ile atomic. |
| 4.5 | **Auth Callback Route** | OAuth için callback endpoint'i yapılandırılmış. |

### 5. Çoklu Dil (i18n)

| # | Artı | Açıklama |
|---|---|---|
| 5.1 | **4 Dil Hazırlığı** | Türkçe, İngilizce, Hollandaca, Fransızca mesaj dosyaları (`src/i18n/messages/*.json`). |
| 5.2 | **Namespace Destekli Çeviri** | `t('feed.title')` gibi nokta notasyonlu anahtarlarla organized çeviri dosyaları. |
| 5.3 | **Locale Middleware** | `[locale]` prefix'li URL yapısı ile çoklu dil routing. |

### 6. Test & Diğer İyi Uygulamalar

| # | Artı | Açıklama |
|---|---|---|
| 6.1 | **Test Kurulumu Hazır** | `tests/setup.ts`, `tests/mocks/supabase.ts` ile Vitest konfigürasyonu, `home.test.tsx` örnek testi mevcut. |
| 6.2 | **E2E Test Setup** | Playwright ile `auth.spec.ts` ve `navigation.spec.ts` mevcut. |
| 6.3 | **Güvenlik Header'ları** | `next.config.ts`'de HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy. |
| 6.4 | **E-posta Altyapısı** | Resend ile onboarding, teklif bildirimi, teklif kabul e-postaları. |
| 6.5 | **AGENTS.md** | Yapay zeka asistanları için özel kurallar, Next.js 16 uyarısı. |
| 6.6 | **Erişilebilirlik** | Skip-to-content link, reduced-motion desteği, semantic HTML. |
| 6.7 | **Animasyon Altyapısı** | Merkezi `lib/animation.ts` ile Framer Motion varyantları, CountUp bileşeni. |
| 6.8 | **Dokümantasyon** | 6+ detaylı .md dosyası ile proje analizi ve planlama. |

---

## ❌ EKSİLER

### KRİTİK (Production Blocker)

#### K1. Şifre Sıfırlama Akışı Yok
- Login sayfalarında "Şifremi unuttum" linki yok. Supabase Auth password reset API'si hiç implemente edilmemiş (`grep` ile `forgot|resetPassword|password_reset` arandı, hiçbir eşleşme yok).
- **Etki:** Kullanıcı şifresini unutursa platforma erişemez, destek talebi yağar.

#### K2. RLS Politikaları Doğrulanmıyor
- 5 server action test dosyası ve ~19 test case eklendi (`admin.test.ts`, `proposals.test.ts`, `tokens.test.ts`, `portfolio.test.ts`, `auth.test.ts`).
- `spendTokenToUnlock` için 5 test case mevcut: UNAUTHORIZED, PROFESSIONAL_NOT_ACTIVE, JOB_NOT_AVAILABLE, INSUFFICIENT_TOKENS, alreadyUnlocked, success path.
- `spend_token_and_unlock` RPC çağrısı doğru parametrelerle mock üzerinden doğrulanıyor.
- **Ama hâlâ:** RLS politikaları için hiçbir test yok (Supabase local + pgTAP veya integration test suite gerekli). `rejectProfessional`, `deleteJobRequest`, `deleteReview`, `completeJobAndLeaveReview` ve `submitOrUpdateProposal` için test eklenmedi.
- **Etki:** DB seviyesi güvenlik politikaları regresyona açık, kalan kritik action'lar hâlâ test dışı.

---

### YÜKSEK ÖNCELİKLİ

#### Y1. i18n Kullanımı Yarıda Kalmış
- **Dosya:** `src/lib/i18n.ts`, `src/app/[locale]/**`
- Custom i18n sistemi kurulu ancak tüm sayfalar hâlâ kısmen hardcoded Türkçe içeriyor.
- `getTranslator` tüm locale dosyalarını import-time memory'ye yüklüyor (lazy-loading yok).
- `defaultLocale = 'tr'` (middleware.ts:5) — Belçika için NL/FR olmalı. Accept-Language bazlı otomatik tespit yok.
- **Etki:** Belçika pazarında NL/FR konuşan kullanıcılar Türkçe içerik görür. Dönüşüm oranı düşer.

#### Y2. Profesyonel Reddetme — Hard Delete
- **Dosya:** `src/app/actions/admin.ts:97-107`
- `rejectProfessional` kaydı tamamen siliyor. Red gerekçesi kaydedilmiyor.
- **Etki:** Operasyonel veri kaybı, aynı kişi tekrar kayıt olursa tespit edilemez, denetim izi yok.

#### Y3. Müşteri Telefon Numarası Hardcoded
- **Dosya:** `src/app/actions/proposals.ts:136`
- `customerPhone: 'E-posta üzerinden ulaşabilirsiniz'` — DB'de `profiles.phone` alanı olmasına rağmen kullanılmıyor.
- **Etki:** Usta müşteriyi arayamaz, WhatsApp üzerinden anlaşma riski (disintermediation).

#### Y4. Arama Sayfası Sahte
- **Dosya:** `src/app/[locale]/search/page.tsx`
- Sadece `/jobs/new`'e client-side redirect ediyor. Gerçek arama (usta, kategori, konum, full-text) yok.

#### Y5. completed_jobs Sayacı Güncellenmiyor (DB Seviyesinde Doğrulanmalı)
- **Dosya:** `src/app/actions/reviews.ts`
- `completeJobAndLeaveReview` action'ı `submit_review_and_update_stats` RPC'sini çağırıyor; bu RPC'nin `professionals.completed_jobs` alanını güncelleyip güncellemediği migration dosyasında doğrulanmalı. Action tarafında sayaç artırma kodu yok.

---

### ORTA ÖNCELİKLİ

#### O1. Tip Güvensizliği — `Database = any`
- **Dosya:** `src/types/supabase.ts:1` → `export type Database = any;`
- Supabase typegen çalıştırılmamış. Tüm DB sorguları tip güvenliğinden yoksun.
- **Örnekler:** `proposals.ts:114-128`, `admin.ts:67-69` — `Array.isArray` + `as any` workaround'ları.
- **Etki:** IDE desteği zayıf, refactor riski yüksek, runtime hataları yakalanamaz.

#### O2. Server Action'larda Transaction Güvensizliği
- `approveProfessional` (admin.ts:40-58) ve `adjustProfessionalTokens` (admin.ts:202-258) — token insert + balance update iki ayrı sorgu, atomik değil.
- `spendTokenToUnlock` RPC kullanıyor (iyi) — diğerleri de buna çekilmeli.
- **Etki:** Race condition durumunda veri tutarsızlığı.

#### O3. Soft Delete Altyapısı Yok
- `rejectProfessional`, `deleteJobRequest`, `deleteReview` — hepsi hard delete.
- Tablolarda `deleted_at` kolonu yok.
- **Etki:** Geri alma imkânsız, GDPR uyum riski, analitik zorlaşır.

#### O4. Global Hata Loglama (Sentry) Yok
- `@sentry/*` paketi yok, custom error logger yok.
- Server action'larda sadece `console.error`.
- **Etki:** Production'da hata ayıklama çok zor.

#### O5. Image Upload'da Güvenlik Kontrolü Yok
- `lib/image-compress.ts` client-side sıkıştırma yapıyor.
- Server-side MIME doğrulaması, magic number kontrolü, EXIF metadata temizleme yok.
- **Etki:** Düşük-orta güvenlik riski, EXIF GPS ile konum sızıntısı.

#### O6. NavBar Client-Side Rol Sorgusu (Cookie Kullanılmıyor)
- **Dosya:** `src/components/layout/NavBar.tsx:26-39`
- Her sayfa yüklenmesinde `useEffect` içinde Supabase sorgusu çekiyor. Middleware'de `cm-user-role` cookie set edilmesine rağmen okunmuyor.
- **Etki:** Gereksiz network isteği, performans kaybı, layout flash.

#### O7. UI Komponent Kataloğu Dar
- Sadece 8 temel shadcn/ui komponenti var: `button, card, badge, dialog, input, label, select, textarea`.
- Eksik: data-table, toast/sonner, tabs, switch, checkbox, radio-group, dropdown-menu, skeleton, avatar, popover, tooltip, progress, form wrapper, empty-state, pagination, scroll-area, separator, breadcrumb, command, input-otp.

#### O8. E-posta Senaryoları Eksik
- Mevcut: usta onayı, yeni teklif bildirimi, teklif kabul.
- Eksik: müşteri teklifi reddettiğinde ustaya bildirim, token bakiyesi kritik seviyede uyarı.

#### O9. Responsive Tasarım İyileştirmesi Gerekli
- Dashboard mobilde bottom navigation yok (sidebar mobilde kullanılamaz).
- Tablolar mobilde card view'e dönüşmüyor.
- Filter'lar mobilde drawer olarak açılmıyor.

---

### DÜŞÜK ÖNCELİKLİ

| # | Eksi | Detay |
|---|---|---|
| D1 | **Default Locale Yanlış** | `defaultLocale = 'tr'` (middleware.ts:5) — Belçika için `nl` veya `fr` olmalı. |
| D2 | **README Standart** | `create-next-app` şablon metni duruyor. Kurulum, env, mimari bilgisi yok. |
| D3 | **Dokümantasyon Dağınık** | 6+ .md dosyası — hangisi "source of truth" belirsiz. Bazı maddeler güncel değil. |
| D4 | **Kullanılmayan SVG'ler** | `public/` içinde 5 adet kullanılmayan dosya (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`). |
| D5 | **Renk Paleti Marka Kimliğinden Yoksun** | Gri ağırlıklı, ayırt edici değil. Belçika pazarına özgü marka kimliği oluşturulmamış. |
| D6 | **Lucide-React Sürümü Şüpheli** | `package.json:24` `^1.17.0` — gerçek lucide-react 2026'da 0.4xx aralığında, 1.17.0 fork olabilir. |
| D7 | **Migration Şişmesi** | 25 migration — bazıları örtüşüyor (012 ve 015 portfolio). Hangi migration'ların uygulandığı takibi zor. |
| D8 | **Konsol Log'ları** | Production kodunda `console.log` ifadeleri kalmış. |

---

## 🔄 DÜZELTİLEN EKSİKLER (Önceki raporlardan çıkarıldı)

| Eski Madde | Eski İddia | Güncel Durum |
|---|---|---|
| ~~K1~~ | **Middleware Auth Koruması Çalışmıyor** — `protectedPaths` tanımlı ama kullanılmıyor | **DÜZELTİLDİ** — `middleware.ts:60-120` artık `protectedPaths` + rol-bazlı yönlendirme + cookie önbellekleme tam çalışıyor. Admin/professional/customer rotaları 3 katmanlı koruma altında. |
| ~~K2~~ | **Session Yenileme Eksik** — `getUser()` çağrısı yapılmıyor | **DÜZELTİLDİ** — `middleware.ts:53` `await supabase.auth.getUser()` + `setAll` cookie forward pattern doğru uygulanmış. |
| ~~K3~~ | **API Route Stubları** — `expire-tokens`, `expire-jobs`, `weekly-digest`, `upload`, `debug-auth` | **BÜYÜK ÖLÇÜDE DÜZELTİLDİ** — Tek bir merkezi `api/cron/route.ts` var (task parametreli). `api/upload/route.ts` ve `api/debug-auth/route.ts` tamamen kaldırılmış. Stripe webhook ve auth callback ödeme/auth kapsamı nedeniyle bu rapor dışı. |
| ~~K4~~ | **Test Altyapısı Sıfır** — vitest, jest, playwright kurulu değil | **KISMEN DÜZELTİLDİ** — Vitest + Playwright kurulu, `npm test` / `npm run e2e` scriptleri mevcut, `tests/setup.ts` + `tests/mocks/supabase.ts` + `home.test.tsx` + 2 e2e testi var. Kapsam hâlâ yetersiz (bkz. K2). |
| ~~Y1~~ | **Boundary Dosyaları Eksik** — loading.tsx, error.tsx, not-found.tsx yok | **DÜZELTİLDİ** — `(customer)`, `(admin)`, `(professional)`, `(shared)` route gruplarında loading.tsx ve error.tsx mevcut. |
| ~~Y3~~ | **Feed Filtreleme Sistemi Yok** — kategori/şehir/sıralama yok | **DÜZELTİLDİ** — `FeedFilterBar` bileşeni, `searchParams` ile kategori/şehir/urgency/sort filtreleri tam çalışıyor. |
| ~~Y4~~ | **Teklif Geri Çekme (Withdraw) Yok** — server action ve butonu yok | **DÜZELTİLDİ** — `withdrawProposal` server action (`actions/proposals.ts:7-51`) + `WithdrawProposalButton` bileşeni mevcut. |

---

## 📊 ÖZET TABLO

| Kategori | Güçlü Yönler | Zayıf Yönler |
|---|---|---|
| **Mimari** | Next.js 16 + Supabase, App Router, Route Groups, merkezi cron | Server action transaction güvensizliği |
| **Güvenlik** | RLS politikaları, 3-katmanlı middleware auth, security header'lar | Şifre sıfırlama yok, image upload güvenliği yok, Sentry yok |
| **Özellikler** | Admin paneli, müşteri/profesyonel iş akışı, token sistemi, chat, feed filtreleme, withdraw | Arama sahte, completed_jobs belirsiz, telefon hardcoded |
| **İş Mantığı** | Pay-per-lead modeli, atomik RPC'ler | Hard delete (reject), telefon hardcoded, e-posta senaryoları eksik |
| **UI/UX** | Tailwind v4, dark mode, OKLCH, Framer Motion, animasyonlu landing | Marka kimliği yok, UI kataloğu dar (8 bileşen), responsive zayıf, NavBar client-side sorgu |
| **i18n** | 4 dil dosyası hazır, custom namespace sistemi, locale middleware | Dashboard'lar kısmen hardcoded, default locale TR, lazy-load yok |
| **Test/QA** | 5 server action test dosyası, 19+ test case (kritik path'ler), `spendTokenToUnlock` kaplı | RLS politikası testleri yok, error logging yok, `Database = any` |
| **Dokümantasyon** | 6+ detaylı rapor, AGENTS.md, .env.example | Dağınık, kısmen güncel değil, README standart |

---

## 🎯 ÖNCELİKLİ AKSİYON ÖNERİLERİ

### Faz 1 — Acil (1-3 gün)
1. **Şifre sıfırlama** — Login sayfalarına "Şifremi unuttum" + Supabase reset flow
2. **RLS testleri** — Supabase local + pgTAP veya integration test ile DB seviyesi politikaları doğrula
3. **Eksik action testleri** — `rejectProfessional`, `deleteJobRequest`, `deleteReview`, `completeJobAndLeaveReview`, `submitOrUpdateProposal` için test ekle

### Faz 2 — Stabilizasyon (1 hafta)
3. **Supabase typegen** — `Database = any`'i kaldır, gerçek tipleri üret, `as any`'leri temizle
4. **i18n entegrasyonu** — Hardcoded Türkçe string'leri çeviri dosyalarına taşı
5. **Locale tespiti** — Accept-Language header ile otomatik dil seçimi, default `nl`
6. **Hard delete düzelt** — `rejectProfessional` soft delete'e çevir, red gerekçesi kaydet
7. **NavBar optimizasyonu** — `cm-user-role` cookie'sini oku, gereksiz Supabase sorgusunu kaldır

### Faz 3 — UX & Fonksiyonellik (2 hafta)
8. **Müşteri telefonu** — `profiles.phone` alanını `acceptProposal`'a bağla
9. **completed_jobs doğrulama** — RPC'nin `professionals.completed_jobs` güncellediğini migration'dan doğrula
10. **Arama sayfası** — Gerçek arama (usta + iş ilanı) veya kaldır
11. **Transaction güvenliği** — Tüm kritik action'ları RPC'ye taşı
12. **Soft delete altyapısı** — Tüm major tablolara `deleted_at` ekle

### Faz 4 — Teknik Borç (1 ay)
13. **Sentry / error logger** — Global hata takip sistemi kur
14. **UI kataloğu genişlet** — Eksik shadcn/ui bileşenlerini ekle (toast, skeleton, tabs, data-table, vb.)
15. **Responsive iyileştirme** — Mobil bottom nav, card view tablolar, drawer filtreler
16. **Marka kimliği** — Renk paleti, tipografi, görsel dil oluştur
17. **Upload güvenliği** — Server-side MIME/magic number/EXIF kontrolü
18. **Animasyonlar** — Sayfa geçişleri, mikro-etkileşimler, loading skeleton
19. **E-posta senaryoları** — Teklif red bildirimi, kritik bakiye uyarısı

---

## 📝 GENEL DEĞERLENDİRME

**CraftMatch.be**, MVP aşamasında **sağlam bir temele** sahip ve önceki raporlardan bu yana **önemli iyileştirmeler** yapılmış. Düzeltilenler:

- ✅ Middleware auth koruması (3-katmanlı: protectedPaths + rol + cookie)
- ✅ Session yenileme (Supabase SSR pattern)
- ✅ API stub'ları temizlendi (merkezi cron, upload/debug kaldırıldı)
- ✅ Boundary dosyaları (4 route group × loading+error)
- ✅ Feed filtreleme (kategori/şehir/urgency/sort)
- ✅ Teklif geri çekme (server action + UI)
- ✅ Server action testleri (5 dosya, ~19 test case)
- ✅ `spendTokenToUnlock` için kritik path testleri
- ✅ RPC çağrı doğrulaması (mock üzerinden)
- ✅ Test altyapısı (Vitest + Playwright)

Düzeltme sonrası kalan **gerçek açıklar**:
- Şifre sıfırlama (kritik)
- RLS testleri eksik (kritik)
- Bazı action'lar hâlâ test dışı (orta)
- Tip güvensizliği (`Database = any`) (orta-yüksek)
- i18n yarıda, hardcoded Türkçe (orta-yüksek)
- Soft delete yok, hard delete (orta)
- Hardcoded telefon (orta)
- Transaction güvensizliği (orta)

Tüm bunlara rağmen proje **doğru yolda** — özellikle admin paneli, token sistemi, middleware auth mimarisi ve veritabanı tasarımı MVP için yeterli seviyede. Ödeme sistemi (Stripe) bu analizde kapsam dışıdır.
