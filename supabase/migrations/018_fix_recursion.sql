-- Fix infinite recursion in job_requests RLS
DROP POLICY IF EXISTS "Professionals can view jobs they proposed to" ON job_requests;

-- Create a SECURITY DEFINER function to bypass RLS and avoid recursion
CREATE OR REPLACE FUNCTION professional_proposed_to_job(target_job_id UUID)
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM proposals 
    WHERE job_request_id = target_job_id 
    AND professional_id IN (
      SELECT id FROM professionals WHERE user_id = auth.uid()
    )
  );
$$;

-- Create the policy using the security definer function
CREATE POLICY "Professionals can view jobs they proposed to"
  ON job_requests FOR SELECT
  USING (professional_proposed_to_job(id));
