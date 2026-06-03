-- =============================================
-- 022_fix_rls_security.sql
-- =============================================

-- 1. FIX REVIEWS INSERT POLICY
DROP POLICY IF EXISTS "Customer can write review" ON public.reviews;
CREATE POLICY "Customer can write review for their own job requests" ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND
    EXISTS (
      SELECT 1 FROM public.job_requests j
      WHERE j.id = job_request_id AND j.user_id = auth.uid()
    )
  );

-- 2. SECURE submit_review_and_update_stats FUNCTION
CREATE OR REPLACE FUNCTION submit_review_and_update_stats(
  p_job_request_id    UUID,
  p_reviewer_id       UUID,
  p_professional_id   UUID,
  p_rating            INT,
  p_comment           TEXT
)
RETURNS VOID AS $$
DECLARE
  v_avg_rating FLOAT;
  v_total_reviews INT;
BEGIN
  -- Güvenlik Kontrolleri
  IF p_reviewer_id IS NULL OR auth.uid() IS NULL OR p_reviewer_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: You can only submit reviews as yourself.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.job_requests
    WHERE id = p_job_request_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: This job request does not belong to you.';
  END IF;

  -- 1. Insert the review
  INSERT INTO public.reviews (
    professional_id, reviewer_id, job_request_id, rating, comment
  ) VALUES (
    p_professional_id, p_reviewer_id, p_job_request_id, p_rating, p_comment
  );

  -- 2. Recalculate stats for the professional
  SELECT COALESCE(AVG(rating), 0), COUNT(*)
  INTO v_avg_rating, v_total_reviews
  FROM public.reviews
  WHERE professional_id = p_professional_id;

  -- 3. Update professionals table with new rating stats and increment completed_jobs
  UPDATE public.professionals
  SET avg_rating = v_avg_rating,
      total_reviews = v_total_reviews,
      completed_jobs = completed_jobs + 1,
      updated_at = NOW()
  WHERE id = p_professional_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3. FIX proposal_attachments RLS POLICIES (RLS BUG)
DROP POLICY IF EXISTS "Professionals can insert attachments for their own proposals" ON public.proposal_attachments;
CREATE POLICY "Professionals can insert attachments for their own proposals" ON public.proposal_attachments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.proposals p
      JOIN public.professionals pro ON pro.id = p.professional_id
      WHERE p.id = proposal_id AND pro.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Professionals can delete attachments for their own proposals" ON public.proposal_attachments;
CREATE POLICY "Professionals can delete attachments for their own proposals" ON public.proposal_attachments
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      JOIN public.professionals pro ON pro.id = p.professional_id
      WHERE p.id = proposal_id AND pro.user_id = auth.uid()
    )
  );


-- 4. INTRODUCE professionals COLUMN LEVEL UPDATE PROTECTION
CREATE OR REPLACE FUNCTION public.protect_professional_sensitive_columns()
RETURNS TRIGGER AS $$
BEGIN
  -- Eğer işlemi yapan kişi ADMIN değilse, hassas kolonların manipülasyonunu engelle
  IF auth.uid() IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN'
  ) THEN
    -- token_balance asla artırılamaz (sadece usta token harcadığında azalabilir)
    IF NEW.token_balance > OLD.token_balance THEN
      NEW.token_balance := OLD.token_balance;
    END IF;
    -- is_active değişemez
    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      NEW.is_active := OLD.is_active;
    END IF;
    -- kbo_verified değişemez
    IF NEW.kbo_verified IS DISTINCT FROM OLD.kbo_verified THEN
      NEW.kbo_verified := OLD.kbo_verified;
    END IF;
    -- btw_verified değişemez
    IF NEW.btw_verified IS DISTINCT FROM OLD.btw_verified THEN
      NEW.btw_verified := OLD.btw_verified;
    END IF;
    -- id_verified değişemez
    IF NEW.id_verified IS DISTINCT FROM OLD.id_verified THEN
      NEW.id_verified := OLD.id_verified;
    END IF;
    -- insurance_verified değişemez
    IF NEW.insurance_verified IS DISTINCT FROM OLD.insurance_verified THEN
      NEW.insurance_verified := OLD.insurance_verified;
    END IF;
    -- completed_jobs, avg_rating, total_reviews değişemez
    IF NEW.completed_jobs IS DISTINCT FROM OLD.completed_jobs THEN
      NEW.completed_jobs := OLD.completed_jobs;
    END IF;
    IF NEW.avg_rating IS DISTINCT FROM OLD.avg_rating THEN
      NEW.avg_rating := OLD.avg_rating;
    END IF;
    IF NEW.total_reviews IS DISTINCT FROM OLD.total_reviews THEN
      NEW.total_reviews := OLD.total_reviews;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_protect_professional_sensitive_columns ON public.professionals;
CREATE TRIGGER trigger_protect_professional_sensitive_columns
  BEFORE UPDATE ON public.professionals
  FOR EACH ROW EXECUTE FUNCTION public.protect_professional_sensitive_columns();


-- 5. SECURE spend_token_and_unlock FUNCTION (REMOVE CLIENT PARAMETERS)
DROP FUNCTION IF EXISTS public.spend_token_and_unlock(UUID, UUID, INT, INT);

CREATE OR REPLACE FUNCTION public.spend_token_and_unlock(
  p_professional_id   UUID,
  p_job_request_id    UUID
)
RETURNS VOID AS $$
DECLARE
  v_token_cost INT;
  v_balance_before INT;
BEGIN
  -- 1. Yetki Kontrolü: Çağıran kullanıcı bu professional profilinin sahibi mi?
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.professionals 
    WHERE id = p_professional_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You do not own this professional profile.';
  END IF;

  -- 2. Ustanın mevcut bakiyesini al
  SELECT token_balance INTO v_balance_before
  FROM public.professionals
  WHERE id = p_professional_id;

  -- 3. İşin kategorisinin token maliyetini al
  SELECT COALESCE(sc.token_cost, 1) INTO v_token_cost
  FROM public.job_requests jr
  JOIN public.service_categories sc ON sc.id = jr.category_id
  WHERE jr.id = p_job_request_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Job request not found.';
  END IF;

  -- 4. Token bakiyesini düşür
  UPDATE public.professionals
  SET token_balance = token_balance - v_token_cost,
      updated_at = NOW()
  WHERE id = p_professional_id
    AND token_balance >= v_token_cost;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_TOKENS';
  END IF;

  -- 5. Token transaction logu oluştur
  INSERT INTO public.token_transactions (
    professional_id, type, amount,
    balance_before, balance_after, job_request_id
  ) VALUES (
    p_professional_id, 'SPEND', -v_token_cost,
    v_balance_before, v_balance_before - v_token_cost,
    p_job_request_id
  );

  -- 6. Proposal oluştur / güncelle (contact_unlocked = TRUE)
  INSERT INTO public.proposals (job_request_id, professional_id, token_spent, contact_unlocked)
  VALUES (p_job_request_id, p_professional_id, v_token_cost, TRUE)
  ON CONFLICT (job_request_id, professional_id)
  DO UPDATE SET contact_unlocked = TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6. RESTRICT public.purchase_tokens ACCESS TO SERVICE ROLE ONLY
REVOKE EXECUTE ON FUNCTION public.purchase_tokens(UUID, INT, TEXT, TEXT, FLOAT) FROM public;
REVOKE EXECUTE ON FUNCTION public.purchase_tokens(UUID, INT, TEXT, TEXT, FLOAT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.purchase_tokens(UUID, INT, TEXT, TEXT, FLOAT) FROM authenticated;


-- 7. SECURE STORAGE OBJECTS FOR PUBLIC BUCKETS
DROP POLICY IF EXISTS "Allow authenticated insert on buckets" ON storage.objects;
DROP POLICY IF EXISTS "Allow public select on buckets" ON storage.objects;

-- Public Select
CREATE POLICY "Allow public select on buckets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('job-photos', 'portfolio-images', 'proposal-attachments'));

-- Authenticated Insert
CREATE POLICY "Authenticated users can upload to job-photos" ON storage.objects
  FOR INSERT TO authenticated 
  WITH CHECK (
    bucket_id = 'job-photos' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Authenticated users can upload to proposal-attachments" ON storage.objects
  FOR INSERT TO authenticated 
  WITH CHECK (
    bucket_id = 'proposal-attachments' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Authenticated users can upload to portfolio-images" ON storage.objects
  FOR INSERT TO authenticated 
  WITH CHECK (
    bucket_id = 'portfolio-images' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated Delete
CREATE POLICY "Users can delete their own job-photos" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'job-photos' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own proposal-attachments" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'proposal-attachments' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own portfolio-images" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-images' AND 
    (storage.foldername(name))[1] = auth.uid()::text
  );
