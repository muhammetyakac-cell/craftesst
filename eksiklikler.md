# CraftMatch.be — Detaylı Proje Analizi (Artılar & Eksiler)

> Tarih: 2026-06-04 | Stack: Next.js 16.2 (App Router), React 19, Supabase (PostgreSQL), Tailwind v4, shadcn/ui, Stripe, Resend, next-intl, Framer Motion

> **Not:** Ödeme (Stripe) entegrasyonu beta aşamasında olduğu için bu analizde kapsam dışıdır.

---

## ✅ ARTILAR (Güçlü Yönler)

### 1. Mimari & Teknoloji Seçimi

| # | Artı | Detay |
|---|---|---|
| 1.1 | **Next.js 16 + App Router** | Modern, edge-ready, streaming + RSC destekli mimari. Doğru teknoloji seçimi. |
| 1.2 | **Supabase (BaaS)** | PostgreSQL + Auth + Storage + Realtime tek platformda. Ölçeklenebilir, maliyet etkin. |
| 1.3 | **TypeScript** | Tip güvenliği, geliştirici deneyimi, IDE desteği. Bazı `as any` sorunları olsa da genel kullanım doğru. |
| 1.4 | **Tailwind CSS v4 + CSS Variables** | Modern CSS altyapısı, OKLCH renk uzayı kullanımı (HDR uyumlu), dark/light mode hazır. |
| 1.5 | **shadcn/ui** | Base UI üzerine kurulu, özelleştirilebilir, ağırlık yapmayan komponent sistemi. |
| 1.6 | **Framer Motion** | Animasyon altyapısı hazır, gerektiğinde aktif edilebilir. |

### 2. Proje Yapısı & Organizasyon

| # | Artı | Detay |
|---|---|---|
| 2.1 | **Route Groups** | `(auth)`, `(customer)`, `(professional)`, `(admin)`, `(shared)` ile rol bazlı net ayrıştırma. |
| 2.2 | **Server Actions** | 18+ server action ile API katmanı düzgün soyutlanmış. Token harcama gibi kritik işlemler PostgreSQL RPC ile atomik. |
| 2.3 | **Rol Tabanlı Yetkilendirme** | CUSTOMER / PROFESSIONAL / ADMIN rolleri, RLS politikaları ile veritabanı seviyesinde koruma. |
| 2.4 | **13+ SQL Migration** | Tüm şema değişiklikleri version-controlled. Trigger ile otomatik profil oluşturma. |

### 3. Mevcut Özellikler (MVP Seviyesinde Çalışıyor)

| # | Artı | Detay |
|---|---|---|
| 3.1 | **Auth Sistemi** | Email/şifre ile kayıt ve giriş, rol bazlı yönlendirme. |
| 3.2 | **Admin Paneli** | Profesyonel onay/red, token yönetimi, kategori yönetimi, review yönetimi, KPI istatistikleri. |
| 3.3 | **Müşteri İş Akışı** | İş talebi oluşturma, listeleme, teklifleri görüntüleme/kabul/red. |
| 3.4 | **Profesyonel İş Akışı** | İş feed'i, token harcayarak müşteri bilgisi açma, teklif gönderme, portföy yönetimi. |
| 3.5 | **Cüzdan Sistemi** | Token bakiyesi görüntüleme, paket listeleme (satın alma butonu bağlı değil ama UI hazır). |
| 3.6 | **Bildirimler** | Veritabanı seviyesinde bildirim altyapısı, bildirim zili bileşeni. |
| 3.7 | **Portföy Yönetimi** | Profesyonellerin portföy ekleme/silme, profil sayfasında görüntüleme. |
| 3.8 | **İnceleme (Review)** | İş tamamlama sonrası puanlama ve yorum, veritabanında istatistik güncelleme RPC'si. |
| 3.9 | **Chat Sistemi** | Gerçek zamanlı mesajlaşma için Supabase Realtime ile chat altyapısı. |
| 3.10 | **Cron Job'lar** | Token expired, job expired, weekly digest için merkezi cron API'si hazır. |

### 4. İş Mantığı & Veritabanı Tasarımı

| # | Artı | Detay |
|---|---|---|
| 4.1 | **Token Sistemi** | Pay-per-lead modeli doğru kurgulanmış. `spend_token_and_unlock` RPC ile atomik işlem. |
| 4.2 | **RLS Politikaları** | Tüm major tablolarda Row Level Security aktif, veri sızıntısına karşı önlem. |
| 4.3 | **Trigger ile Otomasyon** | `handle_new_user` trigger'ı ile auth sonrası otomatik profil oluşturma. |
| 4.4 | **Veritabanı Fonksiyonları** | Token harcama, token satın alma, review gönderme gibi kritik işlemler RPC ile atomic. |

### 5. Çoklu Dil Desteği (İyi Kısımları)

| # | Artı | Detay |
|---|---|---|
| 5.1 | **4 Dil Hazırlığı** | Türkçe (148), İngilizce (120), Hollandaca (103), Fransızca (98) mesaj dosyaları oluşturulmuş. |
| 5.2 | **Locale Middleware** | `proxy.ts` ile `[locale]` prefix'li URL yapısı, Belçika için uygun lokasyon stratejisi. |
| 5.3 | **Landing Page Çevirisi** | En azından ana sayfa TR/NL/FR kısmen çevrilmiş. |

### 6. Diğer İyi Uygulamalar

| # | Artı | Detay |
|---|---|---|
| 6.1 | **Kapsamlı Dokümantasyon** | 6 adet detaylı .md dosyası (PLAN.md, fonksiyonel.md, altyapi.md, tasarim.md, yapilacaklar.md, zayifliklar.md). |
| 6.2 | **AGENTS.md** | Yapay zeka asistanları için özel kurallar, Next.js 16 uyarısı. |
| 6.3 | **.env.example** | Environment değişkenleri için şablon dosyası mevcut. |
| 6.4 | **Vercel Deploy** | Production-ready deployment konfigürasyonu, environment variable yönetimi. |
| 6.5 | **E-posta Altyapısı** | Resend ile onboarding, teklif bildirimi, teklif kabul e-postaları hazır. |

---

## ❌ EKSİLER (Zayıf Yönler & Eksiklikler)

### KRİTİK EKSİKLİKLER (Production Blockers)

#### K1. Middleware Auth Koruması Çalışmıyor
- **Dosya:** `src/proxy.ts`
- `protectedPaths` dizisi tanımlı (`/jobs, /feed, /wallet, /proposals, /settings, /admin`) ama **hiçbir yerde kullanılmıyor**.
- Login olmadan `/feed`, `/wallet`, `/admin` gibi tüm sayfalara erişim mümkün.
- `admin/layout.tsx`'te client-side `useEffect` ile kontrol var — ama sayfa kısa süreliğine yetkisiz içerik gösteriyor (FOUC).
- **Etki:** Ciddi güvenlik açığı. Hassas veriler (kullanıcı profilleri, iş ilanları, admin paneli) korumasız.

#### K2. proxy.ts Session Yenileme Eksik
- **Dosya:** `src/proxy.ts:52-58`
- Supabase SSR middleware pattern'i tam uygulanmamış. `getUser()` çağrısı yapılmıyor, sadece cookie'ler forward ediliyor.
- **Etki:** Uzun süreli oturumlarda kullanıcının session'ı düşebilir, refresh token yenilenmez.

#### K3. API Route Stubları
| Dosya | Sorun |
|---|---|
| `api/auth/callback/route.ts` | OAuth callback stub — Google/Apple/Facebook login çalışmaz |
| `api/upload/route.ts` | Sadece `OK` döndürüyor, server-side upload validasyonu yok |
| `api/cron/expire-tokens/route.ts` | Merkezi `api/cron/route.ts` ile çelişiyor, hangisi aktif belirsiz |
| `api/cron/expire-jobs/route.ts` | Aynı şekilde çelişki |
| `api/cron/weekly-digest/route.ts` | Aynı şekilde çelişki |
| `api/debug-auth/route.ts` | Production'da açık — kullanıcı ID/role bilgisi sızdırıyor |

#### K4. Şifre Sıfırlama Akışı Yok
- Login sayfalarında "Şifremi unuttum" linki yok.
- Supabase Auth password reset API'si hiç implemente edilmemiş.
- **Etki:** Kullanıcı şifresini unutursa platforma erişemez, destek talebi yağar.

#### K5. Teklif Geri Çekme (Withdraw) Yok
- `proposals` tablosunda `WITHDRAWN` statüsü var ama:
  - `withdrawProposal` server action yazılmamış
  - Profesyonel proposals sayfasında "Geri Çek" butonu yok
- **Etki:** Usta yanlışlıkla veya pişman olarak gönderdiği teklifi geri alamaz.

#### K6. Feed Filtreleme Sistemi Yok
- **Dosya:** `(professional)/feed/page.tsx`
- Tüm OPEN iş ilanları sırasız listeleniyor:
  - Kategori filtresi yok
  - Şehir/posta kodu filtresi yok
  - Daha önce token harcanmış ilanlar işaretlenmiyor
  - Sıralama seçeneği yok
- **Etki:** Profesyonel uygun iş bulmakta zorlanır, token israfı, terk oranı artar.

---

### YÜKSEK ÖNCELİKLİ EKSİKLİKLER

#### Y1. Test Altyapısı Tamamen Eksik
- `package.json`'da test script'i yok
- vitest, jest, playwright gibi hiçbir test framework'ü kurulu değil
- `__tests__` klasörü veya `.test.ts` dosyası sıfır
- 10KB+ server action kodu, 13+ migration, çok sayıda RPC fonksiyonu — hiçbiri test edilmiyor
- **Etki:** Refactor güvensiz, RLS politikaları regression'a açık, business logic hataları runtime'a kadar fark edilmez.

#### Y2. Boundary Dosyaları Eksik
- `loading.tsx` — 0 adet (yavaş veri çekimlerinde blank flash, layout shift)
- `error.tsx` — 0 adet (component crash'lerinde tüm sayfa bozulur, default Next.js error sayfası)
- `not-found.tsx` — 0 adet (404'te default Next.js sayfası)
- **Etki:** Kötü kullanıcı deneyimi, profesyonel görünmeyen hata yönetimi.

#### Y3. i18n Kullanımı Yarıda Kalmış
- `next-intl` paketi yüklü (~50KB+) ama **kullanılmıyor**.
- Kendi custom sözlük sistemi yazılmış (`getTranslator`), bu da next-intl ile paralel çözüm.
- Dashboard sayfalarının tamamı (login, signup, jobs, feed, admin, wallet vs.) **Türkçe hardcoded**.
- Sadece landing page kısmi çeviri içeriyor (manuel obje ile).
- Locale tespiti `defaultLocale = 'tr'` sabit — Belçika için NL/FR otomatik tespit yok.
- Pluralization, ICU format, RTL desteği yok.
- **Etki:** Belçika pazarında NL/FR konuşan kullanıcıların %60+ ilk ziyarette Türkçe görür. Dönüşüm oranı düşer.

#### Y4. Profesyonel Reddetme — Hard Delete
- **Dosya:** `src/app/actions/admin.ts:97-107`
- `rejectProfessional` fonksiyonu:
  - `reason` parametresini alıyor ama **kullanmıyor**
  - Kaydı tamamen **siliyor** (hard delete)
  - `deleted_at`, `rejection_reason` gibi alanlar yok
- **Etki:** Operasyonel veri kaybı, aynı e-posta ile tekrar kayıt tespit edilemez, denetim izi yok.

#### Y5. Müşteri Telefon Numarası Hardcoded
- **Dosya:** `src/app/actions/proposals.ts:90`
- `acceptProposal` action'ında: `customerPhone: 'E-posta üzerinden ulaşabilirsiniz'`
- Migration ile `profiles.phone` alanı eklendiği halde kullanılmıyor.
- **Etki:** Teklif kabul edildiğinde usta müşteriyi arayamaz, WhatsApp üzerinden anlaşma riski (disintermediation).

#### Y6. `completed_jobs` Sayacı Güncellenmiyor
- Profesyonel profilinde `completed_jobs` gösteriliyor ama `completeJobAndLeaveReview` action'ı bu sayacı artırmıyor.
- `submit_review_and_update_stats` RPC'sinin ne yaptığı net değil.
- **Etki:** Profil tutarsız veri gösterir, sosyal kanıt zayıflar.

#### Y7. Arama Sayfası Sahte
- **Dosya:** `search/page.tsx`
- Sadece `/jobs/new`'e redirect ediyor.
- Gerçek arama: profesyonel arama, kategori filtresi, konum filtresi, full-text search, sıralama — hiçbiri yok.

---

### ORTA ÖNCELİKLİ EKSİKLİKLER

#### O1. Tip Güvensizliği (`as any` Yaygın)
- **Örnekler:** `proposals.ts:68-82`, `admin.ts:67-69`
- Supabase join sonuçlarını normalleştirmek için `Array.isArray` + `as any` workaround'ları.
- Tip tanımsız dönüş değerleri, manuel Array/Object unwrap.
- **Etki:** IDE desteği zayıf, refactor riski yüksek, runtime hataları type-check'te yakalanamaz.

#### O2. Server Action'larda Transaction Güvensizliği
- `approveProfessional` (admin): token insert + balance update iki ayrı sorgu, atomik değil.
- `adjustProfessionalTokens` (admin): aynı sorun.
- `spendTokenToUnlock`: RPC kullanıyor (iyi) — diğerleri de buna çekilmeli.
- **Etki:** Yarış koşullarında veri tutarsızlığı (race condition).

#### O3. Soft Delete Altyapısı Yok
- `rejectProfessional` — hard delete
- `deleteJobRequest` (admin) — hard delete
- `deleteReview` (admin) — hard delete
- Tablolarda `deleted_at` kolonu yok.
- **Etki:** Geri alma (undo) imkânsız, GDPR "right to erasure" ile çelişen durumlar, analitik zorlaşır.

#### O4. Lucide-React Sürümü Şüpheli
- `package.json:22`: `"lucide-react": "^1.17.0"`
- Gerçek lucide-react 2026'da `0.4xx` sürümünde — `1.17.0` ya eski fork ya da hatalı kayıt.
- **Etki:** Build sorunları, sürdürülebilirlik riski.

#### O5. Debug Endpoint Production'da Açık
- **Dosya:** `api/debug-auth/route.ts`
- Login olan kullanıcının ID, role bilgisi auth olmadan döndürülüyor.
- **Etki:** Bilgi sızıntısı, attack surface.

#### O6. Global Hata Loglama (Sentry) Yok
- `@sentry/*` paketi yok, custom error logger yok.
- Server action'larda sadece `console.error`.
- Frontend'de `error.tsx` boundary olmadığı için hatalar kayboluyor.
- **Etki:** Production'da hata ayıklama çok zor.

#### O7. Image Upload'da Güvenlik Kontrolü Yok
- `lib/image-compress.ts` client-side sıkıştırma yapıyor.
- Server-side MIME doğrulaması yok, magic number kontrolü yok, EXIF metadata temizleme yok.
- **Etki:** Düşük-orta güvenlik riski, EXIF GPS ile konum sızıntısı.

#### O8. Responsive Tasarım Eksiklikleri
- Dashboard mobilde bottom navigation yok (sidebar mobilde kullanılamaz).
- Tablolar mobilde card view'e dönüşmüyor.
- Filter'lar mobilde drawer olarak açılmıyor.
- Bazı alanlarda taşma ve okunabilirlik sorunları.

#### O9. UI Komponent Kataloğu Dar
- Sadece 8 temel shadcn/ui komponenti var.
- Eksik: data-table, toast, tabs, switch, checkbox, radio-group, dropdown-menu, skeleton, avatar, popover, tooltip, progress, form wrapper, empty-state, pagination, scroll-area, separator, breadcrumb, command, input-otp.

---

### DÜŞÜK ÖNCELİKLİ EKSİKLİKLER

#### D1. README Default Şablondan Oluşuyor
- `create-next-app` tarafından üretilen metin hala duruyor.
- Kurulum adımları, environment değişkenleri, mimari açıklama yok.

#### D2. Dokümantasyon Dağınık ve Kısmen Güncel Değil
- 6 büyük .md dosyası — hangisi "source of truth" belirsiz.
- `fonksiyonel.md` bazı maddeleri güncel değil (örn. "i18n mesaj dosyaları yok" demesine rağmen dosyalar var).
- Tarihler ve status takibi tutulmuyor.

#### D3. Public Klasöründe Kullanılmayan SVG'ler
- `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` — 5 adet kullanılmayan dosya.

#### D4. E-posta Senaryoları Eksik
- Müşteri teklifi reddettiğinde ustaya bildirim yok.
- Token bakiyesi kritik seviyede uyarı yok.
- Weekly digest e-postası (cron'da tanımlı ama gövde boş).

#### D5. Admin Layout Auth Kontrolü Eksik
- `admin/layout.tsx` client-side `useEffect` ile admin kontrolü yapıyor — bu güvenli değil.
- Server-side redirect veya middleware seviyesinde admin kontrolü olmalı.

#### D6. Default Locale Belçika İçin Uygun Değil
- `defaultLocale = 'tr'` (proxy.ts:5) — Belçika için `nl` veya `fr` olmalı.
- `Accept-Language` header bazlı otomatik tespit yok.

#### D7. Renk Paleti Marka Kimliğinden Yoksun
- Gri/ağırlıklı, ayırt edici değil, sıradan shadcn/ui görünümü.
- Belçika pazarına özgü bir marka kimliği (renk, tipografi, görsel dil) henüz oluşturulmamış.

#### D8. Animasyonlar Aktif Kullanılmıyor
- Framer Motion kurulu ama landing page dışında neredeyse hiç kullanılmıyor.
- Sayfa geçişleri, yükleme durumları, mikro-etkileşimler yok.

---

## 📊 ÖZET TABLO

| Kategori | Güçlü Yönler | Zayıf Yönler |
|---|---|---|
| **Mimari** | Next.js 16 + Supabase, App Router, TypeScript | Middleware auth koruması çalışmıyor, transaction güvensizliği |
| **Güvenlik** | RLS politikaları, rol tabanlı erişim | Auth guard yok, debug endpoint açık, session yenileme eksik |
| **Özellikler** | Admin paneli, iş akışı, token sistemi, chat | Şifre sıfırlama yok, teklif geri çekme yok, arama sahte, feed filtresiz |
| **İş Mantığı** | Pay-per-lead modeli, atomik RPC'ler | completed_jobs güncellenmiyor, telefon hardcoded, hard delete |
| **UI/UX** | Tailwind v4, dark mode, OKLCH | Marka kimliği yok, UI kataloğu dar, responsive zayıf, boundary dosyaları eksik |
| **i18n** | 4 dil dosyası hazır, locale middleware | Dashboard'lar Türkçe hardcoded, next-intl kullanılmıyor, default locale yanlış |
| **Test/QA** | — | Test altyapısı sıfır, error logging yok, type güvensizliği |
| **Dokümantasyon** | 6 detaylı rapor, AGENTS.md | Dağınık, kısmen güncel değil, README standart |

---

## 🎯 ÖNCELİKLİ AKSİYON ÖNERİLERİ (Ödeme Hariç)

### Faz 1 — Acil (1-3 gün)
1. **Middleware auth guard** — `proxy.ts`'te `protectedPaths` kullanıma al
2. **Session yenileme** — `getUser()` çağrısı ekle, Supabase SSR pattern'ini tam uygula
3. **Dead stub'ları temizle** — Çelişkili cron stub'larını sil, upload route'u doldur veya kaldır
4. **Debug endpoint** — Production'da devre dışı bırak (NODE_ENV kontrolü)
5. **Şifre sıfırlama** — Login sayfalarına "Şifremi unuttum" + Supabase reset flow

### Faz 2 — Stabilizasyon (1 hafta)
6. **Test altyapısı** — Vitest kur, kritik server action + RPC testleri yaz
7. **Boundary dosyaları** — `loading.tsx`, `error.tsx`, `not-found.tsx` ekle (ana route gruplarına)
8. **i18n entegrasyonu** — next-intl doğru yapılandır, dashboard sayfalarını çevir
9. **Locale tespiti** — `Accept-Language` header ile otomatik dil seçimi, default `nl` yap
10. **Hard delete düzelt** — `rejectProfessional` soft delete'e çevir, red gerekçesi kaydet

### Faz 3 — UX & Fonksiyonellik (2 hafta)
11. **Feed filtreleme** — Kategori, şehir, sıralama filtreleri ekle
12. **Teklif geri çekme** — `withdrawProposal` action + UI butonu
13. **Müşteri telefonu** — `profiles.phone` alanını `acceptProposal`'a bağla
14. **Arama sayfası** — Gerçek arama (usta + iş ilanı) veya kaldır
15. **completed_jobs sayacı** — `completeJobAndLeaveReview` action'ına ekle

### Faz 4 — Teknik Borç (1 ay)
16. **Tip güvenliği** — Supabase typegen + zod ile `as any`'leri temizle
17. **Transaction güvenliği** — Tüm kritik action'ları RPC'ye taşı
18. **Soft delete altyapısı** — Tüm major tablolara `deleted_at` ekle
19. **Sentry / error logger** — Global hata takip sistemi kur
20. **UI kataloğu genişlet** — Eksik shadcn/ui bileşenlerini ekle (data-table, toast, skeleton, tabs, vb.)
21. **Responsive iyileştirme** — Mobil bottom nav, card view tablolar, drawer filtreler
22. **Marka kimliği** — Renk paleti, tipografi, görsel dil oluştur
23. **Animasyonlar** — Sayfa geçişleri, mikro-etkileşimler, loading skeleton
24. **Upload güvenliği** — Server-side MIME/magic number/EXIF kontrolü

---

## 📝 GENEL DEĞERLENDİRME

**CraftMatch.be**, MVP aşamasında **sağlam bir temele** sahip. Doğru teknolojiler seçilmiş (Next.js 16 + Supabase), iş modeli (pay-per-lead) veritabanı seviyesinde doğru kurgulanmış, admin paneli beklenenden daha gelişmiş. Token harcama gibi kritik işlemler PostgreSQL RPC ile atomik yapılmış.

Ancak projenin **acilen çözülmesi gereken güvenlik açıkları** var: middleware auth korumasının çalışmaması, session yenileme eksikliği, debug endpoint'in açık olması production'a çıkmadan önce mutlaka kapatılmalı.

En büyük **teknik borç** alanları: test altyapısının sıfır olması, UI komponent kataloğunun dar olması, i18n'nin yarıda kalması ve responsive tasarım eksiklikleri.

Tüm bunlara rağmen proje **doğru yolda** — özellikle admin paneli, token sistemi ve veritabanı tasarımı MVP için yeterli seviyede. Ödeme sistemi (Stripe) beta'ya bırakıldığı için buradaki eksikler (webhook, checkout session) şimdilik tolere edilebilir.
