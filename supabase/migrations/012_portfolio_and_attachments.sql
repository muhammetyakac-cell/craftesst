-- =============================================
-- 012_portfolio_and_attachments.sql
-- =============================================

-- 1. Add portfolio_images to professionals table
ALTER TABLE public.professionals ADD COLUMN IF NOT EXISTS portfolio_images TEXT[] DEFAULT '{}';

-- 2. Add attachments to proposals table
ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS attachments TEXT[] DEFAULT '{}';

-- 3. Ensure the storage buckets exist
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('job-photos', 'job-photos', true),
  ('portfolio-images', 'portfolio-images', true),
  ('proposal-attachments', 'proposal-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Enable public read access and authenticated upload access on storage objects
DROP POLICY IF EXISTS "Allow public select on buckets" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated insert on buckets" ON storage.objects;

CREATE POLICY "Allow public select on buckets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('job-photos', 'portfolio-images', 'proposal-attachments'));

CREATE POLICY "Allow authenticated insert on buckets" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('job-photos', 'portfolio-images', 'proposal-attachments'));
