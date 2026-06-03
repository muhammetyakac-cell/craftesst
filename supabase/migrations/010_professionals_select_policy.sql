-- =============================================
-- 010_professionals_select_policy.sql
-- =============================================

CREATE POLICY "Professionals can view own profile"
  ON public.professionals FOR SELECT
  USING (auth.uid() = user_id);
