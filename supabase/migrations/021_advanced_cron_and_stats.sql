-- =============================================
-- 021_advanced_cron_and_stats.sql
-- =============================================

-- 1. İlan geçerlilik varsayılan süresini 7 güne indir
ALTER TABLE job_requests 
  ALTER COLUMN expires_at SET DEFAULT NOW() + INTERVAL '7 days';

-- 2. Cevapsız ilan hatırlatması kolonu ekle
ALTER TABLE job_requests 
  ADD COLUMN IF NOT EXISTS reminder_sent BOOLEAN NOT NULL DEFAULT FALSE;

-- 3. Usta belge hatırlatması kolonu ekle
ALTER TABLE professionals 
  ADD COLUMN IF NOT EXISTS doc_reminder_sent BOOLEAN NOT NULL DEFAULT FALSE;

-- 4. Sistem istatistik raporları tablosu
CREATE TABLE IF NOT EXISTS system_stats_reports (
  id            SERIAL PRIMARY KEY,
  report_type   TEXT NOT NULL UNIQUE,
  data          JSONB NOT NULL,
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE system_stats_reports ENABLE ROW LEVEL SECURITY;

-- Allow SELECT for ADMIN profiles only
CREATE POLICY select_system_stats_reports ON system_stats_reports
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Allow INSERT/UPDATE/DELETE for ADMIN profiles only
CREATE POLICY modify_system_stats_reports ON system_stats_reports
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );
