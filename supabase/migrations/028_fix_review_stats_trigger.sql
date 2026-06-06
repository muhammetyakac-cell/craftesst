-- =============================================
-- 028_fix_review_stats_trigger.sql
-- Description: Fixes completed_jobs and rating stats updates which were being blocked by the security trigger.
-- =============================================

-- 1. Modify the protect_professional_sensitive_columns trigger to allow bypassing for reviews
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
    
    -- completed_jobs, avg_rating, total_reviews değişemez (ANCAK RPC TARAFINDAN İZİN VERİLMEMİŞSE)
    IF current_setting('app.is_review_rpc', true) IS DISTINCT FROM 'true' THEN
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
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. Modify submit_review_and_update_stats to set the bypass flag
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

  -- 3. Set config to bypass trigger for these columns
  PERFORM set_config('app.is_review_rpc', 'true', true);

  -- 4. Update professionals table with new rating stats and increment completed_jobs
  UPDATE public.professionals
  SET avg_rating = v_avg_rating,
      total_reviews = v_total_reviews,
      completed_jobs = completed_jobs + 1,
      updated_at = NOW()
  WHERE id = p_professional_id;
  
  -- Reset config just in case
  PERFORM set_config('app.is_review_rpc', 'false', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
