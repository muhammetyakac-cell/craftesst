-- =============================================
-- 008_reviews_and_ratings.sql
-- =============================================

-- RPC function to submit review and recalculate professional stats atomically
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
