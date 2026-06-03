-- =============================================
-- 020_campaign_settings.sql
-- =============================================

CREATE TABLE IF NOT EXISTS campaign_settings (
  id                     INT PRIMARY KEY DEFAULT 1,
  weekly_gift_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  weekly_gift_amount     INT NOT NULL DEFAULT 3,
  monthly_gift_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
  monthly_gift_amount    INT NOT NULL DEFAULT 10,
  updated_at             TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row  CHECK (id = 1)
);

-- Insert initial values
INSERT INTO campaign_settings (id, weekly_gift_enabled, weekly_gift_amount, monthly_gift_enabled, monthly_gift_amount)
VALUES (1, TRUE, 3, FALSE, 10)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE campaign_settings ENABLE ROW LEVEL SECURITY;

-- Allow read for authenticated users
CREATE POLICY select_campaign_settings ON campaign_settings
  FOR SELECT TO authenticated USING (true);

-- Allow update only for admins
CREATE POLICY update_campaign_settings ON campaign_settings
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );
