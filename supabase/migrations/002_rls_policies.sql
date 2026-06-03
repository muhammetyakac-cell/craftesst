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
