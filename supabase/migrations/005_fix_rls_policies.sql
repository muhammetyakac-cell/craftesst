-- =============================================
-- 005_fix_rls_policies.sql
-- =============================================

-- 1. Allow users to insert their own professional profile during onboarding
CREATE POLICY "Users can insert own professional profile"
  ON professionals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 2. Enable RLS on professional_categories and allow professionals to manage their own categories
ALTER TABLE professional_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Professional can manage own categories"
  ON professional_categories FOR ALL
  USING (professional_id IN (
    SELECT id FROM professionals WHERE user_id = auth.uid()
  ));

-- 3. Allow professionals to update their own proposals (e.g. submit message, price, days)
CREATE POLICY "Professional can update own proposals"
  ON proposals FOR UPDATE
  USING (professional_id IN (
    SELECT id FROM professionals WHERE user_id = auth.uid()
  ));

-- 4. Fix profiles SELECT policy so professionals can read customer details if they have unlocked them, and vice versa
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

CREATE POLICY "Users can read own profile and unlocked ones"
  ON profiles FOR SELECT
  USING (
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM job_requests j
      JOIN proposals p ON p.job_request_id = j.id
      JOIN professionals pro ON pro.id = p.professional_id
      WHERE (
        -- Professional reading customer profile
        (j.user_id = profiles.id AND pro.user_id = auth.uid() AND p.contact_unlocked = TRUE)
        OR
        -- Customer reading professional profile
        (pro.user_id = profiles.id AND j.user_id = auth.uid() AND p.contact_unlocked = TRUE)
      )
    )
  );
