-- =============================================
-- 014_categories_packages_rls_and_admin.sql
-- =============================================

-- Enable RLS
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_packages ENABLE ROW LEVEL SECURITY;

-- Service Categories: anyone can select, admin can manage
DROP POLICY IF EXISTS "Anyone can view service categories" ON public.service_categories;
CREATE POLICY "Anyone can view service categories"
  ON public.service_categories FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage service categories" ON public.service_categories;
CREATE POLICY "Admins can manage service categories"
  ON public.service_categories FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Token Packages: anyone can select, admin can manage
DROP POLICY IF EXISTS "Anyone can view token packages" ON public.token_packages;
CREATE POLICY "Anyone can view token packages"
  ON public.token_packages FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage token packages" ON public.token_packages;
CREATE POLICY "Admins can manage token packages"
  ON public.token_packages FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));
