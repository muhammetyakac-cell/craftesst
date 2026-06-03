-- =============================================
-- 013_admin_extra_rls_policies.sql
-- =============================================

-- Job Requests: Admin UPDATE & DELETE
CREATE POLICY "Admins can update all job requests"
  ON public.job_requests FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete all job requests"
  ON public.job_requests FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Proposals: Admin UPDATE & DELETE
CREATE POLICY "Admins can update all proposals"
  ON public.proposals FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete all proposals"
  ON public.proposals FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Reviews: Admin UPDATE & DELETE
CREATE POLICY "Admins can update all reviews"
  ON public.reviews FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete all reviews"
  ON public.reviews FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Token Transactions: Admin UPDATE & DELETE (just in case they need to correct logs)
CREATE POLICY "Admins can update all token transactions"
  ON public.token_transactions FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete all token transactions"
  ON public.token_transactions FOR DELETE
  USING (public.is_admin(auth.uid()));
