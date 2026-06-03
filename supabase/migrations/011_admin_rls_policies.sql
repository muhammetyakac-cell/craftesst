-- =============================================
-- 011_admin_rls_policies.sql
-- =============================================

-- Helper function
CREATE OR REPLACE FUNCTION public.is_admin(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id AND role = 'ADMIN'::public.user_role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Admin SELECT & UPDATE
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin(auth.uid()));

-- Professionals: Admin SELECT, UPDATE & DELETE
CREATE POLICY "Admins can view all professionals"
  ON public.professionals FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all professionals"
  ON public.professionals FOR UPDATE
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete all professionals"
  ON public.professionals FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Job Requests: Admin SELECT
CREATE POLICY "Admins can view all job requests"
  ON public.job_requests FOR SELECT
  USING (public.is_admin(auth.uid()));

-- Proposals: Admin SELECT
CREATE POLICY "Admins can view all proposals"
  ON public.proposals FOR SELECT
  USING (public.is_admin(auth.uid()));

-- Token Transactions: Admin SELECT & INSERT
CREATE POLICY "Admins can view all token transactions"
  ON public.token_transactions FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert token transactions"
  ON public.token_transactions FOR INSERT
  WITH CHECK (public.is_admin(auth.uid()));
