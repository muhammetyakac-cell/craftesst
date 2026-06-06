-- Migration: 025_give_tokens_rpc.sql
-- Description: Creates an RPC function for atomic token distribution to prevent race conditions

CREATE OR REPLACE FUNCTION public.give_tokens_to_professional(
  p_professional_id UUID,
  p_amount INT,
  p_package_name TEXT,
  p_type TEXT
) RETURNS void AS $$
DECLARE
  v_balance_before INT;
  v_balance_after INT;
BEGIN
  -- Get the current balance and lock the row to prevent race conditions
  SELECT token_balance INTO v_balance_before
  FROM public.professionals
  WHERE id = p_professional_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Professional not found';
  END IF;

  v_balance_after := v_balance_before + p_amount;

  -- Update the balance
  UPDATE public.professionals
  SET token_balance = v_balance_after
  WHERE id = p_professional_id;

  -- Insert the transaction log
  INSERT INTO public.token_transactions (
    professional_id,
    type,
    amount,
    balance_before,
    balance_after,
    package_name
  ) VALUES (
    p_professional_id,
    p_type::token_tx_type,
    p_amount,
    v_balance_before,
    v_balance_after,
    p_package_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
