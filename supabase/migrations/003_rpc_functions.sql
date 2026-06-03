-- =============================================
-- RPC Fonksiyonları (Atomik İşlemler)
-- =============================================

-- 1. spend_token_and_unlock
-- Bu PostgreSQL fonksiyonu transaction içinde çalışır (atomik)

CREATE OR REPLACE FUNCTION spend_token_and_unlock(
  p_professional_id   UUID,
  p_job_request_id    UUID,
  p_token_cost        INT,
  p_balance_before    INT
)
RETURNS VOID AS $$
BEGIN
  -- 1. Token bakiyesini düşür
  UPDATE professionals
  SET token_balance = token_balance - p_token_cost,
      updated_at = NOW()
  WHERE id = p_professional_id
    AND token_balance >= p_token_cost;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INSUFFICIENT_TOKENS';
  END IF;

  -- 2. Token transaction logu oluştur
  INSERT INTO token_transactions (
    professional_id, type, amount,
    balance_before, balance_after, job_request_id
  ) VALUES (
    p_professional_id, 'SPEND', -p_token_cost,
    p_balance_before, p_balance_before - p_token_cost,
    p_job_request_id
  );

  -- 3. Proposal oluştur / güncelle (contact_unlocked = TRUE)
  INSERT INTO proposals (job_request_id, professional_id, token_spent, contact_unlocked)
  VALUES (p_job_request_id, p_professional_id, p_token_cost, TRUE)
  ON CONFLICT (job_request_id, professional_id)
  DO UPDATE SET contact_unlocked = TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. purchase_tokens
CREATE OR REPLACE FUNCTION purchase_tokens(
  p_professional_id   UUID,
  p_token_count       INT,
  p_stripe_session_id TEXT,
  p_package_name      TEXT,
  p_amount_paid       FLOAT
)
RETURNS VOID AS $$
DECLARE
  v_balance_before INT;
BEGIN
  -- Mevcut bakiyeyi al
  SELECT token_balance INTO v_balance_before
  FROM professionals
  WHERE id = p_professional_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFESSIONAL_NOT_FOUND';
  END IF;

  -- 1. Token bakiyesini artır
  UPDATE professionals
  SET token_balance = token_balance + p_token_count,
      updated_at = NOW()
  WHERE id = p_professional_id;

  -- 2. Token transaction logu oluştur
  INSERT INTO token_transactions (
    professional_id, type, amount,
    balance_before, balance_after,
    stripe_session_id, package_name, amount_paid,
    expires_at
  ) VALUES (
    p_professional_id, 'PURCHASE', p_token_count,
    v_balance_before, v_balance_before + p_token_count,
    p_stripe_session_id, p_package_name, p_amount_paid,
    NOW() + INTERVAL '90 days'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
