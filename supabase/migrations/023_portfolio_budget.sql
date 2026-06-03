-- =============================================
-- 023_portfolio_budget.sql
-- =============================================

-- Add budget_eur column to professional_portfolios table
ALTER TABLE public.professional_portfolios 
  ADD COLUMN IF NOT EXISTS budget_eur INT;
