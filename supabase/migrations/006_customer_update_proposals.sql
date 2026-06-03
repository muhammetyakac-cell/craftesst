-- =============================================
-- 006_customer_update_proposals.sql
-- =============================================

CREATE POLICY "Customer can update proposals on own jobs"
  ON proposals FOR UPDATE
  USING (job_request_id IN (
    SELECT id FROM job_requests WHERE user_id = auth.uid()
  ));
