# PLAN.md — Belçika Ev Tamiri & Usta Bulma Platformu
> Bu doküman bir yapay zeka asistanına verilmek üzere hazırlanmıştır.
> Proje bağlamını, iş modelini, teknik mimariyi ve geliştirme yol haritasını eksiksiz içerir.

---

## 1. PROJE KİMLİĞİ

| Alan | Değer |
|---|---|
| Ürün adı | (Henüz belirlenmedi — öneri: **Fixit.be** / **Vakman.be** / **Reparo.be**) |
| Hedef pazar | Belçika (Brüksel önce, sonra Gent + Antwerp, sonra Wallonie) |
| İş modeli | Pay-per-lead (token satışı) — ilerleyen fazda komisyon + abonelik |
| Platform tipi | İki taraflı marketplace: ev sahipleri ↔ serbest ustalar |
| Temel teknoloji | **Next.js 14 (App Router) + Supabase (BaaS) + Vercel (Deploy)** |
| Geliştirici | Tek kurucu, full-stack geliştiriyor |
| Başlangıç bütçesi | ~€4.000 (şirket kuruluşu + hukuki + pazarlama) |
| Şirket yapısı | Belçika SRL/BV |

---

## 2. İŞ MODELİ — TAM AÇIKLAMA

### 2.1 Temel Mantık (Token Modeli)

Platform, **ödeme aracısı değildir**. Para hareketi platformun üzerinden geçmez.
Platform yalnızca "teklif hakkı" satan bir bilgi/aracılık hizmetidir.

**Akış şöyle çalışır:**

1. Ev sahibi platforma kaydolur, talebini girer (iş türü, konum, açıklama, fotoğraf).
2. Usta platform bildirimini alır — ama müşterinin iletişim bilgilerini **göremez**.
3. Usta **token harcayarak** müşteri iletişim bilgilerini açar ve teklif verir.
4. Müşteri ile usta doğrudan anlaşır, ödeme platform dışında gerçekleşir.
5. Platform işin sonucuna karışmaz — sadece lead (talep) sattı.

### 2.2 Token Paket Yapısı (Faz 1)

| Paket | Token | Fiyat | Token Başına Maliyet |
|---|---|---|---|
| Başlangıç | 5 token | €7 | €1.40 |
| **Popüler** | 15 token | €18 | €1.20 |
| Pro | 40 token | €40 | €1.00 |

**Token harcama maliyeti kategoriye göre değişir:**
- Küçük işler (boya, montaj, temizlik): 1 token
- Orta işler (elektrik, tesisat, çilingir): 2 token
- Büyük işler (tadilat, yapı, çatı): 3 token

**Önemli token kuralları (hukuki uyum için):**
- Token yalnızca bu platformda geçerlidir
- Token başka ustaya devredilemez
- Token nakde çevrilemez (iade yok — iptal durumunda platform kredisi)
- Token 90 gün içinde kullanılmazsa sona erer
- İlk kayıtta 3 token hediye (trial)

### 2.3 Neden Bu Model Hukuki Olarak Güvenli

**PSD2 Article 3(k) — Limited Network Exclusion:**
- AB'nin PSD2 direktifi, yalnızca sınırlı bir ağ içinde ve belirli bir hizmet için kullanılabilen ödeme araçlarını düzenleme kapsamı dışında tutar.
- Tokenlar yalnızca bu platformda, yalnızca teklif açmak için kullanılabildiğinden bu muafiyet geçerlidir.
- Belçika'da NBB (National Bank of Belgium) bildirimi, yıllık işlem hacmi €1M'ı geçtiğinde gerekir — başlangıçta gerekmez.

**Platform, ödeme kurumu değildir** — dolayısıyla:
- NBB lisansı gerekmez
- E-money lisansı gerekmez
- PSD2 uyumluluk maliyeti sıfır

**Önemli:** Kullanıcı sözleşmesine (Terms & Conditions) token'ın e-money olmadığını, devredilemez olduğunu ve nakde çevrilemeyeceğini açıkça yazan bir hukuki danışmana €300–500 ödenmesi şiddetle önerilir. Bu ilk adım olmalı.

### 2.4 Gelecek Fazlar (Para Gelince Eklenecek)

**Faz 2 (Ay 6–12):**
- Tamamlanan işler için **%8–12 komisyon** (Stripe Connect ile)
- Premium usta üyeliği: €29/ay (öncelikli listeleme + 20 token/ay dahil)
- Acil servis ücreti: 24 saat içi işlerde %20 ek ücret

**Faz 3 (Ay 13+):**
- Platform üzerinden escrow (Stripe Connect veya Mollie Partner)
- B2B paket: apartman yönetimleri ve ofisler için €150–300/ay sabit bakım paketi
- Sigorta ortaklığı referans komisyonu (AG Insurance, KBC vb.)

---

## 3. PAZAR BAĞLAMI

### 3.1 Neden Belçika'da Boşluk Var

- Houzz'da Brüksel'de yalnızca 13 kayıtlı handyman var
- TrustUp.be kısıtlı ve dijital değil
- Usta bekleme süresi ortalama 2 hafta
- Belçikalı işverenlerin %76'sı nitelikli işçi bulmakta güçlük çekiyor
- Türkiye'de Armut.com bu modeli 192.000+ usta ile kanıtladı
- Belçika'da bu kategoride hiçbir dijital yerel rakip yok

### 3.2 Hedef Kitleler

**Müşteri tarafı:**
- Brüksel'de kiracılar ve ev sahipleri (özellikle expat yoğun mahalleler: Ixelles, Etterbeek, Sint-Gillis)
- Airbnb ev sahipleri (anlık onarım ihtiyacı)
- Küçük apartman yöneticileri

**Usta tarafı:**
- KBO kayıtlı serbest çalışan ustalar
- Kategoriler (öncelik sırasıyla): elektrikçi, tesisatçı, boyacı, doğramacı, fayansçı, çilingir, klima teknisyeni

### 3.3 Fiyat Zemini (Rakipsiz Gelir Gücü)

Belçika'da usta saatlik ücretleri:
- Elektrikçi: €40–70/saat
- Tesisatçı: €50–80/saat
- Boyacı: €35–55/saat

Platform tokeni (€1.40 max) bu fiyatların yanında müşteri için önemsiz. Usta için ise işi kazanma maliyeti çok düşük.

---

## 4. TEKNİK MİMARİ

### 4.1 Tech Stack

```
Frontend:     Next.js 14 (App Router) + TypeScript
Styling:      Tailwind CSS + shadcn/ui
Backend:      Next.js API Routes + Server Actions
BaaS:         Supabase (PostgreSQL + Auth + Storage + Realtime)
ORM:          Supabase JS Client + Supabase Typed (supabase-gen)
Auth:         Supabase Auth (email + Google OAuth + Magic Link)
Payments:     Stripe (token satışı için Stripe Checkout — one-time payment)
Email:        Resend (veya SendGrid) — React Email şablonları
Storage:      Supabase Storage (doküman + fotoğraf yükleme)
Cron Jobs:    Vercel Cron Jobs (Next.js route handlers ile)
Analytics:    Plausible (GDPR uyumlu, Belçika için kritik)
Hosting:      Vercel (otomatik CI/CD, edge network, env vars)
```

### 4.2 Neden Next.js + Supabase + Vercel

| Kriter | Wasp (eski) | Next.js + Supabase + Vercel (yeni) |
|---|---|---|
| Deploy kolaylığı | Fly.io — manuel | Vercel — push to deploy |
| Auth | Wasp built-in | Supabase Auth (battle-tested) |
| Database | Prisma + harici PostgreSQL | Supabase (PostgreSQL + API otomatik) |
| Storage | AWS S3 (ayrı kurulum) | Supabase Storage (entegre) |
| Realtime | Yok | Supabase Realtime (WebSocket) |
| Cron Jobs | PgBoss | Vercel Cron Jobs |
| Type Safety | Prisma types | Supabase generated types |
| Ölçeklenebilirlik | Sınırlı | Vercel Edge + Supabase Pro |
| Ekosistem | Küçük | En büyük JS ekosistemi |

### 4.3 Supabase Mimarisi — Ne Kullanılıyor

- **Database:** PostgreSQL (Supabase Cloud, eu-west-1 — GDPR uyumu)
- **Auth:** Supabase Auth (email/şifre + Google OAuth + Magic Link)
- **Storage:** Supabase Storage buckets (KBO belgeleri, iş fotoğrafları)
- **Row Level Security (RLS):** Her tablo için güvenlik politikaları
- **Edge Functions:** Opsiyonel — Stripe webhook handler için (ya da Next.js API route)
- **Realtime:** Yeni talep bildirimleri için (usta feed'i)

env variable lar için (kurmaya başladığımızda hemen canlıyı her seferinde görmek için bağlayacağız. canlıyı gördüğümüzde anlamlı olsun diye şimdilik türkçe dil seçeneği de olacak.)
NEXT_PUBLIC_SUPABASE_URL=https://tpmtvsoqtljpaihygyct.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_m3QAFdBoAm99sQOxhBc4Jw_Y_2gXBL0


### 4.4 Vercel Mimarisi — Ne Kullanılıyor

- **Environment Variables:** Vercel Dashboard'dan yönetilir (Production / Preview / Development)
- **Vercel Cron Jobs:** `vercel.json` ile tanımlanır, token süresi dolma ve iş sona erme için
- **Edge Middleware:** i18n yönlendirmesi + auth koruması (`middleware.ts`)
- **ISR (Incremental Static Regeneration):** Usta profil sayfaları için SEO optimizasyonu
- **Vercel Analytics:** Yerleşik performans izleme

---

## 5. VERİTABANI ŞEMASI (Supabase PostgreSQL)

Supabase'de tablolar SQL migration olarak yönetilir. `supabase/migrations/` altında tutulur.

```sql
-- =============================================
-- 001_initial_schema.sql
-- =============================================

-- Kullanıcı rolleri
CREATE TYPE user_role AS ENUM ('CUSTOMER', 'PROFESSIONAL', 'ADMIN');

-- Token işlem türleri
CREATE TYPE token_tx_type AS ENUM ('PURCHASE', 'SPEND', 'EXPIRE', 'GIFT');

-- İş aciliyet seviyeleri
CREATE TYPE urgency_level AS ENUM ('NORMAL', 'URGENT', 'EMERGENCY');

-- Bütçe aralıkları
CREATE TYPE budget_range AS ENUM (
  'UNDER_100', 'EUR_100_300', 'EUR_300_500', 'EUR_500_1000', 'OVER_1000', 'UNKNOWN'
);

-- İş durumları
CREATE TYPE job_status AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED', 'CANCELLED');

-- Teklif durumları
CREATE TYPE proposal_status AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN');

-- =============================================
-- profiles tablosu (Supabase auth.users'ı extend eder)
-- =============================================
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  role        user_role NOT NULL DEFAULT 'CUSTOMER',
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Supabase Auth trigger: yeni kayıt olunca profiles tablosuna otomatik ekle
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- service_categories tablosu
-- =============================================
CREATE TABLE service_categories (
  id          SERIAL PRIMARY KEY,
  slug        TEXT UNIQUE NOT NULL,  -- 'electrician' | 'plumber' | 'painter'
  name_nl     TEXT NOT NULL,
  name_fr     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  token_cost  INT NOT NULL DEFAULT 1,  -- 1 | 2 | 3
  icon        TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- professionals tablosu
-- =============================================
CREATE TABLE professionals (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Profil bilgileri
  display_name        TEXT NOT NULL,
  bio                 TEXT,
  phone               TEXT,
  city                TEXT NOT NULL,
  postal_code         TEXT NOT NULL,
  languages           TEXT[] DEFAULT '{}',  -- ['NL', 'FR', 'EN', 'TR']

  -- Doğrulama
  kbo_number          TEXT UNIQUE,
  kbo_verified        BOOLEAN DEFAULT FALSE,
  btw_number          TEXT,
  btw_verified        BOOLEAN DEFAULT FALSE,
  id_verified         BOOLEAN DEFAULT FALSE,
  insurance_verified  BOOLEAN DEFAULT FALSE,

  -- Token cüzdanı
  token_balance       INT NOT NULL DEFAULT 0,

  -- İstatistikler
  avg_rating          FLOAT,
  total_reviews       INT DEFAULT 0,
  completed_jobs      INT DEFAULT 0,

  -- Durum
  is_active           BOOLEAN DEFAULT FALSE,  -- admin onayı sonrası TRUE
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Usta ↔ kategori ilişkisi (many-to-many)
CREATE TABLE professional_categories (
  professional_id   UUID REFERENCES professionals(id) ON DELETE CASCADE,
  category_id       INT REFERENCES service_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (professional_id, category_id)
);

-- =============================================
-- token_packages tablosu
-- =============================================
CREATE TABLE token_packages (
  id                SERIAL PRIMARY KEY,
  name              TEXT NOT NULL,  -- 'starter' | 'popular' | 'pro'
  token_count       INT NOT NULL,   -- 5 | 15 | 40
  price_eur         FLOAT NOT NULL, -- 7 | 18 | 40
  stripe_price_id   TEXT NOT NULL,
  is_active         BOOLEAN DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- token_transactions tablosu
-- =============================================
CREATE TABLE token_transactions (
  id                SERIAL PRIMARY KEY,
  professional_id   UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,

  type              token_tx_type NOT NULL,
  amount            INT NOT NULL,         -- pozitif = kazanım, negatif = harcama
  balance_before    INT NOT NULL,
  balance_after     INT NOT NULL,

  -- Satın alma ise
  stripe_session_id TEXT,
  package_name      TEXT,                 -- 'starter' | 'popular' | 'pro'
  amount_paid       FLOAT,                -- EUR

  -- Harcama ise
  job_request_id    UUID,

  -- Expire tarihi (PURCHASE tipinde dolar)
  expires_at        TIMESTAMPTZ,          -- created_at + 90 gün

  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- job_requests tablosu
-- =============================================
CREATE TABLE job_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id   INT NOT NULL REFERENCES service_categories(id),

  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  city          TEXT NOT NULL,
  postal_code   TEXT NOT NULL,
  urgency       urgency_level NOT NULL DEFAULT 'NORMAL',
  budget        budget_range DEFAULT 'UNKNOWN',
  photos        TEXT[] DEFAULT '{}',  -- Supabase Storage URL'leri

  status        job_status DEFAULT 'OPEN',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  expires_at    TIMESTAMPTZ DEFAULT NOW() + INTERVAL '30 days'
);

-- =============================================
-- proposals tablosu
-- =============================================
CREATE TABLE proposals (
  id                SERIAL PRIMARY KEY,
  job_request_id    UUID NOT NULL REFERENCES job_requests(id) ON DELETE CASCADE,
  professional_id   UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,

  -- Token harcandığında müşteri bilgileri açılır
  token_spent       INT NOT NULL,
  contact_unlocked  BOOLEAN DEFAULT FALSE,

  message           TEXT,
  estimated_price   FLOAT,
  estimated_days    INT,

  status            proposal_status DEFAULT 'PENDING',
  created_at        TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(job_request_id, professional_id)
);

-- token_transactions tablosuna foreign key ekle (circular ref gerekiyor)
ALTER TABLE token_transactions
  ADD CONSTRAINT fk_job_request
  FOREIGN KEY (job_request_id) REFERENCES job_requests(id) ON DELETE SET NULL;

-- =============================================
-- reviews tablosu
-- =============================================
CREATE TABLE reviews (
  id                SERIAL PRIMARY KEY,
  professional_id   UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  reviewer_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  job_request_id    UUID REFERENCES job_requests(id),

  rating            INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment           TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(job_request_id, reviewer_id)  -- bir iş için bir kez yorum
);
```

### 5.1 Row Level Security (RLS) Politikaları

```sql
-- =============================================
-- RLS Politikaları
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Profiles: herkes kendi profilini okuyabilir/güncelleyebilir
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Professionals: kendi profilini güncelleyebilir, herkes onaylı profilleri okuyabilir
CREATE POLICY "Anyone can view active professionals"
  ON professionals FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Professional can update own profile"
  ON professionals FOR UPDATE USING (auth.uid() = user_id);

-- Job Requests: müşteri kendi taleplerini yönetir, ustalar OPEN olanları görür
CREATE POLICY "Anyone can view open jobs"
  ON job_requests FOR SELECT USING (status = 'OPEN');

CREATE POLICY "Customer can manage own jobs"
  ON job_requests FOR ALL USING (auth.uid() = user_id);

-- Proposals: usta kendi tekliflerini görür, müşteri kendi talebine gelen teklifleri görür
CREATE POLICY "Professional sees own proposals"
  ON proposals FOR SELECT
  USING (professional_id IN (
    SELECT id FROM professionals WHERE user_id = auth.uid()
  ));

CREATE POLICY "Customer sees proposals on own jobs"
  ON proposals FOR SELECT
  USING (job_request_id IN (
    SELECT id FROM job_requests WHERE user_id = auth.uid()
  ));

-- Token transactions: sadece ilgili usta görebilir
CREATE POLICY "Professional sees own token transactions"
  ON token_transactions FOR SELECT
  USING (professional_id IN (
    SELECT id FROM professionals WHERE user_id = auth.uid()
  ));

-- Reviews: herkes okuyabilir, sadece müşteri yazabilir
CREATE POLICY "Anyone can read reviews"
  ON reviews FOR SELECT USING (TRUE);

CREATE POLICY "Customer can write review"
  ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
```

---

## 6. NEXT.JS API ROUTES & SERVER ACTIONS

### 6.1 API Routes Yapısı

```
app/
  api/
    auth/
      callback/
        route.ts          (Supabase OAuth callback handler)
    webhooks/
      stripe/
        route.ts          (Stripe webhook handler)
    cron/
      expire-tokens/
        route.ts          (Vercel Cron: nightly token expire)
      expire-jobs/
        route.ts          (Vercel Cron: nightly job expire)
      weekly-digest/
        route.ts          (Vercel Cron: Pazartesi email digest)
    upload/
      route.ts            (Supabase Storage upload presigned URL)
```

### 6.2 Server Actions (app/actions/)

```typescript
// actions/jobs.ts
export async function createJobRequest(formData: FormData) { ... }
export async function markJobCompleted(jobId: string) { ... }
export async function cancelJobRequest(jobId: string) { ... }

// actions/tokens.ts
export async function spendTokenToUnlock(jobRequestId: string) { ... }
export async function purchaseTokenPackage(packageName: string) { ... }

// actions/professionals.ts
export async function registerAsProfessional(data: ProfessionalFormData) { ... }
export async function updateProfessionalProfile(data: Partial<ProfessionalFormData>) { ... }

// actions/admin.ts
export async function approveProfessional(professionalId: string) { ... }
export async function rejectProfessional(professionalId: string, reason: string) { ... }

// actions/reviews.ts
export async function leaveReview(data: ReviewFormData) { ... }
```

### 6.3 Kritik Action: spendTokenToUnlock

```typescript
// actions/tokens.ts
'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function spendTokenToUnlock(jobRequestId: string) {
  const supabase = createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  // Ustanın profilini ve bakiyesini al
  const { data: professional } = await supabase
    .from('professionals')
    .select('id, token_balance, is_active')
    .eq('user_id', user.id)
    .single()

  if (!professional?.is_active) throw new Error('PROFESSIONAL_NOT_ACTIVE')

  // İş kategorisinin token maliyetini al
  const { data: job } = await supabase
    .from('job_requests')
    .select('*, service_categories(token_cost), profiles(email, full_name, phone)')
    .eq('id', jobRequestId)
    .single()

  if (!job || job.status !== 'OPEN') throw new Error('JOB_NOT_AVAILABLE')

  const tokenCost = job.service_categories.token_cost

  // Bakiye kontrolü
  if (professional.token_balance < tokenCost) throw new Error('INSUFFICIENT_TOKENS')

  // Daha önce açıldı mı?
  const { data: existingProposal } = await supabase
    .from('proposals')
    .select('contact_unlocked')
    .eq('job_request_id', jobRequestId)
    .eq('professional_id', professional.id)
    .single()

  if (existingProposal?.contact_unlocked) {
    return { alreadyUnlocked: true, contactInfo: job.profiles }
  }

  // Atomik işlem: Supabase RPC (PostgreSQL function) ile
  const { error } = await supabase.rpc('spend_token_and_unlock', {
    p_professional_id: professional.id,
    p_job_request_id: jobRequestId,
    p_token_cost: tokenCost,
    p_balance_before: professional.token_balance,
  })

  if (error) throw new Error('TRANSACTION_FAILED')

  revalidatePath(`/feed/${jobRequestId}`)
  return { success: true, contactInfo: job.profiles }
}
```

### 6.4 Supabase RPC (Atomik Token İşlemi)

```sql
-- supabase/functions/spend_token_and_unlock.sql
-- Bu PostgreSQL fonksiyonu transaction içinde çalışır (atomik)

CREATE OR REPLACE FUNCTION spend_token_and_unlock(
  p_professional_id   UUID,
  p_job_request_id    UUID,
  p_token_cost        INT,
  p_balance_before    INT
)
RETURNS VOID AS $$
BEGIN
  -- 1. Token bakiyesini düşür
  UPDATE professionals
  SET token_balance = token_balance - p_token_cost,
      updated_at = NOW()
  WHERE id = p_professional_id
    AND token_balance >= p_token_cost;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_TOKENS';
  END IF;

  -- 2. Token transaction logu oluştur
  INSERT INTO token_transactions (
    professional_id, type, amount,
    balance_before, balance_after, job_request_id
  ) VALUES (
    p_professional_id, 'SPEND', -p_token_cost,
    p_balance_before, p_balance_before - p_token_cost,
    p_job_request_id
  );

  -- 3. Proposal oluştur / güncelle (contact_unlocked = TRUE)
  INSERT INTO proposals (job_request_id, professional_id, token_spent, contact_unlocked)
  VALUES (p_job_request_id, p_professional_id, p_token_cost, TRUE)
  ON CONFLICT (job_request_id, professional_id)
  DO UPDATE SET contact_unlocked = TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 6.5 Stripe Webhook Handler

```typescript
// app/api/webhooks/stripe/route.ts

import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: Request) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!
  const supabase = createAdminClient()  // Service role key ile

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return new Response('Webhook signature failed', { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.CheckoutSession
    const professionalId = session.metadata!.professional_id
    const packageName = session.metadata!.package_name

    // Token paketini bul
    const { data: pkg } = await supabase
      .from('token_packages')
      .select('token_count')
      .eq('name', packageName)
      .single()

    // Atomik güncelleme (RPC)
    await supabase.rpc('purchase_tokens', {
      p_professional_id: professionalId,
      p_token_count: pkg.token_count,
      p_stripe_session_id: session.id,
      p_package_name: packageName,
      p_amount_paid: (session.amount_total ?? 0) / 100,
    })
  }

  return new Response('OK', { status: 200 })
}
```

### 6.6 Vercel Cron Jobs

```typescript
// app/api/cron/expire-tokens/route.ts
// Her gece 03:00'da çalışır

export async function GET(req: Request) {
  // Vercel Cron güvenlik kontrolü
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createAdminClient()

  // 90 günden eski kullanılmamış token'ları EXPIRE yap
  const { data: expiredTransactions } = await supabase
    .from('token_transactions')
    .select('professional_id, amount')
    .eq('type', 'PURCHASE')
    .lt('expires_at', new Date().toISOString())
    .gt('amount', 0)

  // Her professional için bakiyeyi güncelle...
  // (detaylı implementasyon)

  return new Response(JSON.stringify({ expired: expiredTransactions?.length ?? 0 }))
}

// app/api/cron/expire-jobs/route.ts
// Her gece 04:00'da çalışır — 30 günden eski açık işleri EXPIRED yap

// app/api/cron/weekly-digest/route.ts
// Her Pazartesi 09:00'da çalışır — haftalık özet emaili gönder
```

---

## 7. VERCEL.JSON — CRON JOB TANIMLARI

```json
{
  "crons": [
    {
      "path": "/api/cron/expire-tokens",
      "schedule": "0 3 * * *"
    },
    {
      "path": "/api/cron/expire-jobs",
      "schedule": "0 4 * * *"
    },
    {
      "path": "/api/cron/weekly-digest",
      "schedule": "0 9 * * 1"
    }
  ]
}
```

---

## 8. STRIPE ENTEGRASYONU

### 8.1 Stripe Dashboard'da Yapılacaklar

1. Üç adet **Stripe Product** oluştur (subscription değil, one-time):
   - `token_starter` — €7.00 (5 token)
   - `token_popular` — €18.00 (15 token)
   - `token_pro` — €40.00 (40 token)

2. Her product için bir **Price** oluştur (recurring değil, `payment` mode)

3. Price ID'lerini Vercel Dashboard'a ekle (Environment Variables):
```env
STRIPE_TOKEN_STARTER_PRICE_ID=price_xxx
STRIPE_TOKEN_POPULAR_PRICE_ID=price_xxx
STRIPE_TOKEN_PRO_PRICE_ID=price_xxx
```

### 8.2 Checkout Session Oluşturma

```typescript
// actions/tokens.ts
export async function purchaseTokenPackage(packageName: string) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  const { data: professional } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single()

  const priceId = getPriceIdByPackage(packageName) // env'den alır

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',  // subscription değil, one-time
    payment_method_types: ['card', 'ideal', 'bancontact'],  // Belçika için Bancontact!
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/wallet?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/wallet?cancelled=true`,
    metadata: {
      professional_id: professional.id,
      package_name: packageName,
    },
  })

  redirect(session.url!)
}
```

**Belçika için önemli:** `bancontact` ödeme yöntemi eklendi — Belçika'da en yaygın ödeme yöntemi.

---

## 9. SAYFA & ROTA YAPISI (Next.js App Router)

```
app/
  [locale]/                     (NL / FR dil prefix'i — middleware ile yönlendir)
    page.tsx                    (Landing page — NL/FR dilli, SEO optimize, ISR)
    layout.tsx                  (Root layout — i18n provider)

    auth/
      login/page.tsx
      signup/page.tsx
      signup/professional/page.tsx   (usta kayıt sayfası)
      callback/page.tsx              (Supabase OAuth redirect handler)

    jobs/
      page.tsx                  (müşteri: talep listele)
      new/page.tsx              (müşteri: yeni talep formu)
      [id]/page.tsx             (müşteri: talep detayı)

    feed/
      page.tsx                  (usta: talep akışı — filtreli)
      [jobId]/page.tsx          (usta: talep detayı — kilit/aç mekanizması)

    wallet/
      page.tsx                  (usta: token bakiye + satın al)

    proposals/
      page.tsx                  (usta: verdiğim teklifler)

    profile/
      [slug]/page.tsx           (usta profil sayfası — herkese açık, ISR)

    settings/
      page.tsx                  (profil düzenleme)
      professional/page.tsx     (usta profil düzenleme)

    admin/
      page.tsx                  (admin dashboard — özet istatistikler)
      professionals/page.tsx    (usta onay listesi)
      professionals/[id]/page.tsx (usta detay + onay/red)
      jobs/page.tsx             (talep yönetimi)
      tokens/page.tsx           (token işlem logları)

  api/
    auth/callback/route.ts
    webhooks/stripe/route.ts
    cron/expire-tokens/route.ts
    cron/expire-jobs/route.ts
    cron/weekly-digest/route.ts
    upload/route.ts
```

---

## 10. KİLİT/AÇ MEKANİZMASI — DETAYLI MANTIK

Bu platformun en kritik özelliği:

```
JobRequest sayfası (usta görünümü — /feed/[jobId]):

[KAPALI DURUM — token harcanmadı]
┌─────────────────────────────────────┐
│ 🔒 Elektrik Arızası — Ixelles       │
│ Posta kodu: 1050                    │
│ Aciliyet: URGENT                    │
│ Bütçe: €100–300                     │
│                                     │
│ İletişim: ████████████              │
│ Telefon: +32 ●●● ●●● ●●●           │
│                                     │
│ [ 2 Token Harcayarak Teklif Ver ]   │
│ Kalan bakiyeniz: 8 token            │
└─────────────────────────────────────┘

[AÇIK DURUM — token harcandı]
┌─────────────────────────────────────┐
│ ✅ Elektrik Arızası — Ixelles       │
│ Posta kodu: 1050                    │
│                                     │
│ İletişim: Marie Dupont              │
│ Telefon: +32 477 123 456            │
│ Email: marie@example.com            │
│                                     │
│ Teklif mesajınızı gönderin →        │
└─────────────────────────────────────┘
```

**Güvenlik notu (GDPR kritik):**
- `job_requests` sorgusu hiçbir zaman `profiles` tablosundan iletişim bilgisi içermez
- `proposals.contact_unlocked = TRUE` olan durumlarda ek bir Supabase RPC ile müşteri iletişim bilgisi döner
- RLS politikaları server-side'da da enforced olduğu için client-side bypass mümkün değil

---

## 11. USTA ONBOARDING AKIŞI

```
Adım 1: Temel kayıt
  - Ad, soyad, email, şifre (Supabase Auth)
  - Supabase Magic Link de sunulabilir (şifresiz giriş)
  - Rol seçimi: "Hizmet arıyorum" vs "Hizmet veriyorum"
  → profiles.role = 'PROFESSIONAL' olarak güncellenir

Adım 2: Profesyonel profil (/auth/signup/professional)
  - İsim (görüntülenen), biyografi
  - Şehir + posta kodu
  - Hizmet kategorileri (çoklu seçim)
  - Konuşulan diller (NL / FR / EN / TR / AR / ...)
  → professionals tablosuna kayıt oluşturulur

Adım 3: Doküman yükleme (Supabase Storage)
  - KBO numarası (metin girişi — ileride KBO API ile doğrulama)
  - BTW/TVA numarası (opsiyonel)
  - Kimlik belgesi (görsel yükleme → Supabase Storage private bucket)
  - Sigorta belgesi (görsel yükleme → Supabase Storage private bucket)
  → Dosyalar `docs/{professional_id}/` altında saklanır
  → Erişim: sadece admin (Supabase Storage RLS)

Adım 4: Bekleme ekranı
  - "Profiliniz inceleniyor (24–48 saat)"
  - Admin panelinde görünür (is_active = FALSE)

Adım 5: Admin onayı (approveProfessional server action)
  - professionals.is_active = TRUE
  - 3 welcome token hediye edilir (token_transactions'a GIFT kaydı + bakiye güncelleme)
  - Hoş geldin emaili gönderilir (Resend + React Email template)
```

---

## 12. ÇOKLU DİL DESTEĞİ (i18n)

Belçika için **zorunlu**: NL (Flemenkçe) + FR (Fransızca)

### 12.1 Next.js i18n Yapılandırması

```typescript
// next.config.ts
const nextConfig = {
  // App Router ile i18n: middleware tabanlı
}

// middleware.ts — dil yönlendirmesi
import { NextRequest, NextResponse } from 'next/server'

const locales = ['nl', 'fr']
const defaultLocale = 'nl'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Auth koruması
  // i18n yönlendirmesi
  // ...
}
```

### 12.2 Dosya Yapısı (next-intl kullanımı önerilir)

```
messages/
  nl.json     (Flemenkçe — tüm UI metinleri)
  fr.json     (Fransızca — tüm UI metinleri)

app/
  [locale]/   (tüm sayfalar bu klasörün altında)
    layout.tsx (NextIntlClientProvider)
```

### 12.3 SEO için Dil-Spesifik Rotalar

```
vakman.be/nl/jobs       (Flemenkçe)
vakman.be/fr/annonces   (Fransızca)
vakman.be/nl/feed       (Flemenkçe — usta akışı)
vakman.be/fr/offres     (Fransızca — usta akışı)
```

Her sayfa için `hreflang` meta tag otomatik eklenir (Next.js Metadata API ile).

---

## 13. GDPR & BELÇİKA MEVZUAT UYUMU

Belçika hem AB GDPR hem de kendi yerel kurallarını uygular.

### 13.1 Zorunlu Önlemler

- **Cookie consent modal** — `react-cookie-consent` veya Cookiebot entegrasyonu
- **Privacy Policy** — Türkçe değil, NL + FR + EN dillerinde olmalı
- **Data retention** — Kullanıcı verisi ne kadar saklanır yazılı olmalı
- **Right to erasure** — Hesap silme özelliği şart (Supabase Auth `deleteUser` API)
- **Plausible analytics** — Google Analytics yerine GDPR uyumlu Plausible

### 13.2 Usta Belgeleri (Supabase Storage)

- Supabase Storage **private bucket** olarak yapılandırılır
- Pre-signed URL ile erişim (tek kullanımlık, süreli)
- Admin dışında kimse göremez (Storage RLS + Policy)
- Supabase Cloud EU region (eu-west-1) — GDPR data residency

### 13.3 Token Sözleşmesi (T&C'ye eklenecek)

- Token elektronik para değildir
- Token platformdan bağımsız değer taşımaz
- Token iade edilmez (sadece platform kredisi olarak)
- Token 90 gün içinde harcanmazsa silinir

### 13.4 Supabase GDPR Uyumu

- Supabase Cloud, GDPR uyumludur (DPA mevcut)
- EU hosting seçeneği (Frankfurt / Dublin region)
- Veri şifreleme rest-at + in-transit (varsayılan)
- Vercel da GDPR uyumludur (EU region seçilebilir)

---

## 14. BAŞLANGIÇ DOSYA YAPISI (Next.js App Router)

```
craftmatch.be/
  app/
    [locale]/
      (auth)/
        login/page.tsx
        signup/page.tsx
        signup/professional/
          page.tsx
          components/
            Step1BasicInfo.tsx
            Step2Categories.tsx
            Step3Documents.tsx
            Step4Waiting.tsx
      (customer)/
        jobs/
          page.tsx
          new/page.tsx
          [id]/page.tsx
      (professional)/
        feed/
          page.tsx
          [jobId]/page.tsx
        wallet/page.tsx
        proposals/page.tsx
      (shared)/
        profile/[slug]/page.tsx
        settings/page.tsx
      (admin)/
        admin/
          page.tsx
          professionals/page.tsx
          professionals/[id]/page.tsx
          jobs/page.tsx
          tokens/page.tsx
      layout.tsx
      page.tsx                (Landing page)
    api/
      auth/callback/route.ts
      webhooks/stripe/route.ts
      cron/
        expire-tokens/route.ts
        expire-jobs/route.ts
        weekly-digest/route.ts
      upload/route.ts

  components/
    ui/                       (shadcn/ui bileşenleri)
      button.tsx
      card.tsx
      dialog.tsx
      badge.tsx
      ...
    job/
      JobCard.tsx
      JobFeed.tsx
      UnlockButton.tsx
      JobStatusBadge.tsx
    professional/
      ProfessionalCard.tsx
      ProfessionalProfile.tsx
    token/
      TokenBadge.tsx
      TokenWallet.tsx
      TokenPackageCard.tsx
    layout/
      Navbar.tsx
      LanguageSwitcher.tsx
      Footer.tsx
    shared/
      StarRating.tsx
      CategoryBadge.tsx
      UploadDropzone.tsx

  lib/
    supabase/
      client.ts               (Browser client — useSupabaseClient hook)
      server.ts               (Server component client — cookies())
      admin.ts                (Service role client — webhook vs.)
      middleware.ts           (Middleware client)
      types.ts                (supabase gen types — otomatik üretilir)
    stripe/
      client.ts
      helpers.ts
    email/
      resend.ts
      templates/
        WelcomeEmail.tsx      (React Email)
        NewJobNotification.tsx
        TokenLowWarning.tsx
        WeeklyDigest.tsx
    utils.ts
    constants.ts              (token paket config, kategori listesi)

  actions/
    jobs.ts
    tokens.ts
    professionals.ts
    reviews.ts
    admin.ts

  messages/
    nl.json
    fr.json

  supabase/
    migrations/
      001_initial_schema.sql
      002_rls_policies.sql
      003_rpc_functions.sql
      004_seed_categories.sql
    config.toml               (local dev config)

  public/
    images/
    icons/

  middleware.ts               (i18n + auth koruması)
  next.config.ts
  vercel.json                 (cron job tanımları)
  tailwind.config.ts
  tsconfig.json
  package.json
  .env.local                  (local dev — .gitignore'da)
  .env.example                (örnek değişkenler — repo'da)
```

---

## 15. GELİŞTİRME FAZ PLANI

### Faz 1 — MVP (Mevcut Durum - Tamamlananlar & Kalanlar)

**Hedef:** Brüksel'de 50 usta, 20 müşteri talebini işleyebilen çalışan sistem.

**Görevler (Tamamlananlar):**
- [x] Next.js projesi oluşturuldu (Güncel Next.js 16/Turbopack ve Tailwind v4 tabanlı sürüm kurulu)
- [x] Supabase projesi oluşturuldu
- [x] Supabase migration dosyaları yazıldı ve uygulandı (001'den 011'e kadar tüm tablolar, RLS'ler, trigger'lar ve RPC'ler veritabanına basıldı)
- [x] Supabase Auth kurulumu tamamlandı (email/şifre tabanlı auth aktif)
- [x] RLS (Row Level Security) politikaları yazıldı ve test edildi
- [x] User role sistemi kuruldu (CUSTOMER / PROFESSIONAL / ADMIN rolleri ayrıldı)
- [x] Usta onboarding akışı (Kayıt + profil bilgileri + KBO/id belgeleri yükleme adımları) tamamlandı
- [x] Müşteri talep oluşturma formu oluşturuldu (Kategori ve şehir bazlı otomatik doldurma / yönlendirme desteğiyle)
- [x] Usta talep akışı (feed) sayfası tamamlandı
- [x] **spendTokenToUnlock** server action + Supabase RPC (usta token harcama ve iletişim açma mekanizması) tamamlandı
- [x] Admin usta onay paneli (admin rolündeki kullanıcılar için usta evraklarını inceleme, onay/red ve hediye token tanımlama akışı) tamamlandı
- [x] Vercel deploy (main branch -> production entegrasyonu) tamamlandı
- [x] Vercel environment variables ayarlandı
- [x] Temel NL + FR çeviri desteği landing page (`/[locale]`) seviyesinde tamamlandı

**Görevler (Sıradaki MVP Adımları - Devam Edenler):**
- [ ] **Usta Profil Sayfaları (`/[locale]/profile/[slug]/page.tsx`)**: Teklif veren ustaların KBO onaylarını, puan ortalamalarını, tamamladıkları iş sayılarını ve aldıkları müşteri yorumlarını gösteren şık bir profil detay sayfasının tamamlanması.
- [ ] **Panellerin Çoklu Dil Yerelleştirmesi (i18n)**: Müşteri paneli, usta paneli, giriş/kayıt sayfaları ve cüzdan sayfasının Flemenkçe (NL) ve Fransızca (FR) dillerini tamamen destekleyecek şekilde yerelleştirilmesi.

**Görevler (MVP'de Ertelenenler - Faz 2'ye Aktarılanlar):**
- [ ] Stripe token paketi satışı (one-time payment + Bancontact) *(Ertelendi - Ay 3 / Faz 2)*
- [ ] Stripe webhook → token bakiye güncelleme (Supabase RPC) *(Ertelendi - Ay 3 / Faz 2)*

**MVP'de olmayacak:**
- Cron jobs (ilk aşamada manuel kontrol)
- B2B paket
- Komisyon modeli

### Faz 2 — Büyüme (Ay 3–6)

- [ ] **Stripe Token Satışı ve Bancontact Entegrasyonu** (Cüzdandan gerçek zamanlı token alımı)
- [ ] **Usta Portfolyo ve Galeri Alanı** (Ustaların yaptıkları işlere ait referans görsel yükleyebilmesi)
- [ ] **Adım Adım İş Talebi Sihirbazı** (Multi-step Job Request Wizard)
- [ ] **Tekliflere Belge/Fotoğraf Ekleme Desteği** (Ustanın teklif verirken dosya yükleyebilmesi)
- [ ] **Sayfa İçi Anlık Bildirimler** (Toast notifications & sayfa içi bildirim merkezi)
- [ ] Review & rating sistemi veritabanı entegrasyonu (Müşterilerin iş tamamlandıktan sonra yorum yapabilmesi - veritabanı hazır, UI cilalanacak)
- [ ] Vercel Cron Jobs aktif et (token ve iş sona erme)
- [ ] Email bildirim sistemi (Resend + React Email — yeni talep, token bitti vb.)
- [ ] Supabase Realtime ile anlık feed güncellemesi
- [ ] Premium usta üyeliği (Stripe subscription)
- [ ] Gent + Antwerp genişlemesi (içerik ve SEO)
- [ ] Plausible analytics kurulumu
- [ ] Performans optimizasyonu (ISR usta profil sayfaları)
- [ ] Mobile-responsive iyileştirme

### Faz 3 — Ölçek (Ay 7–12)

- [ ] Stripe Connect (komisyon modeli)
- [ ] B2B paket (apartman yönetimleri)
- [ ] Wallonie genişlemesi (Liège, Charleroi)
- [ ] Yapay zeka: iş tanımından otomatik kategori + fiyat tahmini
- [ ] PWA yapılandırması (iOS/Android)
- [ ] Supabase Pro'ya geç (daha fazla bant genişliği + destek)

---

## 16. ORTAM DEĞİŞKENLERİ

### 16.1 Vercel Dashboard'a Eklenecekler

Vercel'de Production / Preview / Development için ayrı ayrı tanımlanabilir.

```env
# =============================================
# SUPABASE
# =============================================
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...           # public — client-side güvenli
SUPABASE_SERVICE_ROLE_KEY=eyJ...               # gizli — sadece server-side

# =============================================
# STRIPE
# =============================================
STRIPE_SECRET_KEY=sk_live_...                  # gizli — sadece server-side
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_... # public — client-side güvenli
STRIPE_WEBHOOK_SECRET=whsec_...                # webhook imza doğrulama

STRIPE_TOKEN_STARTER_PRICE_ID=price_...
STRIPE_TOKEN_POPULAR_PRICE_ID=price_...
STRIPE_TOKEN_PRO_PRICE_ID=price_...

# =============================================
# APP
# =============================================
NEXT_PUBLIC_APP_URL=https://vakman.be          # production URL
NEXT_PUBLIC_DEFAULT_LOCALE=nl

# =============================================
# EMAIL (Resend önerilir)
# =============================================
RESEND_API_KEY=re_...
FROM_EMAIL=noreply@vakman.be
ADMIN_EMAIL=admin@vakman.be

# =============================================
# CRON GÜVENLIK
# =============================================
CRON_SECRET=...                                # Vercel Cron Authorization header

# =============================================
# ANALYTICS
# =============================================
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=vakman.be

# =============================================
# TOKEN YAPILANDIRMA (constants.ts'e de taşınabilir)
# =============================================
TOKEN_EXPIRY_DAYS=90
WELCOME_TOKEN_GIFT=3
```

### 16.2 .env.local (Yerel Geliştirme)

```env
# Supabase local dev (supabase start ile)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   # supabase status çıktısından
SUPABASE_SERVICE_ROLE_KEY=eyJ...       # supabase status çıktısından

# Stripe test keys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...        # stripe listen --forward-to localhost:3000/api/webhooks/stripe

NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=local-dev-secret
```

---

## 17. BAŞLANGIÇ KOMUTLARI

```bash
# 1. Next.js projesi oluştur
npx create-next-app@latest craftmatch.be \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd craftmatch.be

# 2. Supabase CLI kur (global)
npm install -g supabase

# 3. Bağımlılıkları yükle
npm install @supabase/supabase-js @supabase/ssr
npm install stripe @stripe/stripe-js
npm install resend react-email @react-email/components
npm install next-intl
npm install @radix-ui/react-dialog @radix-ui/react-select   # shadcn/ui bağımlılıkları
npm install lucide-react
npm install clsx tailwind-merge

# 4. shadcn/ui kur
npx shadcn@latest init
npx shadcn@latest add button card dialog badge input label select textarea

# 5. Supabase local dev başlat
supabase init
supabase start
# → NEXT_PUBLIC_SUPABASE_URL ve ANON_KEY terminal çıktısından al

# 6. Migration uygula
supabase db push
# veya geliştirme sırasında:
supabase migration new initial_schema
# (dosyayı yaz)
supabase db reset

# 7. TypeScript types üret (schema değiştikçe tekrarla)
supabase gen types typescript --local > lib/supabase/types.ts

# 8. Dev server başlat
npm run dev

# 9. Stripe webhook local dinle (ayrı terminal)
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# 10. Vercel deploy (hazır olunca)
npm install -g vercel
vercel login
vercel --prod
# → Vercel Dashboard'dan environment variables ekle
# → Supabase Dashboard'dan Vercel entegrasyonu ekle (otomatik env sync)
```

---

## 18. ÖNEMLİ HATIRLATMALAR (Yapay Zekaya Not)

1. **Token = lead satışı**, ödeme aracılığı değil. `spendTokenToUnlock` server action'ı her zaman Supabase RPC (PostgreSQL transaction) üzerinden çalışmalı — asla iki ayrı Supabase sorgusu ile değil.

2. **Stripe mode: 'payment'** (subscription değil) kullanılmalı. Belçika için `bancontact` ödeme yöntemi eklenmeli.

3. **KBO numarası doğrulama** MVP'de manuel (admin kontrol) — ileride Belçika KBO Public Search API ile otomatikleştirilebilir.

4. **Çift rol sorunu:** Bir kullanıcı hem müşteri hem usta olabilir — `profiles.role` alanı bunu yönetir. Farklı dashboard görünümü için rol kontrolü middleware ve layout seviyesinde yapılmalı.

5. **Token bakiyesi her zaman sunucu tarafında hesaplanmalı** — `professionals.token_balance` alanı Supabase RLS ile korunur, client-side'da gösterilen değer sadece görseldir.

6. **GDPR:** Müşteri iletişim bilgileri (telefon, email) token harcanmadan hiçbir query'de dönmemeli. Supabase RLS politikaları bu güvenceyi server-side'da sağlar. API route'larında da ekstra kontrol eklenmeli.

7. **Dil seçimi:** `next-intl` kullan. `middleware.ts` üzerinden dil prefix'i ile yönlendir (`/nl/`, `/fr/`). Her sayfada `hreflang` meta tag ekle.

8. **Admin erişimi:** `profiles.role = 'ADMIN'` kontrolü middleware'de yapılmalı. Supabase'de admin RLS politikaları ayrıca tanımlanmalı.

9. **Supabase Realtime:** Usta feed'inde yeni talep bildirimlerinde gerçek zamanlı güncellemeler için `supabase.channel().on('postgres_changes', ...)` kullanılabilir.

10. **Vercel Preview Deployments:** Her PR için otomatik preview URL oluşur. Supabase entegrasyonu ile preview'lar için ayrı branch database kullanılabilir (Supabase Branching — Pro plan).

11. **`createServerClient` vs `createBrowserClient`:** Supabase SSR paketinden doğru client kullanılmalı. Server components, server actions ve route handlers için `createServerClient` (cookies ile); client components için `createBrowserClient`.

12. **`SUPABASE_SERVICE_ROLE_KEY` sadece server-side** — Stripe webhook, admin actions ve cron jobs dışında kullanılmamalı. `NEXT_PUBLIC_` prefix'i hiçbir zaman eklenmemeli.

---

*Son güncelleme: Haziran 2026 — Mimari: Next.js 14 + Supabase + Vercel. Bu doküman proje geliştikçe güncellenmelidir.*
