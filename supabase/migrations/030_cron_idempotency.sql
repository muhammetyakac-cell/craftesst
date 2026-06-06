-- supabase/migrations/030_cron_idempotency.sql
CREATE TABLE cron_run_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_name TEXT NOT NULL,
  run_key TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  status TEXT DEFAULT 'RUNNING',
  UNIQUE(task_name, run_key)
);
