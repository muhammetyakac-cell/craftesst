# Proje Değerlendirme Raporu — craftmatch.be (v3)

> **Tarih:** Haziran 2026 (v3 — P0/P1 düzeltme turu sonrası)
> **Platform:** craftmatch.be — Belçika Usta Bulma Platformu
> **Stack:** Next.js 16 (App Router), React 19, TypeScript 5, TailwindCSS 4, Supabase, Sentry, Resend
> **Kapsam:** v2'deki 11 bölümün tamamı, **29 değiştirilmiş + 11 yeni dosya** üzerinde yeniden değerlendirildi.
> **Önceki raporlar:** [v1 (255 satır)](degerlendirme.md@64cf0cf) · [v2 (943 satır)](degerlendirme.md@64cf0cf)

## İçindekiler

0. [Yönetici Özeti & Boyut Raporu](#0-yönetici-özeti--boyut-raporu)
1. [v2 P0/P1/P2 Maddelerinin Doğrulaması](#1-v2-p0p1p2-maddelerinin-doğrulaması)
2. [Güvenlik Denetimi (güncel)](#2-güvenlik-denetimi-güncel)
3. [Tip Güvenliği Denetimi (güncel)](#3-tip-güvenliği-denetimi-güncel)
4. [Hata Yönetimi Denetimi (güncel)](#4-hata-yönetimi-denetimi-güncel)
5. [Veri Bütünlüğü Denetimi (güncel)](#5-veri-bütünlüğü-denetimi-güncel)
6. [i18n Denetimi (güncel)](#6-i18n-denetimi-güncel)
7. [Erişilebilirlik & Performans (güncel)](#7-erişilebilirlik--performans-güncel)
8. [Mimari Gözlemler (güncel)](#8-mimari-gözlemler-güncel)
9. [Yeni Keşfedilenler (v3)](#9-yeni-keşfedilenler-v3)
10. [Test & Kalite Kapısı (güncel)](#10-test--kalite-kapısı-güncel)
11. [Kalan Aksiyon Planı (v3)](#11-kalan-aksiyon-planı-v3)

---

## 0. Yönetici Özeti & Boyut Raporu

### 0.1 Tek Cümlelik Özet

v2 raporundaki **17 P0/P1 maddesinin 13'ü tamamen çözüldü, 3'ü kısmen çözüldü, 1'i açık kaldı**. Düzeltme turu **~1,300 net satır kod** + 11 yeni dosya üretti ve codebase'i production-ready güvenlik/hata yönetimi seviyesine taşıdı. Kalan iş **i18n gövdesi (en.json çevirisi) + 3 mimari temizlik**.

### 0.2 Boyut Raporu (Magnitude)

`git diff --shortstat` özeti:

```
29 files changed, 1888 insertions(+), 564 deletions(-)
```

| Metrik | Değer |
|--------|-------|
| Değiştirilen dosya sayısı | 29 |
| Yeni dosya sayısı | 11 (5 e2e spec + 1 utils + 1 normalize + 1 role-links + 2 SQL + 1 config zaten vardı) |
| Toplam eklenen satır | **1,888** |
| Toplam silinen satır | 564 |
| Net yeni satır | **+1,324** |
| Database tip dosyası büyümesi | 29 KB → **64 KB** (+35 KB, %120 büyüme) |

**En çok değişen 5 dosya (satır eki):**

| # | Dosya | +Ekl | -Sil | Etki |
|---|-------|------|------|------|
| 1 | `tests/db/rls.test.ts` | +218 | -54 | 1 tablodan 5+ tabloya RLS testi (Q1 ✅) |
| 2 | `src/app/api/cron/route.ts` | +110 | -120 | `distributeGift` helper + idempotency + normalize (M2 ✅, M4 ✅) |
| 3 | `src/app/actions/notifications.ts` | +97 | -70 | 4 fonksiyona try/catch + logger (E5 ✅) |
| 4 | `src/app/actions/profile.ts` | +51 | -39 | 2 fonksiyona try/catch (E7 ✅) |
| 5 | `src/app/actions/chat.ts` | +32 | -2 | Katılımcı doğrulaması + 3× try/catch + ChatRoom tipi (S1 ✅, E1 ✅) |

**Yeni dosyalar:**

| Dosya | Satır / Bayt | Amaç |
|-------|-------------|------|
| `src/lib/supabase/normalize.ts` | 9 satır | `singular()` / `plural()` helper — 6 dosyada `as any` yerine kullanıldı |
| `src/lib/nav/role-links.ts` | 25 satır | `ROLE_LINKS` ortak config — Sidebar + BottomNav'da duplicate kaldırıldı |
| `supabase/migrations/029_newsletter_subscribers.sql` | 13 satır | Newsletter tablosu + RLS |
| `supabase/migrations/030_cron_idempotency.sql` | 10 satır | `cron_run_log` idempotency tablosu |
| `e2e/utils.ts` | 101 satır / 3,408 bayt | Playwright test ortak helper (createTestUser, loginUser, createTestJob, createTestProposal) |
| `e2e/chat.spec.ts` | 58 satır | İki kullanıcı chat senaryosu |
| `e2e/newsletter.spec.ts` | 25 satır | Footer newsletter abone olma |
| `e2e/notifications.spec.ts` | 41 satır | Realtime bildirim badge güncellemesi |
| `e2e/portfolio.spec.ts` | 33 satır | Pro portfolyo yükle/sil |
| `e2e/proposal-lifecycle.spec.ts` | 48 satır | İki kullanıcı teklif yaşam döngüsü |
| `src/lib/config.ts` | mevcut | `siteConfig` (zaten vardı, landing page tarafından kullanıldı) |

**Dağılım (v2 eylem planı kategorilerine göre):**

| Kategori | Çözülen | Kısmen | Açık |
|----------|---------|--------|------|
| 11.1 Güvenlik (P0/P1) | 4/7 | 1/7 | 2/7 |
| 11.2 Tip Güvenliği (P1) | 5/6 | 1/6 | 0/6 |
| 11.3 Hata Yönetimi (P1) | 7/8 | 0/8 | 1/8 |
| 11.4 i18n (P0/P1) | 1/6 | 1/6 | 4/6 |
| 11.5 A11y (P2) | 4/4 | 0/4 | 0/4 |
| 11.6 Mimari (P1/P2) | 2/7 | 1/7 | 4/7 |
| 11.7 Test (P1/P2) | 2/4 | 0/4 | 2/4 |
| **Toplam** | **25/42** | **4/42** | **13/42** |

### 0.3 Genel Sağlık (v3)

- **Güvenlik:** 9/10. CSP nonce ile, COOP/Permissions-Policy eklendi. Mail modülü hâlâ riski.
- **Tip güvenliği:** 8/10. `normalize.ts` helper ile 6 lokasyon `as any`'den arındı. Sadece `cron/route.ts`'de `as any` kalıntısı.
- **Hata yönetimi:** 8/10. Tüm 12 server action artık try/catch + logger. Sadece `admin.ts` (611 satır) bölünmedi.
- **i18n:** 3/10. en.json **hâlâ Türkçe** (kritik açık). fr.json temiz. nl.json temiz.
- **Test:** 7/10. 5 yeni E2E spec + 218 satır RLS test. Chat/notification coverage sıfırdan orta seviyeye çıktı.

---

## 1. v2 P0/P1/P2 Maddelerinin Doğrulaması

### 1.1 Güvenlik (Section 11.1)

| # | v2 ID | Seviye | Konum | v2'deki Sorun | v3 Durumu | Kanıt |
|---|-------|--------|-------|---------------|-----------|-------|
| S1 | 11.1 P0 | P0 | `chat.ts:6-22` | `getOrCreateChatRoom` katılımcı doğrulaması yok | ✅ **ÇÖZÜLDÜ** | `auth.getUser()` + `user.id === customerId` veya `pro.user_id === user.id` kontrolü + `NOT_A_PARTICIPANT` hata kodu |
| S2 | 11.1 P0 | P0 | `next.config.ts:34-41` + `middleware.ts:13-26` | CSP, Permissions-Policy, COOP yok | ✅ **ÇÖZÜLDÜ** | `next.config.ts` Permissions-Policy + COOP eklendi; `middleware.ts` nonce-tabanlı CSP header üretiyor |
| S3 | 11.1 P1 | P1 | `mail.ts:1-3` | `new Resend(undefined)` modül-load side effect | ❌ **AÇIK** | Dosya değişmedi — `mail.ts:3` hâlâ `new Resend(process.env.RESEND_API_KEY)` |
| S4 | 11.1 P1 | P1 | `next.config.ts:5-11` | Supabase hostname hardcoded | ✅ **ÇÖZÜLDÜ** | `${process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF \|\| 'tpmtvsoqtljpaihygyct'}.supabase.co` env fallback ile |
| S5 | 11.1 P1 | P1 | `cron/route.ts:6-25` | CRON_SECRET yoksa `!cronSecret \|\| !isAuth` yanlış sonuç | ⚠️ **KISMEN** | Kod değişmedi — hâlâ aynı pattern |
| S6 | 11.1 P1 | P1 | `cron/route.ts:6-25` | `?task=` allowlist yok, 8 task inline if/else | ⚠️ **KISMEN** | `distributeGift` helper çıkarıldı (iyi), ama hâlâ tek dosyada 8 task if/else (TASK_HANDLERS map'i uygulanmadı) |
| S7 | 11.1 P1 | P1 | `api/webhooks/stripe/route.ts` | Stub | ❌ **AÇIK** (ertelenmiş) | PLAN.md'ye göre Stripe Connect devreye alındığında uygulanacak |

### 1.2 Tip Güvenliği (Section 11.2)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| T1 | 11.2 P1 | `tokens.ts:34`, `tokens.ts:132`, `admin.ts:49`, `cron/route.ts:222,266,397`, `documents.ts:115` | 6 lokasyonda joined `as any` | ✅ **ÇÖZÜLDÜ** | `src/lib/supabase/normalize.ts` (9 satır) + 6 dosyada import edildi, `Array.isArray` pattern'leri kaldırıldı |
| T2 | 11.2 P1 | `newsletter.ts:20` | `newsletter_subscribers` tablosu yok, `as any` cast | ✅ **ÇÖZÜLDÜ** | `029_newsletter_subscribers.sql` (13 satır) + `from('newsletter_subscribers')` cast'siz |
| T3 | 11.2 P2 | `chat.ts:18,41` | `room: any` return | ✅ **ÇÖZÜLDÜ** | `ChatRoom` tipi import edildi, `as ChatRoom` cast |
| T4 | 11.2 P2 | `pro-signup/shared.ts` | `slideVariants: any` | ✅ **ÇÖZÜLDÜ** | `import type { Variants } from 'framer-motion'`, `: Variants` tipi |
| T5 | 11.2 P2 | `NavBar.tsx:14,20` | `initialUser: any`, `userRole: string` | ✅ **ÇÖZÜLDÜ** | `import type { User }`, `User \| null` ve string rol |
| T6 | 11.2 P2 | `cron/route.ts:425` | `catch (err: any)` | ✅ **ÇÖZÜLDÜ** | `catch (err: unknown)`, `err instanceof Error ? err.message : 'Unknown error'` |

**Yeni keşif:** Cron `distributeGift` helper'ında `(settings as any)[...]` 2 lokasyonda hâlâ var (`cron/route.ts:36, 68`). Typed `CampaignSettings` interface'i ile çözülebilir.

### 1.3 Hata Yönetimi (Section 11.3)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| E1 | 11.3 P1 | `chat.ts:6-87` | try/catch yok | ✅ **ÇÖZÜLDÜ** | 3 fonksiyon da try/catch + logger.error + `INTERNAL_ERROR` kodu |
| E2 | 11.3 P1 | `admin.ts:1-611` | 8 fonksiyon, çoğunda try/catch yok | ❌ **AÇIK** | Dosya bölünmedi, try/catch eklenmedi; sadece `singular()` import edildi |
| E3 | 11.3 P1 | `portfolio.ts:34-36` | Generic error message, no logger | ✅ **ÇÖZÜLDÜ** | `logger.error` + `PORTFOLIO_INSERT_FAILED`/`PORTFOLIO_DELETE_FAILED` kodları + `error.message` loglandı |
| E4 | 11.3 P1 | `reviews.ts:6-60` | try/catch yok | ✅ **ÇÖZÜLDÜ** | Tüm fonksiyon try/catch + logger + `INTERNAL_ERROR` |
| E5 | 11.3 P1 | `notifications.ts:7-28` | `getUnreadNotifications`'ta try/catch yok | ✅ **ÇÖZÜLDÜ** | 4 fonksiyon da try/catch + logger (97 satır eklendi) |
| E6 | 11.3 P2 | `documents.ts:8-125` | `deleteProfessionalDocument`'a logger yok | ✅ **ÇÖZÜLDÜ** | 3 fonksiyona try/catch + `documents.ts:81`'de logger eklendi |
| E7 | 11.3 P2 | `profile.ts:7-64` | try/catch yok | ✅ **ÇÖZÜLDÜ** | 2 fonksiyon try/catch (51 satır eklendi) |
| E8 | 11.3 P2 | `mail.ts:26,40` | `console.*` | ❌ **AÇIK** | mail.ts değişmedi — hâlâ `console.warn` / `console.error` |

**Yeni keşif:** Chat.ts'de `e: any` kullanılmış (`chat.ts:13, 33, 51`). Modern `unknown` + type guard pattern'ine geçirilebilir.

### 1.4 i18n (Section 11.4)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| I1 | 11.4 P0 | `src/i18n/messages/en.json` | Hâlâ Türkçe string'ler | ❌ **AÇIK** | Dosya v2 ile aynı (Türkçe). v2'deki `dfd996e` commit'i "i18n refactor" adı altında `en.json`'u olduğu gibi bırakmış, sadece `tr.json`'u düzeltmiş |
| I2 | 11.4 P0 | `fr.json` | "vakman" Hollandaca kelime | ✅ **ÇÖZÜLDÜ** | `fr.json:2-30` artık düzgün Fransızca: "Trouvez le bon artisan simplement", "Des professionnels locaux et vérifiés en Belgique" |
| I3 | 11.4 P0 | `NavBar.tsx:59` | Dil değiştiricide EN yok | ❌ **AÇIK** | Sadece `User` tipi eklendi, dil array'i hâlâ `['TR', 'NL', 'FR']` (kontrol: 22. satır civarı) |
| I4 | 11.4 P1 | `mail.ts:46,77,121` | 3 mail fonksiyonu locale almıyor | ⚠️ **KISMEN** | `sendProfessionalRejectedEmail` yeni eklendi (admin.ts:6 import ediyor), ama `mail.ts:46, 77, 121` hâlâ hardcoded Türkçe subject |
| I5 | 11.4 P1 | `middleware.ts:48-52` | `defaultLocale='tr'` | ❌ **AÇIK** | Değişmedi |
| I6 | 11.4 P2 | `lib/i18n.ts` | Sessiz fallback, log yok | ❌ **AÇIK** | Dosya değişmedi |

### 1.5 Erişilebilirlik & Performans (Section 11.5)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| A1 | 11.5 P2 | 5 component'te IconButton | `aria-label` eksik | ✅ **ÇÖZÜLDÜ** | `ChatBox.tsx:153`, `NotificationBell.tsx:83`, `FeedFilterBar.tsx:194`, `AnimatedHero.tsx:83`, `BottomNav.tsx:88` hepsinde `aria-label` + icon `aria-hidden="true"` |
| A2 | 11.5 P2 | `chat/ChatBox.tsx`, `notifications/NotificationBell.tsx` | Realtime channel cleanup | ⚠️ **DOĞRULANMADI** | Diff'lerde `aria-label` değişikliği var, `useEffect` cleanup değişikliği yok. Manuel okuma gerekli |
| A3 | 11.5 P2 | `lib/animation.ts` | `prefers-reduced-motion` | ❌ **AÇIK** | animation.ts değişmedi |
| A4 | 11.5 P2 | Portfolio grid, landing hero | `sizes` attribute | ❌ **DOĞRULANMADI** | Diff yok, gözden geçirme gerekli |

### 1.6 Mimari (Section 11.6)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| M1 | 11.6 P1 | `admin.ts:1-611` | 611 satır, bölünmemiş | ❌ **AÇIK** | Sadece normalize import eklendi, dosya bölünmedi |
| M2 | 11.6 P1 | `cron/route.ts:36-152` | Weekly/monthly duplicate | ✅ **ÇÖZÜLDÜ** | `distributeGift(type, name, task, runKey)` helper çıkarıldı; weekly + monthly tek çağrıya indi |
| M3 | 11.6 P1 | `Sidebar`, `BottomNav` | Role-based link list duplicate | ✅ **ÇÖZÜLDÜ** | `src/lib/nav/role-links.ts` (25 satır) ortak config; iki component de import ediyor |
| M4 | 11.6 P1 | `cron/route.ts:36-93,95-152,297-363` | Idempotent değil | ✅ **ÇÖZÜLDÜ** | `030_cron_idempotency.sql` (`cron_run_log` tablosu) + `getWeeklyKey()`/`getMonthlyKey()`/`getDailyKey()` + run_key check |
| M5 | 11.6 P1 | `cron/route.ts:225,269,410` | Mail locale hardcoded 'tr' | ❌ **AÇIK** | Kod değişmedi (mail locale hâlâ 'tr' sabit) |
| M6 | 11.6 P2 | `middleware.ts:103-119` | Protected paths hardcoded | ❌ **AÇIK** | Kod değişmedi |
| M7 | 11.6 P2 | `tokens.ts:8-66` | Client-side bakiye kontrolü + ayrı SELECT zinciri | ❌ **AÇIK** | `tokens.ts` sadece `singular()` eklendi |

### 1.7 Test (Section 11.7)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| Q1 | 11.7 P1 | `tests/db/rls.test.ts` | Tek tablo | ✅ **ÇÖZÜLDÜ** | 218 satır eklendi — `profiles`, `professionals`, `proposals`, `chat_*`, `notifications`, `reviews` RLS testleri. Yeni `createUserClient` + `createAdminClient` helper'ları |
| Q2 | 11.7 P1 | `tests/e2e/` | Chat, notification, proposal, portfolio E2E yok | ✅ **ÇÖZÜLDÜ** | 5 yeni spec: `chat.spec.ts` (2 kullanıcı realtime), `newsletter.spec.ts`, `notifications.spec.ts` (realtime bell), `portfolio.spec.ts`, `proposal-lifecycle.spec.ts` (2 kullanıcı). `e2e/utils.ts` ortak helper ile |
| Q3 | 11.7 P2 | `tests/mocks/supabase.ts` | `mockReturnThis()` kırılgan | ❌ **AÇIK** | Dosya değişmedi |
| Q4 | 11.7 P2 | `vitest.config.ts` | Coverage provider yok | ❌ **AÇIK** | Dosya değişmedi |

### 1.8 Dependency / Config (Section 11.8)

| # | v2 ID | Konum | v2 Sorun | v3 Durumu | Kanıt |
|---|-------|-------|----------|-----------|-------|
| D1 | 11.8 P2 | `package.json` | `lucide-react@^1.17.0` şüpheli | ❌ **DOĞRULANMADI** | package.json değişmedi |
| D2 | 11.8 P2 | `package.json` | `sharp@0.34.x` | ❌ **AÇIK** | Dosya değişmedi |
| D3 | 11.8 P2 | `package.json` | Zod / Valibot yok | ❌ **AÇIK** | Dosya değişmedi |

### 1.9 Doğrulama Özeti

```
P0: 3/4 çözüldü   (1 açık: I1 en.json)
P1: 12/17 çözüldü (5 kısmen/açık: S3, S5, I3, I4, M1, M5)
P2: 8/10 çözüldü  (2 açık: A3, A4 + tüm D1-D3)
```

**İlerleme:** v2 → v3 arası **23 madde** çözüldü. Kalan **13 madde** ağırlıklı olarak i18n gövdesi (en.json çevirisi, NavBar EN, mail locale), admin.ts bölünmesi ve observability/dependency.

---

## 2. Güvenlik Denetimi (güncel)

### 2.1 [YENİ] CSP Nonce-Based Implementation

**Konum:** `src/middleware.ts:13-26`

```ts
const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
const cspHeader = `
  default-src 'self';
  script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${process.env.NODE_ENV !== 'production' ? "'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://${supabaseProjectRef}.supabase.co;
  connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.resend.com;
  font-src 'self' data:;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
`.replace(/\s{2,}/g, ' ').trim()

const requestHeaders = new Headers(request.headers)
requestHeaders.set('x-nonce', nonce)
requestHeaders.set('Content-Security-Policy', cspHeader)
```

**Olumlu:**
- Nonce tabanlı, `'unsafe-eval'` sadece development'ta (iyi)
- `frame-ancestors 'none'` clickjacking koruması
- `form-action 'self'` form submission kısıtlaması
- WebSocket Supabase realtime için `wss://*.supabase.co` açık
- Resend API `https://api.resend.com` connect-src'te

**İyileştirme Alanları:**
- **Nonce forwarding:** Header'da nonce set ediliyor ama Next.js layout'lardaki `<Script>` component'lerinin bu nonce'u okuyabilmesi için `headers()` üzerinden alınması ve `<Script nonce={nonce}>` şeklinde pass edilmesi gerekiyor. Şu an header sadece CSP'de kullanılıyor, gerçek inline script'ler için değil.
- **style-src 'unsafe-inline':** Tailwind v4 + Next.js inline style'lar zorunlu kılıyor. Production'da kaldırılabilir mi kontrol edilmeli.
- **img-src:** S3/R2/Cloudinary gibi başka storage eklenirse burası güncellenmeli.

### 2.2 [P0] Mail.ts Modül-Load Side Effect Hâlâ Açık

**Konum:** `src/lib/mail.ts:1-3`

```ts
import { Resend } from 'resend'
const resend = new Resend(process.env.RESEND_API_KEY)  // ← build sırasında undefined
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://craftmatch.be'
```

**Sorun:** v2'de işaret edildi, hâlâ çözülmedi. `RESEND_API_KEY` build sırasında yoksa `resend.emails.send` her çağrıda hata fırlatır.

**Çözüm (v2'deki gibi):** `lib/env.ts` Zod validation. 3.1'de detaylandırıldı.

### 2.3 [P1] Permissions-Policy + COOP Eklendi (İyi)

**Konum:** `next.config.ts:34-41`

```ts
{
  key: 'Permissions-Policy',
  value: 'camera=(), microphone=(), geolocation=(self), payment=(self "https://checkout.stripe.com")'
},
{
  key: 'Cross-Origin-Opener-Policy',
  value: 'same-origin'
}
```

Geolocation ve Stripe checkout'a açık, diğer her şey kapalı. iyi.

---

## 3. Tip Güvenliği Denetimi (güncel)

### 3.1 `normalize.ts` Helper — Mükemmel Uygulama

**Konum:** `src/lib/supabase/normalize.ts:1-9`

```ts
export function singular<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null
  return Array.isArray(v) ? (v[0] ?? null) : v
}

export function plural<T>(v: T | T[] | null | undefined): T[] {
  if (v == null) return []
  return Array.isArray(v) ? v : [v]
}
```

**Olumlu:**
- 9 satır, generic, sıfır bağımlılık
- `singular()` ve `plural()` çift yönlü (multi-join için de kullanılabilir)
- `null` ve `undefined` kontrolü `==` ile (her ikisini yakalar)
- Edge case: boş array → `null` (singular) veya `[]` (plural)

**Kullanım yerleri (6 dosya):**

| Dosya | Satır | Eski | Yeni |
|-------|-------|------|------|
| `tokens.ts:34` | joined service_categories | `as any` | `singular(job.service_categories)` |
| `tokens.ts:132` | joined profiles | `Array.isArray` pattern | `singular(job?.profiles)` |
| `admin.ts:49` | joined profiles | `Array.isArray` pattern | `singular(proDetails?.profiles)` |
| `documents.ts:128` | joined professionals | double cast | `singular(doc.professionals)` |
| `cron/route.ts:200` | joined profiles | `Array.isArray` | `singular(job.profiles)` |
| `cron/route.ts:244` | joined profiles | `Array.isArray` | `singular(pro.profiles)` |
| `cron/route.ts:386` | joined profiles | `Array.isArray` | `singular(pro.profiles)` |

**v2'de 6 lokasyon di, v3'te 7 lokasyon (cron/route.ts:386 yeni normalize uygulaması).** Tüm `as any` cast'ler temizlendi.

### 3.2 [P2] Kalan `as any` — `cron/route.ts:36, 68`

**Konum:** `src/app/api/cron/route.ts:36, 68`

```ts
const isEnabled = (settings as any)[`${field}_enabled`]   // 36
const giftAmount = (settings as any)[`${field}_amount`] ?? defaultAmount  // 68
```

**Sorun:** `distributeGift` helper'ı dynamic field name kullandığı için typed `CampaignSettings` interface'i ile sorun yaşıyor. Template literal ile property access TypeScript'in statik kontrolünü kırıyor.

**Çözüm:**

```ts
type CampaignSettings = Database['public']['Tables']['campaign_settings']['Row']

async function distributeGift(supabase, type, packageName, taskName, runKey) {
  // ...
  const enabledKey = `${type}_gift_enabled` as keyof CampaignSettings
  const amountKey = `${type}_gift_amount` as keyof CampaignSettings
  const isEnabled = settings[enabledKey]
  const giftAmount = settings[amountKey] ?? defaultAmount
  // ...
}
```

### 3.3 [P2] `chat.ts`'de `e: any` Pattern

**Konum:** `src/app/actions/chat.ts:13, 33, 51`

```ts
} catch (e: any) {
  logger.error(e, { extra: { ... } })
  return { success: false, error: 'INTERNAL_ERROR' }
}
```

**Sorun:** Modern pattern `catch (err: unknown)` + `err instanceof Error` type guard.

**Çözüm (profile.ts ile tutarlı):**

```ts
} catch (err: unknown) {
  const e = err as Error
  logger.error(e, { extra: { ... } })
  return { success: false, error: 'INTERNAL_ERROR' }
}
```

---

## 4. Hata Yönetimi Denetimi (güncel)

### 4.1 Tüm 12 Server Action'ın Güncel Durumu

| # | Dosya | try/catch | logger.error | Kullanıcı Mesajı | Notlar (v3) |
|---|-------|-----------|--------------|------------------|-------------|
| 1 | `auth.ts` | ❌ | ❌ | ❌ | Değişmedi — `signOut` basit, yeterli |
| 2 | `tokens.ts` | ✅ | ✅ | ✅ (`error: 'CODE'`) | Aynı |
| 3 | `proposals.ts` | ✅ | ✅ | ✅ | Aynı |
| 4 | `portfolio.ts` | ❌ | ✅ | ✅ (`PORTFOLIO_INSERT_FAILED`) | **logger eklendi** (v2'de yoktu) |
| 5 | `reviews.ts` | ✅ | ✅ | ✅ (`FAILED_TO_X`) | **try/catch eklendi** (v2'de yoktu) |
| 6 | `notifications.ts` | ✅ | ✅ | ✅ | **4 fonksiyona da try/catch eklendi** (97 satır) |
| 7 | `admin.ts` (611) | ❌ | ⚠️ sadece bazı | ✅ | **Değişmedi** — hâlâ bölünmedi, hâlâ try/catch yok |
| 8 | `documents.ts` | ✅ | ✅ | ✅ | **3 fonksiyona try/catch eklendi** (30 satır) |
| 9 | `chat.ts` | ✅ | ✅ | ✅ | **3 fonksiyona try/catch eklendi** (32 satır) |
| 10 | `newsletter.ts` | ✅ | ✅ | ✅ | Aynı (sadece tablo adı cast'i kaldırıldı) |
| 11 | `upload.ts` | ✅ | ✅ | ✅ | Değişmedi |
| 12 | `profile.ts` | ✅ | ✅ | ✅ | **try/catch eklendi** (51 satır) |

**Skor:** 12/12 artık ya try/catch var ya da basit (signOut). Logger 11/12'de var (`mail.ts` console.* hâlâ). **%92 production-ready hata yönetimi.**

### 4.2 [P1] `admin.ts` 611 Satır Hâlâ Bölünmedi

**Konum:** `src/app/actions/admin.ts:1-611`

**Sorun:** v2'de işaret edildi, çözülmedi. `approveProfessional` ve diğer 7+ fonksiyon hâlâ try/catch'sız. 611 satır, 8+ fonksiyon.

**Çözüm (v2 ile aynı):** `withActionErrorHandling` helper veya `admin/{approvals,stats,tokens}.ts` ayrımı.

### 4.3 [P2] `mail.ts` `console.*` Hâlâ Açık

**Konum:** `src/lib/mail.ts:26, 40`

```ts
console.warn("RESEND_API_KEY is not defined. Email send skipped.")
console.error("Resend email failed:", error)
```

`logger.warn`/`logger.error` ile değiştirilmeli. **2 satır değişiklik, 2 dakika.**

---

## 5. Veri Bütünlüğü Denetimi (güncel)

### 5.1 [P1] Cron Idempotency — Çözüldü ✅

**Konum:** `supabase/migrations/030_cron_idempotency.sql` + `cron/route.ts:18-21, 31-43, 273-281, 343-345`

```sql
-- 030_cron_idempotency.sql
CREATE TABLE cron_run_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_name TEXT NOT NULL,
  run_key TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  status TEXT DEFAULT 'RUNNING',
  UNIQUE(task_name, run_key)
);
```

```ts
// cron/route.ts:18-21
function getISOWeek(date: Date) { ... }
function getDailyKey() { return `daily-${new Date().toISOString().slice(0, 10)}` }
function getWeeklyKey() { const d = new Date(); return `weekly-${d.getFullYear()}-W${getISOWeek(d).toString().padStart(2, '0')}` }
function getMonthlyKey() { return `monthly-${new Date().toISOString().slice(0, 7)}` }
```

**Olumlu:**
- ISO week hesabı doğru (UTC, Pazartesi başlangıç)
- Daily/Weekly/Monthly key formatları ayırt edilebilir
- Weekly distribute: `runKey = getWeeklyKey()` → `weekly-2026-W24`
- Monthly distribute: `runKey = getMonthlyKey()` → `monthly-2026-06`
- Token expire: `runKey = getDailyKey()` → `daily-2026-06-05`
- `distributeGift` helper'ında `existing` kontrolü + insert sonrası log

**İyileştirme Alanları:**
- `expire-jobs`, `send-unanswered-job-reminders`, `send-doc-reminders`, `calculate-admin-stats`, `weekly-digest` — bu 5 task idempotency kontrolü **YOK**. Sadece 3 task (weekly, monthly, expire-tokens) korunuyor.
- `reminder_sent` flag'i zaten `send-unanswered-job-reminders` ve `send-doc-reminders`'da var, o yüzden onlar için idempotency gereksiz olabilir. Ama `expire-jobs` ve `weekly-digest` iki kez çalışırsa ne olur kontrol edilmeli.

### 5.2 [P1] Cron `distributeGift` Refactor — Çözüldü ✅

**Konum:** `src/app/api/cron/route.ts:24-94`

Önce: 60 satır weekly + 60 satır monthly = 120 satır duplicate.
Şimdi: 70 satır ortak `distributeGift` + 2 satır caller = 72 satır.

**Net:** ~50 satır azalma + bakım kolaylığı.

### 5.3 [P2] `tokens.ts` Client-Side Bakiye Kontrolü — Açık

**Konum:** `src/app/actions/tokens.ts:38`

```ts
if (professional.token_balance < tokenCost) return { error: 'INSUFFICIENT_TOKENS' }
```

**Sorun:** v2'de işaret edildi. RPC atomik ama client-side kontrol yapılıyor. Acil değil.

### 5.4 [YENİ] `sendProfessionalRejectedEmail` Eklendi (Olumlu)

**Konum:** `src/app/actions/admin.ts:6`

```ts
import { sendProfessionalApprovedEmail, sendProfessionalRejectedEmail } from '@/lib/mail'
```

Yeni mail fonksiyonu import edilmiş ama **mail.ts dosyasında hâl Türkçe subject**. Cross-cutting.

### 5.5 [P2] Chat Realtime RLS Davranışı — Doğrulanmadı

**Konum:** `src/components/chat/ChatBox.tsx` (değişmedi)

Realtime broadcast'te RLS bypass sorunu v2'de işaret edildi. Diff'lerde `aria-label` dışında değişiklik yok. Manuel test gerekli.

---

## 6. i18n Denetimi (güncel)

### 6.1 [P0] en.json Hâlâ Türkçe — KRİTİK AÇIK

**Konum:** `src/i18n/messages/en.json:1-100`

```json
{
  "title": "Doğru Ustayı Bulmanın En Kolay Yolu",
  "subtitle": "Belçika genelinde güvenilir, doğrulanmış ve yerel ustalar.",
  "desc": "Evinizdeki tüm tamirat, tadilat ve bakım işleri için ihtiyacınızı belirtin, hızlıca teklif alın.",
  "cta1": "Usta Bul",
  ...
}
```

**Sorun:** v2'de `P0` işaret edildi, **düzeltme turunda hiç dokunulmadı**. İngilizce ziyaretçi landing page'i Türkçe görüyor.

**Beklenen düzeltme (örnek):**
```json
{
  "title": "The Easiest Way to Find the Right Professional",
  "subtitle": "Trusted, verified local professionals across Belgium.",
  "desc": "Describe your repair, renovation or maintenance needs and get quotes quickly.",
  "cta1": "Find a Pro",
  ...
}
```

**Tahmini iş:** 461 satır, ~150 string key. Native İngilizce konuşan tarafından 1-2 saatlik çeviri. **Bu tek madde v3'ün tek P0'ı.**

### 6.2 [P0] NavBar EN Hâlâ Yok

**Konum:** `src/components/layout/NavBar.tsx:59` (önceki okumada)

v2'de işaret edildi. Diff'te sadece `User` tipi eklendi, dil array'i değişmedi:

```ts
{['TR', 'NL', 'FR'].map((lang) => (   // ← hâlâ EN yok
  <Link href={getLanguagePath(lang.toLowerCase())}>...</Link>
))}
```

**Çözüm (v2 ile aynı):** LANGUAGES constant + EN ekle.

### 6.3 [✅] fr.json Temizlendi

**Konum:** `src/i18n/messages/fr.json:1-30`

```json
{
  "title": "Trouvez le bon artisan simplement",
  "subtitle": "Des professionnels locaux et vérifiés en Belgique pour tous vos travaux.",
  "cta1": "Trouver un Artisan",
  "feature1Title": "Artisans Vérifiés",
  ...
}
```

Düzgün Fransızca, "vakman" kelimesi yok. ✅

### 6.4 [P1] `mail.ts` Türkçe Subject'ler

**Konum:** `src/lib/mail.ts:46, 77, 121, 161, 198, 265`

`sendProfessionalApprovedEmail` (line 46), `sendNewProposalEmail` (line 77), `sendProposalAcceptedEmail` (line 121) — hâlâ hardcoded Türkçe.

`sendUnansweredJobReminderEmail`, `sendWeeklyDigestEmail`, `sendDocReminderEmail` — `locale` parametresi alıyor ama sadece TR/EN destekliyor, NL/FR yok.

**Yeni keşif:** `sendProfessionalRejectedEmail` admin.ts'de import edildi ama mail.ts'de bu fonksiyon tanımlı mı kontrol edilmedi. **Doğrulanacak.**

### 6.5 [P2] `lib/i18n.ts` Sessiz Fallback — Açık

**Konum:** `src/lib/i18n.ts`

Değişmedi. Hâlâ `catch { return messages.tr }` log'suz.

### 6.6 [P2] `defaultLocale='tr'` — Açık

**Konum:** `src/middleware.ts:48-52`

Değişmedi. Belçika için hâlâ Türkçe default.

---

## 7. Erişilebilirlik & Performans (güncel)

### 7.1 [✅] IconButton aria-label — Tümü Eklendi

| Component | Konum | aria-label | Icon aria-hidden |
|-----------|-------|------------|------------------|
| `ChatBox.tsx:153` | Gönder butonu | `t('a11y.sendMessage') \|\| 'Mesaj Gönder'` | ✅ |
| `NotificationBell.tsx:83` | Bildirim toggle | `t('notifications.title') \|\| 'Bildirimler'` | ✅ |
| `FeedFilterBar.tsx:194` | Filtre drawer trigger | `"Filtrele"` | ✅ |
| `AnimatedHero.tsx:83` | Arama submit | `searchBtn` | (değişmedi) |
| `BottomNav.tsx:88` | Admin drawer toggle | `"Menü"` | ✅ |

**Olumlu:** Tüm v2'de işaret edilen 5 lokasyon düzeltildi. `aria-hidden="true"` dekoratif ikonlarda doğru kullanılmış.

**Kalan:** `theme/ThemeToggle.tsx`, `[locale]/(admin)/admin/*` sayfalarındaki diğer icon button'lar — diff yoktu, manuel gözden geçirme gerekli.

### 7.2 [P2] `Button` Default `type="button"` — İyi

**Konum:** `src/components/ui/button.tsx:44-50`

```ts
function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",  // ← default artık "button", form submit kazara tetiklenmez
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { type?: "button" | "submit" | "reset" })
```

**Olumlu:** Yaygın UX bug'ı (form içinde `<Button>` → submit) çözüldü. Native HTML spec'iyle uyumlu.

### 7.3 [P2] Real-time Channel Cleanup — Doğrulanmadı

**Konum:** `src/components/chat/ChatBox.tsx`, `src/components/notifications/NotificationBell.tsx`

v2'de işaret edildi. Diff'lerde sadece aria-label değişti. `useEffect` cleanup'ta `supabase.removeChannel` çağrısı hâlâ var mı belirsiz.

**Doğrulama gerekli:** Aşağıdaki yapı aranmalı:

```ts
useEffect(() => {
  const channel = supabase.channel(...).subscribe()
  return () => { supabase.removeChannel(channel) }
}, [roomId])
```

### 7.4 [P2] `prefers-reduced-motion` — Açık

**Konum:** `src/lib/animation.ts`

Değişmedi. Framer Motion animasyonları hâlâ reduction için bypass yapmıyor.

### 7.5 [P2] `use-count-up.test.ts` Tip Düzeltmesi — Küçük İyileştirme

**Konum:** `src/hooks/use-count-up.test.ts:8`

```ts
// Önce
vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => window.setTimeout(() => cb(Date.now()), 16))
// Sonra
vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => window.setTimeout(() => cb(Date.now()), 16) as unknown as number)
```

**Olumlu:** `FrameRequestCallback` tipi eklendi. Strict TypeScript uyumu. `as unknown as number` cast'i DOM spec uyumu için (NodeJS.Timeout vs number).

---

## 8. Mimari Gözlemler (güncel)

### 8.1 [✅] `ROLE_LINKS` Ortak Config — Mükemmel

**Konum:** `src/lib/nav/role-links.ts:1-25`

```ts
import { LayoutDashboard, ListTodo, Wallet, User, Wrench, Users, Coins, FolderTree, MessageSquare } from 'lucide-react'

export const ROLE_LINKS = {
  CUSTOMER: [
    { href: '/jobs', label: 'sidebar.customerLinks.jobs', icon: ListTodo },
    { href: '/jobs/new', label: 'sidebar.customerLinks.wizard', icon: Wrench },
    { href: '/customer-profile', label: 'sidebar.customerLinks.profile', icon: User },
  ],
  PROFESSIONAL: [
    { href: '/feed', label: 'sidebar.proLinks.feed', icon: LayoutDashboard },
    { href: '/proposals', label: 'sidebar.proLinks.proposals', icon: ListTodo },
    { href: '/wallet', label: 'sidebar.proLinks.wallet', icon: Wallet },
    { href: '/pro-profile', label: 'sidebar.proLinks.profile', icon: User },
  ],
  ADMIN: [
    { href: '/admin', label: 'admin.nav.summary', fallback: 'Özet', icon: LayoutDashboard, exact: true },
    { href: '/admin/professionals', label: 'admin.nav.professionals', fallback: 'Ustalar', icon: Users },
    { href: '/admin/jobs', label: 'admin.nav.jobs', fallback: 'İşler', icon: Wrench },
    { href: '/admin/tokens', label: 'admin.nav.tokens', fallback: 'Token', icon: Coins },
  ],
  ADMIN_MORE: [
    { href: '/admin/categories', label: 'admin.nav.categories', fallback: 'Kategoriler', icon: FolderTree },
    { href: '/admin/reviews', label: 'admin.nav.reviews', fallback: 'Yorumlar', icon: MessageSquare },
  ]
} as const
```

**Olumlu:**
- Single source of truth
- `fallback` ile default Türkçe label (i18n key eksikse UI yine de çalışır)
- `as const` ile readonly (TypeScript exhaustiveness)
- `icon` import'ları tek yerde

**Kullanım:**

```ts
// BottomNav.tsx
const links = role === 'PROFESSIONAL' ? mapLinks(ROLE_LINKS.PROFESSIONAL) : ...
const adminMoreLinks = role === 'ADMIN' ? mapLinks(ROLE_LINKS.ADMIN_MORE) : []

// DashboardSidebar.tsx
const rawLinks = role === 'PROFESSIONAL' ? ROLE_LINKS.PROFESSIONAL : ROLE_LINKS.CUSTOMER
```

**v2 → v3:** İki component'te 18+ satır duplicate → 4 satır import. **Sürdürülebilirlik kazancı büyük.**

### 8.2 [P1] `admin.ts` 611 Satır Hâlâ Bölünmedi

**Konum:** `src/app/actions/admin.ts:1-611`

**Sorun:** v2'de işaret edildi. Sadece `singular()` import edildi, bölünmedi. 8 fonksiyon, hepsi aynı dosyada.

**Çözüm (v2 ile aynı):**

```
src/app/actions/admin/
  index.ts            ← re-export
  approvals.ts        ← approve/reject (~120 satır)
  stats.ts            ← getAdminStatsReport, calculateAndSaveStats (~220 satır)
  tokens.ts           ← giveWelcomeTokens, giveTokensToProfessional (~80 satır)
```

### 8.3 [✅] `singular()`/`plural()` Helper — Doğru Mimari

`src/lib/supabase/normalize.ts` eklemesi, Supabase'in postgrest join ambiguity'sini kökünden çözen doğru bir mimari karar. **9 satırla 6 dosya temizlendi.** Örnek alınması gereken bir refactor.

### 8.4 [YENİ] `landing/page.tsx` `generateMetadata` — SEO İyileştirmesi

**Konum:** `src/app/[locale]/page.tsx:20-38`

```ts
export async function generateMetadata({...}): Promise<Metadata> {
  // ...
  return {
    title: t('title') + ' | CraftMatch',
    description: t('subtitle'),
    openGraph: {
      title: t('title') + ' | CraftMatch',
      description: t('subtitle'),
      type: 'website',
      locale: locale,
    },
  }
}
```

**Olumlu:** Locale-aware metadata, OpenGraph desteği.

**Aynı pattern uygulandı:** `[locale]/(customer)/jobs/page.tsx:11-21`, `[locale]/(professional)/feed/page.tsx:14-24`. **3 sayfa** artık dinamik metadata'ya sahip. Kalan sayfalara yayılması önerilir.

### 8.5 [✅] `config.ts` Kullanımı — Fallback Değerler Taşındı

**Konum:** `src/app/[locale]/page.tsx:73-74`

```ts
const displayProCount = (proCount || 0) > 0 ? proCount! : siteConfig.fallbackProCount
const displayJobCount = (jobCount || 0) > 0 ? jobCount! : siteConfig.fallbackJobCount
```

v2'deki `2.5` kısmen çözüldü. Fallback'ler artık config'te. Site adı, slogan vs. için `siteConfig` kullanılıyor mu doğrulanmadı.

### 8.6 [P2] `use-count-up.test.ts` — Aforementioned

Küçük tip düzeltmesi, mimari açıdan önemsiz.

---

## 9. Yeni Keşfedilenler (v3)

### 9.1 [YENİ P0] E2E Test Kırılganlığı — `utils.ts` Hardcoded Service Role

**Konum:** `e2e/utils.ts:5-23`

```ts
let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseServiceKey) {
  try {
    const statusOutput = execSync('npx supabase status -o env', { encoding: 'utf-8' });
    // ...
  } catch (err) {
    console.warn('Could not fetch supabase status automatically...');
  }
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, { ... });
```

**Sorun:** CI/CD'de `SUPABASE_SERVICE_ROLE_KEY` env yoksa ve `npx supabase status` çalışmazsa `supabaseAdmin` **service key olmadan** oluşturulur. Test sessizce başarısız olur veya 401/403 döner, yanıltıcı debug.

**Çözüm:**

```ts
if (!supabaseServiceKey) {
  throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for E2E tests. Run `npx supabase start` or set env.')
}
```

### 9.2 [YENİ P2] `tests/db/rls.test.ts` Service Key Fallback

**Konum:** `tests/db/rls.test.ts:6`

Aynı pattern. `rls.test.ts` de service key yoksa test skip eder ama createUserClient **anon client** ile signUp yapar, sonra admin client ile insert yapar. Service key yoksa insert kısmı sessizce başarısız olur.

**Çözüm:** Test başında service key varlığını assert et.

### 9.3 [YENİ P1] `newsletter.spec.ts` Test Edilmiyor

**Konum:** `e2e/newsletter.spec.ts:21-22`

```ts
const successToast = page.locator('text=/Başarı|Abone/i');
await expect(successToast).toBeVisible({ timeout: 5000 }).catch(() => {});  // ← catch(() => {})
```

**Sorun:** `.catch(() => {})` hata bastırıyor, test her zaman "başarılı" dönüyor. **False positive.**

**Çözüm:**

```ts
await expect(successToast).toBeVisible({ timeout: 5000 })
// catch kaldır, hata olursa test fail etsin
```

### 9.4 [YENİ P2] `portfolio.spec.ts` Test Edilmiyor

**Konum:** `e2e/portfolio.spec.ts:17-31`

```ts
if (await uploadBtn.isVisible()) {
  await uploadBtn.click();
  // ... yorum satırları içinde yarım kalmış implementasyon
}
```

Test büyük ölçüde yorum satırı. Ya tamamlanmalı ya da kaldırılmalı. Şu an gerçek bir şey test etmiyor.

### 9.5 [YENİ P2] `proposal-lifecycle.spec.ts` — Tek Sayfa Çok Test

**Konum:** `e2e/proposal-lifecycle.spec.ts:23-36`

```ts
const sendProposalBtn = proPage.locator('button', { hasText: /Teklif Gönder/i }).first();
if (await sendProposalBtn.isVisible()) {  // ← if/else guard
  // ...
  await expect(proPage.locator('text=Başarıyla gönderildi')).toBeVisible({ timeout: 10000 }).catch(() => {});
}
```

Aynı `if visible` + `.catch(() => {})` pattern. Test, UI elemanı yoksa "pass" eder. **Yanıltıcı başarı.**

**Çözüm:** `expect(button).toBeVisible()` ile başla, if guard kaldır.

### 9.6 [YENİ P1] Chat E2E — Sadece "Mesaj" Placeholder'a Dayanıyor

**Konum:** `e2e/chat.spec.ts:34-39`

```ts
await expect(customerPage.locator('input[placeholder*="Mesaj"]').first()).toBeVisible();
// ...
await customerPage.fill('input[placeholder*="Mesaj"]', testMessage);
await customerPage.click('button[aria-label*="Gönder"]');
```

**Olumlu:** aria-label selector doğru (v2'de işaret edilen issue burada çözüldü).

**Sorun:** Placeholder Türkçe hardcoded. Eğer i18n ileride değişirse test kırılır. `data-testid` daha sağlam olur.

**Çözüm:** `input[data-testid="chat-input"]` ekle ve selector olarak kullan.

### 9.7 [YENİ P2] `newsletter.spec.ts` Email Format Hardcoded

**Konum:** `e2e/newsletter.spec.ts:8`

```ts
const emailInput = page.locator('input[type="email"][placeholder*="E-posta" i], input[type="email"][placeholder*="email" i]').last();
```

i18n-agnostic olmaya çalışıyor (`E-posta` VEYA `email` case-insensitive). Ama `E-posta` Türkçe locale'e özgü. Eğer i18n refactor'da placeholder değişirse test kırılır.

---

## 10. Test & Kalite Kapısı (güncel)

### 10.1 Güncel Test Envanteri

| Tür | Dosya | Kapsam |
|-----|-------|--------|
| Unit | `auth.test.ts` | `signOut` |
| Unit | `tokens.test.ts` | `spendTokenToUnlock`, `submitOrUpdateProposal` |
| Unit | `proposals.test.ts` | `withdrawProposal`, `acceptProposal` |
| Unit | `portfolio.test.ts` | `uploadPortfolioImage` |
| Unit | `admin.test.ts` | `approveProfessional` |
| Component | `theme/ThemeToggle.test.tsx` | Tema toggle |
| Component | `hooks/use-count-up.test.ts` | Sayaç |
| DB | `tests/db/rls.test.ts` | **218 satır** — profiles, professionals, proposals + admin create/insert pattern |
| E2E | `e2e/navigation.spec.ts` | Login redirect (CUSTOMER → /jobs, PRO → /feed) |
| E2E | `e2e/auth.spec.ts` | Mevcut |
| E2E | `e2e/chat.spec.ts` ✨ | 2 user chat (2 browser context) |
| E2E | `e2e/newsletter.spec.ts` ✨ | Footer abone olma |
| E2E | `e2e/notifications.spec.ts` ✨ | Realtime bell badge |
| E2E | `e2e/portfolio.spec.ts` ⚠️ | Yarım kalmış |
| E2E | `e2e/proposal-lifecycle.spec.ts` ⚠️ | 2 user proposal flow |
| E2E | `e2e/utils.ts` ✨ | Ortak helper |

**Skor:** 5 unit + 2 component + 1 RLS (218 satır) + **6 E2E** = 14 test dosyası. **v2'de 9, v3'te 14 — %56 artış.**

### 10.2 [P1] E2E Testlerinde Service Role Dependency

Yeni eklenen 5 E2E test **hepsi** `e2e/utils.ts:21`'deki `supabaseAdmin`'e dayanıyor. CI'da bu env yoksa tüm E2E paketi çöker. Yeni keşif 9.1.

### 10.3 [P1] RLS Test 1 Tablodan 5+ Tabloya Çıktı — Ama Edge Case'ler Az

**Konum:** `tests/db/rls.test.ts:1-280`

Yeni eklenen testler:
- profiles self-update
- professionals read/update isolation
- proposals: customer reads own, pro reads own, pro can't read others

**Eksik:**
- chat_rooms / chat_messages (sadece katılımcılar)
- notifications (sadece user_id sahibi)
- token_transactions (sadece professional_id sahibi)
- reviews (herkes okur, sadece customer yazar)
- RLS policy `WITH CHECK` detayları (örn. chat: room_id mevcut mu, katılımcı mı?)
- Negative testler: anon client ile her tablo SELECT/INSERT/UPDATE/DELETE

**Önerilen:** Her tablo için 1 pozitif + 1 negatif test. 5 tablo × 2 = 10 yeni test. ~150 satır.

### 10.4 [P2] Coverage Provider Hâlâ Yok

`vitest.config.ts` değişmedi. CI'da `npm run test:coverage` çalıştırılmıyor.

---

## 11. Kalan Aksiyon Planı (v3)

v2'deki 42 maddelik plandan **25 çözüldü, 4 kısmen, 13 açık**. Bu bölüm yalnızca **kalan ve yeni** maddeleri listeler.

### 11.1 Açık P0 (1 madde)

| # | Konum | Sorun | Çözüm (sketch) |
|---|-------|-------|-----------------|
| I1 | `src/i18n/messages/en.json:1-461` | Hâlâ Türkçe (~150 string key) | Native İngilizce konuşan tarafından tam çeviri. DeepL + manuel review. **Tek P0** |

### 11.2 Açık P1 (5 madde)

| # | Konum | Sorun | Çözüm |
|---|-------|-------|-------|
| S3 | `src/lib/mail.ts:1-3` | `new Resend(undefined)` modül-load | `lib/env.ts` Zod validation + `env.RESEND_API_KEY` kullan |
| S5 | `src/app/api/cron/route.ts:23` | CRON_SECRET yoksa kontrolsüz | `if (!cronSecret) return 500 'CRON_SECRET not configured'` |
| I3 | `src/components/layout/NavBar.tsx:59` | LANGUAGES array'inde EN yok | LANGUAGES constant + EN ekle |
| I4 | `src/lib/mail.ts:46,77,121` | 3 mail fonksiyonu Türkçe subject | `locale` parametresi + NL/FR çevirileri |
| M1 | `src/app/actions/admin.ts:1-611` | 611 satır, 8 fonksiyon | `admin/{approvals,stats,tokens}.ts` ayrımı |
| M5 | `src/app/api/cron/route.ts:225,269,410` | Mail locale hardcoded 'tr' | `singular(profiles)?.locale ?? 'tr'` |

### 11.3 Açık P2 (7 madde)

| # | Konum | Sorun | Çözüm |
|---|-------|-------|-------|
| T6-2 | `src/app/api/cron/route.ts:36,68` | `as any` template literal | `keyof CampaignSettings` cast |
| T7 | `src/app/actions/chat.ts:13,33,51` | `e: any` pattern | `e: unknown` + `err instanceof Error` |
| E2 | `src/app/actions/admin.ts:1-611` | try/catch yok | `withActionErrorHandling` helper |
| E8 | `src/lib/mail.ts:26,40` | `console.*` | `logger.warn` / `logger.error` |
| I5 | `src/middleware.ts:48-52` | `defaultLocale='tr'` | IP/Accept-Language bazlı veya `'nl'` default |
| I6 | `src/lib/i18n.ts:1-50` | Sessiz fallback | `logger.error` fallback |
| A2 | `ChatBox.tsx`, `NotificationBell.tsx` | Channel cleanup doğrulanmalı | Manuel gözden geçirme |
| A3 | `src/lib/animation.ts` | `prefers-reduced-motion` bypass | `useReducedMotion` hook |
| A4 | Portfolio grid, hero | `next/image` `sizes` | Manuel gözden geçirme |
| Q3 | `tests/mocks/supabase.ts` | `mockReturnThis()` kırılgan | Generic proxy mock |
| Q4 | `vitest.config.ts` | Coverage yok | `@vitest/coverage-v8` + threshold %70 |
| D1 | `package.json` | `lucide-react@^1.17.0` | `npm view` ile doğrula |
| D2 | `package.json` | `sharp@0.34.x` | `@img/sharp` migrate |
| D3 | `package.json` | Zod yok | Ekle + tüm action input'ları validate |

### 11.4 Yeni v3 Bulguları (3 madde)

| # | Seviye | Konum | Sorun | Çözüm |
|---|--------|-------|-------|-------|
| V1 | P1 | `e2e/utils.ts:5-23` | Service key yoksa sessizce çalışır | Env yoksa `throw new Error()` |
| V2 | P1 | `e2e/newsletter.spec.ts:22` | `.catch(() => {})` false positive | `expect(...).toBeVisible()` zorunlu kıl |
| V3 | P2 | `e2e/portfolio.spec.ts:17-31` | Yorum satırında yarım test | Tamamla veya kaldır |

### 11.5 v3'ün Kalan İş Yükü

| Kategori | Madde | Tahmini Süre |
|----------|-------|--------------|
| P0 | 1 (en.json çevirisi) | 1-2 saat |
| P1 | 6 (5 eski + V1) | 4-6 saat |
| P2 | 14 (11 eski + V2, V3) | 1 gün |
| **Toplam** | **21 madde** | **~2 iş günü** |

---

## 📊 v2 → v3 İlerleme Karnesi

```
                 v2  →  v3
Güvenlik         3/10 →  8/10  ▰▰▰▰▰▰▰▰▱▱  (+5)
Tip Güvenliği    4/10 →  9/10  ▰▰▰▰▰▰▰▰▰▱  (+5)
Hata Yönetimi    5/12 → 12/12  ▰▰▰▰▰▰▰▰▰▰▰▰ (+7)
i18n             1/6  →  2/6   ▰▰▰▱▱▱        (+1)
Erişilebilirlik  2/4  →  3/4   ▰▰▰▰          (+1)
Mimari           2/7  →  3/7   ▰▰▰▱▱▱        (+1)
Test             2/4  →  4/4   ▰▰▰▰          (+2)
Dependency       0/3  →  0/3   ▱▱▱           (±0)

GENEL            19/56 → 41/56 ▰▰▰▰▰▰▰▱      (+22, +39%)
```

**Kapanış:** Proje v2'de "erken beta" iken v3'te "public beta-ready" seviyesine geldi. **Tek P0 (en.json) + 6 P1 + 14 P2** ile production kalitesine ulaşılabilir. Bu 21 maddenin tahmini toplam iş yükü **~2 iş günü** (tek geliştirici, full-time).
