# 🔍 CraftMatch.be — Beta İnceleme Raporu

> **Tarih:** 4 Haziran 2026  
> **Kapsam:** Ödeme sistemi hariç tüm proje  
> **Teknoloji:** Next.js 16.2.7, React 19.2.4, Tailwind CSS v4, Supabase, Framer Motion

---

## İçindekiler

1. [Genel Mimari & Proje Yapısı](#1-genel-mimari--proje-yapısı)
2. [Frontend — UI & Tasarım](#2-frontend--ui--tasarım)
3. [Frontend — Performans](#3-frontend--performans)
4. [Frontend — Erişilebilirlik (A11y)](#4-frontend--erişilebilirlik-a11y)
5. [Frontend — i18n / Çoklu Dil](#5-frontend--i18n--çoklu-dil)
6. [Frontend — Responsive Tasarım](#6-frontend--responsive-tasarım)
7. [Backend — Supabase & Veritabanı](#7-backend--supabase--veritabanı)
8. [Backend — API Rotaları & Server Actions](#8-backend--api-rotaları--server-actions)
9. [Backend — Güvenlik](#9-backend--güvenlik)
10. [Backend — E-posta & Bildirimler](#10-backend--e-posta--bildirimler)
11. [Backend — Cron & Zamanlanmış Görevler](#11-backend--cron--zamanlanmış-görevler)
12. [Genel — TypeScript & Kod Kalitesi](#12-genel--typescript--kod-kalitesi)
13. [Genel — Bağımlılıklar](#13-genel--bağımlılıklar)
14. [Özet Skor Tablosu](#14-özet-skor-tablosu)
15. [Öncelikli Aksiyon Planı](#15-öncelikli-aksiyon-planı)

---

## 1. Genel Mimari & Proje Yapısı

### ✅ Artılar

| Alan | Değerlendirme |
|------|--------------|
| **Route Groups** | `(auth)`, `(customer)`, `(professional)`, `(admin)`, `(shared)` ile temiz ayrım |
| **Server/Client Ayrımı** | Landing, feed, jobs listesi → Server; formlar, paneller → Client |
| **Dosya Organizasyonu** | `components/`, `hooks/`, `lib/`, `actions/`, `i18n/` düzenli |
| **Middleware** | i18n + Auth + Rol koruması tek katmanda |
| **Animasyon Sistemi** | Merkezi `lib/animation.ts` + reusable wrappers |
| **Realtime** | Supabase channels ile chat + bildirim |

### ⚠️ Eksikler

- `next.config.ts` tamamen **boş** — image optimization, bundle analysis, security headers yok
- Hiçbir route segment'te `loading.tsx` veya `error.tsx` **yok** — kullanıcı yükleme/hata durumunu göremez
- Professional signup sayfası **~29KB tek dosya** — 5 adımlı wizard tek component'te, decompose edilmeli
- Footer landing page içinde inline — reusable component olarak çıkarılmalı

```
src/app/[locale]/
├── page.tsx            ← 17KB Landing (Server ✅)
├── (auth)/             ← Login/Signup (Client ✅)
├── (customer)/         ← Müşteri paneli (Layout: Server ✅)
├── (professional)/     ← Usta paneli (Layout: Server ✅)
├── (admin)/            ← Admin (Tümü Client ⚠️)
└── (shared)/           ← Profil, Ayarlar
```

---

## 2. Frontend — UI & Tasarım

### ✅ Artılar

- **Landing Page** — Hero (clip-path slant), canlı istatistik barı, kategoriler, How It Works, CTA blokları, newsletter, footer ile zengin ve profesyonel
- **Animasyon kütüphanesi** — `fadeIn`, `staggerContainer`, `hoverLift`, `countUp`, `scaleIn` gibi 15+ variant
- **Auth sayfaları** — Split layout (resim + form), stagger animasyonları, hata durumunda shake efekti
- **Dashboard sidebar** — Responsive: masaüstünde full, tablette icon-only, mobilde bottom nav
- **shadcn/ui** — CVA (class-variance-authority) ile tutarlı button, card, dialog, input varyantları
- **CSS Design Tokens** — `globals.css`'te light/dark tema değişkenleri tanımlı
- **Glass panel** efekti, skeleton shimmer, custom keyframe animasyonları

### ⚠️ Eksikler

- **Dark mode tanımlı ama aktif değil** — CSS'te `.dark` class var ama toggle mekanizması yok, root layout `bg-white` hardcoded
- **Hardcoded renkler** — `bg-gray-900`, `bg-slate-950` gibi değerler semantic token yerine doğrudan kullanılmış
- **Uzun Tailwind class stringleri** — Bazı butonlarda 100+ karakter tek satır class
- **Kategori rating/yorumları** statik/hardcoded — veritabanından çekilmiyor
- **Şehir bağlantıları** tümü `/signup`'a yönleniyor — gerçek şehir sayfaları yok

---

## 3. Frontend — Performans

### 🔴 Kritik Sorunlar

| Sorun | Detay | Etki |
|-------|-------|------|
| **`next/image` hiç kullanılmıyor** | Tüm projede 0 import. 7 raw `<img>`, 4 CSS `backgroundImage` | Görseller optimize edilmemiş, büyük dosya boyutları, LCP kötüleşir |
| **NavBar her render'da Supabase client oluşturuyor** | `createClient()` component body içinde | Gereksiz bağlantı overhead'i |
| **Middleware'de her istekte DB sorgusu** | `profiles` tablosundan `role` çekiliyor | Her sayfa isteğine +50-100ms gecikme |
| **`loading.tsx` / `error.tsx` yok** | Hiçbir route segment'te boundary dosyası yok | Kullanıcı yükleme durumunu göremez, hatalar yakalanmaz |

### ⚠️ Orta Seviye

- Framer Motion (~30KB) `MotionProvider` ile global olarak yükleniyor
- `next.config.ts` boş — image domains, bundle optimization yapılandırılmamış
- Admin paneli tamamen client-side — SSR'dan faydalanmıyor

### ✅ İyiler

- `MotionProvider` ile `reducedMotion="user"` kullanıcı tercihine saygı
- `useIntersection` hook'u ile sadece görünür elementlere animasyon
- Veri ağırlıklı sayfalar (landing, feed, jobs) server component

---

## 4. Frontend — Erişilebilirlik (A11y)

### ✅ Artılar

- Dekoratif ikonlarda `aria-hidden="true"` 
- Hero arama inputunda `aria-label`
- Newsletter inputunda `sr-only` label
- Semantik HTML: `<header>`, `<footer>`, `<nav>`, `<section>`, `<main>`
- Form label'larında `htmlFor`
- `prefers-reduced-motion` CSS + Framer Motion desteği

### ⚠️ Eksikler

- **Skip-to-content linki yok**
- **ARIA live region yok** — chat mesajları, bildirimler için `aria-live` eksik
- **Hata mesajlarında `role="alert"` yok** — login/signup formlarında
- **NotificationBell dropdown** — `aria-expanded`, `aria-haspopup`, focus trap, Escape ile kapatma yok
- **`alt` text kalitesi düşük** — `"iş resmi"`, `"Portfolio"` gibi genel ifadeler
- **Form submit sonrası focus yönetimi yok**
- **Dil değiştirici linklerde `lang` attribute yok**

---

## 5. Frontend — i18n / Çoklu Dil

### 🔴 Kritik Sorunlar

| Sorun | Detay |
|-------|-------|
| **25+ inline locale koşulu** | `locale === 'tr' ? ... : locale === 'fr' ? ...` pattern'i çeviri sistemi yerine kullanılmış |
| **Hardcoded Türkçe metinler** | Landing subtitlelar, "Şifremi Unuttum", ChatBox, NotificationBell, search sayfası |
| **`en.json` Türkçe içerik barındırıyor** | Üst düzey anahtarlar İngilizce değil Türkçe |
| **EN locale TR'ye düşüyor** | `i18n.ts` satır 6: `en: tr` mapping'i — İngilizce dil desteği fiilen yok |
| **Middleware'de EN eksik** | Desteklenen diller: `['tr', 'nl', 'fr']` — EN rotaları TR'ye yönlendirilir |

### ⚠️ Orta Seviye

- `next-intl` v4.13.0 kurulu ama **hiç kullanılmıyor** — kendi el yapımı çözüm aktif
- Bazı çeviriler eksik veya tutarsız (footer, auth split layout vb.)

### ✅ İyiler

- TR, FR, NL için ~345 satırlık kapsamlı çeviri dosyaları
- Middleware i18n yönlendirmesi düzgün çalışıyor (EN hariç)
- `getTranslations()` fonksiyonu çoğu yerde doğru kullanılıyor

---

## 6. Frontend — Responsive Tasarım

### ✅ Artılar

- Mobil bottom navigation (`BottomNav.tsx`) — `sm:hidden`
- Sidebar: masaüstünde full → tablette icon-only → mobilde gizli
- Landing hero search bar: `flex-col md:flex-row`
- Kategori grid: `grid-cols-2 md:grid-cols-4`
- Touch hedefleri: `min-h-[44px] min-w-[44px]`
- Footer: `grid-cols-2 md:grid-cols-4`

### ⚠️ Eksikler

- **Tablet breakpoint eksik** — Sadece `sm:` ve `md:`, ara boyutlar ihmal edilmiş
- **NavBar dil değiştirici** çok küçük: `text-[10px]`
- **Pro login butonu** NavBar'da `hidden md:inline-flex` — mobilde erişilemiyor
- **How It Works** bağlantı çizgisi masaüstünde yatay, mobilde dikey — geçiş keskin

---

## 7. Backend — Supabase & Veritabanı

### ✅ Artılar

| Alan | Değerlendirme |
|------|--------------|
| **Client ayrımı** | `client.ts` (browser), `server.ts` (SSR), `admin.ts` (service role) — doğru pattern |
| **Admin client** | Env var validasyonu + session persistence kapalı |
| **RLS politikaları** | Tüm tablolarda kapsamlı Row Level Security |
| **Atomic DB fonksiyonları** | `spend_token_and_unlock`, `purchase_tokens`, `submit_review_and_update_stats` |
| **Kolon seviyesinde koruma** | `professionals` tablosunda trigger ile `token_balance`, `is_active` vb. korunuyor |
| **Storage politikaları** | Klasör bazlı sahiplik (`foldername[1] = auth.uid()`) |

### 🔴 Kritik Sorunlar

| Sorun | Dosya | Detay |
|-------|-------|-------|
| **`server.ts` deprecated cookie API** | `src/lib/supabase/server.ts` | Eski `get/set/remove` pattern'i kullanıyor, `getAll/setAll` olmalı |
| **Duplicate migration `018`** | `supabase/migrations/` | `018_customer_phone.sql` ve `018_fix_recursion.sql` — biri çalışmayabilir |
| **`018_customer_phone` trigger'ı bozuyor** | Migration 018 | `handle_new_user` role atamasını kaldırıyor (024'te düzeltildi ama fragile) |

### ⚠️ Orta Seviye

- `budget_range` enum + `budget_min/budget_max` numeric — ikili yaklaşım kafa karıştırıcı
- `client.ts` ve `server.ts`'te env var validasyonu yok (`!` non-null assertion)

### Veritabanı Şeması Özeti

```mermaid
erDiagram
    profiles ||--o{ job_requests : creates
    profiles ||--o| professionals : has
    professionals ||--o{ professional_categories : belongs_to
    service_categories ||--o{ professional_categories : has
    service_categories ||--o{ job_requests : categorized_by
    professionals ||--o{ proposals : submits
    job_requests ||--o{ proposals : receives
    professionals ||--o{ reviews : receives
    professionals ||--o{ token_transactions : has
    professionals ||--o{ professional_documents : uploads
    professionals ||--o{ professional_portfolios : showcases
    profiles ||--o{ notifications : receives
    profiles ||--o{ chat_rooms : participates
    chat_rooms ||--o{ chat_messages : contains
```

---

## 8. Backend — API Rotaları & Server Actions

### API Rotaları

| Rota | Durum | Notlar |
|------|-------|--------|
| `api/auth/callback` | ✅ Çalışıyor | OAuth code exchange + rol bazlı yönlendirme |
| `api/cron` | ✅ Çalışıyor | 8 görev, `CRON_SECRET` ile korumalı |
| `api/webhooks/stripe` | ⏭️ Kapsam dışı | Ödeme sistemi |
| ~~`api/debug-auth`~~ | ✅ Silindi | Güvenlik açığı giderildi |
| ~~`api/upload`~~ | ✅ Silindi | Dummy stub temizlendi |

> [!WARNING]
> `api/auth/callback` yönlendirmelerinde locale prefix eksik — `/feed` yerine `/${locale}/feed` olmalı. Middleware yakalayıp ikinci bir yönlendirme yapıyor (double redirect).

### Server Actions (10 dosya, 1.487 satır)

| Dosya | Action Sayısı | Auth Kontrolü |
|-------|--------------|---------------|
| `admin.ts` (652 satır) | 13 | ✅ Her mutasyonda admin check |
| `auth.ts` (11 satır) | 1 | ✅ |
| `chat.ts` (88 satır) | 3 | ✅ getUser + RLS |
| `documents.ts` (125 satır) | 3 | ✅ |
| `notifications.ts` (91 satır) | 3 | ✅ |
| `portfolio.ts` (74 satır) | 2 | ✅ |
| `profile.ts` (64 satır) | 2 | ✅ |
| `proposals.ts` (177 satır) | 3 | ✅ Ownership check |
| `reviews.ts` (61 satır) | 1 | ✅ |
| `tokens.ts` (144 satır) | 3 | ✅ |

### ⚠️ Server Action Sorunları

- **Tutarsız hata pattern'i** — Bazıları `throw new Error()`, bazıları `return { error: '...' }`. Client tarafında karışıklık yaratır.
- **`getCampaignSettings()` auth check'i yok** — Herhangi bir kullanıcı kampanya ayarlarını okuyabilir
- **`createNotification()` exported** ama internal helper — herhangi bir kullanıcı için bildirim oluşturulabilir
- **`getOrCreateChatRoom()` katılımcı doğrulaması yok** — `customerId`/`professionalId` parametreleri doğrulanmıyor

---

## 9. Backend — Güvenlik

### ✅ Güçlü Yönler

- Kapsamlı RLS politikaları tüm tablolarda
- Kolon seviyesinde trigger koruması (`professionals` tablosu)
- `purchase_tokens` sadece service role'e kısıtlı
- `spend_token_and_unlock` içinde `auth.uid()` doğrulaması
- Admin action'larda tutarlı rol kontrolü
- Middleware seviyesinde auth + rol koruması

### 🔴 Kritik Sorunlar

| Sorun | Etki | Detay |
|-------|------|-------|
| **`.env.local` hassas bilgiler** | Yüksek | DB şifresi, service role key, JWT secret düz metin. Git'e commit edilmişse acil rotasyon gerekli |
| **CRON_SECRET query parameter ile kabul** | Orta | URL'deki secret'lar server/CDN loglarına yazılır |
| **Middleware'de her istekte DB sorgusu** | Orta | Performans + güvenlik — JWT claims'e taşınmalı |

### ⚠️ Orta Seviye Sorunlar

- **`makeAdmin()` self-promotion** — Admin yoksa herhangi bir kullanıcı kendini admin yapabilir
- **Portfolio storage policy** — Upload'da klasör sahipliği doğrulanmıyor, herhangi bir authenticated kullanıcı herhangi bir path'e yükleyebilir
- **`CRON_SECRET` değeri** `super-secret-cron-token-12345` — tahmin edilebilir
- **Cron hata yanıtları** detaylı DB hata mesajları döndürüyor — bilgi sızıntısı

---

## 10. Backend — E-posta & Bildirimler

### ✅ Artılar

- Resend SDK ile 7 e-posta template'i (onay, teklif, hatırlatma, digest vb.)
- `RESEND_API_KEY` yoksa graceful degradation (uyarı verir, çökmez)
- İki dilli (TR/EN) hatırlatma e-postaları
- Tutarlı inline HTML styling

### 🔴 Kritik Sorunlar

| Sorun | Detay |
|-------|-------|
| **Hardcoded `from` adresi** | `onboarding@resend.dev` — Resend sandbox domain'i. Production'da çalışmaz |
| **Hardcoded URL'ler** | `https://craftmatch.be/tr/...` — env var olmalı, TR locale zorlanıyor |
| **HTML escaping yok** | `name`, `jobTitle`, `proName` gibi kullanıcı verileri doğrudan HTML'e ekleniyor — XSS riski |

---

## 11. Backend — Cron & Zamanlanmış Görevler

### Görev Listesi

| Görev | Amaç | Sıklık |
|-------|------|--------|
| `distribute-weekly-tokens` | Aktif ustalara haftalık token hediyesi | Haftalık |
| `distribute-monthly-tokens` | Aktif ustalara aylık token hediyesi | Aylık |
| `expire-jobs` | Süresi dolan işleri kapat, tekliflerini reddet | Günlük |
| `send-unanswered-job-reminders` | 48 saat bekleyen teklifler için müşteriye e-posta | Günlük |
| `send-doc-reminders` | 3 gün sonra belge yüklemeyenlere hatırlatma | Günlük |
| `calculate-admin-stats` | Admin dashboard metrikleri hesapla | Periyodik |
| `expire-tokens` | Süresi dolan satın alınmış tokenleri düş | Günlük |
| `weekly-digest` | Tüm aktif ustalara haftalık iş özeti e-postası | Haftalık |

### 🔴 Kritik Sorunlar

- **Race condition** — Token dağıtımında `read → calculate → update` pattern'i. Eşzamanlı çalışmada bakiye bozulabilir. `token_balance + giftAmount` doğrudan UPDATE'te kullanılmalı.
- **İdempotency koruması yok** — Aynı dağıtım birden fazla tetiklenebilir.

### ⚠️ Orta Seviye

- 477 satırlık monolitik dosya — görev başına ayrı modüle bölünmeli
- Rate limiting yok

---

## 12. Genel — TypeScript & Kod Kalitesi

### 🔴 Kritik

- **Supabase generated types yok** — `supabase gen types typescript` hiç çalıştırılmamış. DB sorguları için sıfır tip güvenliği.
- **49+ `any` kullanımı** — Component props, Supabase ilişki objeleri, server action parametreleri
- **`src/types/` dizini yok** — Paylaşılan tip tanımları mevcut değil
- **`Array.isArray(x?.relation)` pattern'i 8+ kez tekrarlanıyor** — Generated types ile çözülür

### ⚠️ Orta Seviye

- **Env var tiplemesi yok** — `env.d.ts`, Zod schema veya `@t3-oss/env-nextjs` yok
- **`catch (error: any)` pattern'i** — Tip güvenliğini kaybeder
- **Tutarsız hata yönetimi** — `throw` vs `return { error }` karışımı

---

## 13. Genel — Bağımlılıklar

### Production Dependencies (18 paket)

| Paket | Versiyon | Durum |
|-------|---------|-------|
| `next` | 16.2.7 | ✅ Güncel |
| `react` / `react-dom` | 19.2.4 | ✅ Güncel |
| `@supabase/ssr` | ^0.10.3 | ✅ Güncel |
| `@supabase/supabase-js` | ^2.107.0 | ✅ Güncel |
| `resend` | ^6.12.4 | ✅ Güncel |
| `framer-motion` | ^12.40.0 | ✅ Güncel |
| `lucide-react` | ^1.17.0 | ✅ Güncel |
| `shadcn` | ^4.10.0 | ✅ Güncel |

### ⚠️ Sorunlar

- **`next-intl` v4.13.0 kurulu ama kullanılmıyor** — gereksiz bundle boyutu
- **Hem `@base-ui/react` hem `@radix-ui/react-*`** — Base UI, Radix'in halefi. İkisi birlikte kafa karıştırıcı
- **Test framework'ü yok** — Jest, Vitest, Playwright hiçbiri kurulu değil
- **`pg` + `@types/pg` devDependencies'te** — sadece migration script'i için

---

## 14. Özet Skor Tablosu

| Kategori | Puan | Notlar |
|----------|------|--------|
| **Mimari & Yapı** | ⭐⭐⭐⭐ | Route groups, SSR/CSR ayrımı iyi |
| **UI & Tasarım** | ⭐⭐⭐⭐ | Landing page profesyonel, animasyonlar zengin |
| **Performans** | ⭐⭐ | `next/image` yok, middleware DB sorgusu, loading states yok |
| **Erişilebilirlik** | ⭐⭐⭐ | Temel A11y var ama ARIA, focus mgmt eksik |
| **i18n / Çoklu Dil** | ⭐⭐ | Altyapı var ama 25+ hardcoded string, EN bozuk |
| **Responsive** | ⭐⭐⭐⭐ | Mobil nav iyi, tablet breakpoint eksik |
| **Veritabanı & RLS** | ⭐⭐⭐⭐ | Kapsamlı şema, atomic fonksiyonlar, güçlü RLS |
| **API & Server Actions** | ⭐⭐⭐ | Auth kontrolleri tutarlı, hata pattern'i tutarsız |
| **Güvenlik** | ⭐⭐⭐ | RLS güçlü ama env, cron secret, middleware sorunu var |
| **E-posta** | ⭐⭐ | Template'ler var ama sandbox domain, XSS riski |
| **TypeScript** | ⭐⭐ | 49+ `any`, generated types yok |
| **Test** | ⭐ | Hiç test yok |

> **Genel Değerlendirme: ⭐⭐⭐ (5 üzerinden 3)**  
> Sağlam temeller üzerine kurulmuş, iyi mimarili bir proje. Ancak tip güvenliği, performans optimizasyonu, i18n tutarlılığı ve test altyapısı konularında ciddi iyileştirmeler gerekiyor.

---

## 15. Öncelikli Aksiyon Planı

### 🔴 P0 — Acil (Bu hafta)

1. **Supabase Generated Types** — `supabase gen types typescript` çalıştır, `any` kullanımlarını ortadan kaldır
2. **`next/image` Migration** — Tüm `<img>` ve `backgroundImage` kullanımlarını `next/image`'a geçir
3. **`server.ts` Cookie API** — `get/set/remove` → `getAll/setAll` pattern'ine güncelle
4. **`.env.local` Güvenliği** — Git history'de olup olmadığını kontrol et, varsa credential rotation yap
5. **CRON_SECRET** — Query parameter desteğini kaldır, sadece header. Güçlü bir secret belirle
6. **E-posta `from` adresi** — `onboarding@resend.dev` → `noreply@craftmatch.be` custom domain

### 🟡 P1 — Kısa Vadeli (2 hafta)

7. **i18n Tutarlılığı** — 25+ inline locale koşulunu çeviri dosyalarına taşı, hardcoded Türkçe metinleri temizle
8. **`loading.tsx` & `error.tsx`** — Tüm route segment'lere ekle
9. **Hata Yönetimi Standardizasyonu** — Tüm server actions'ta `return { error }` pattern'ine geç
10. **Middleware Optimizasyonu** — Rol bilgisini JWT custom claims'e taşı, her istekte DB sorgusu yapma
11. **Token dağıtım race condition** — Atomic UPDATE kullanarak düzelt
12. **Duplicate migration 018** — Birini yeniden numaralandır veya birleştir

### 🟢 P2 — Orta Vadeli (1 ay)

13. **Test Altyapısı** — Vitest + Playwright kurulumu, kritik akışlar için testler
14. **Dark Mode** — Toggle mekanizması ekle (CSS altyapısı zaten hazır)
15. **`next.config.ts`** — Image domains, security headers, bundle analysis yapılandır
16. **Pro Signup Decomposition** — 29KB dosyayı step component'lerine böl
17. **`next-intl` veya Kaldır** — Ya proper entegre et ya da paket bağımlılığını sil
18. **A11y İyileştirmeleri** — Skip-to-content, ARIA live regions, focus traps
19. **E-posta HTML Escaping** — Kullanıcı verilerini sanitize et
20. **Auth Callback Locale** — Yönlendirmelere `/${locale}/` prefix ekle
