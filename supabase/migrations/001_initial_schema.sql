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
