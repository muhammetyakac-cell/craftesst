-- 1. Fix RLS policies for professional_portfolios

-- Drop existing broken policies
DROP POLICY IF EXISTS "Professionals can insert their own portfolio items" ON public.professional_portfolios;
DROP POLICY IF EXISTS "Professionals can delete their own portfolio items" ON public.professional_portfolios;

-- Re-create them with correct professional_id mapping
CREATE POLICY "Professionals can insert their own portfolio items" 
    ON public.professional_portfolios FOR INSERT 
    WITH CHECK (
      professional_id IN (
        SELECT id FROM public.professionals WHERE user_id = auth.uid()
      )
    );

CREATE POLICY "Professionals can delete their own portfolio items" 
    ON public.professional_portfolios FOR DELETE 
    USING (
      professional_id IN (
        SELECT id FROM public.professionals WHERE user_id = auth.uid()
      )
    );

-- 2. Ensure Storage Bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('professional-portfolios', 'professional-portfolios', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 3. Storage Policies
DROP POLICY IF EXISTS "Public access for professional-portfolios" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload to professional-portfolios" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own professional-portfolios" ON storage.objects;

-- Allow public read access to all objects in the bucket
CREATE POLICY "Public access for professional-portfolios" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'professional-portfolios');

-- Allow authenticated users to upload objects to the bucket
CREATE POLICY "Authenticated users can upload to professional-portfolios" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'professional-portfolios' AND 
  auth.role() = 'authenticated'
);

-- Allow users to delete their own objects (assuming path starts with their user_id)
CREATE POLICY "Users can delete their own professional-portfolios" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'professional-portfolios' AND 
  auth.uid()::text = (string_to_array(name, '/'))[1]
);
