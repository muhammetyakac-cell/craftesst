-- Migration: 016_infrastructure_core.sql
-- Description: Adds notifications table, professional_documents table, and storage buckets.

-- 1. Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    link TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Notifications Policies
CREATE POLICY "Users can view their own notifications"
    ON notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
    ON notifications FOR DELETE
    USING (auth.uid() = user_id);

-- Add to Realtime Publication (if realtime publication exists, we add the table to it)
-- Note: 'supabase_realtime' publication usually exists in Supabase projects.
-- We safely add it if it exists.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
  END IF;
END $$;

-- 2. Professional Documents Table
CREATE TABLE professional_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    professional_id UUID REFERENCES professionals(id) ON DELETE CASCADE NOT NULL,
    document_type TEXT NOT NULL CHECK (document_type IN ('KBO', 'BTW', 'ID', 'INSURANCE', 'OTHER')),
    file_url TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE professional_documents ENABLE ROW LEVEL SECURITY;

-- Professional Documents Policies
CREATE POLICY "Professionals can view their own documents"
    ON professional_documents FOR SELECT
    USING (
        auth.uid() IN (
            SELECT user_id FROM professionals WHERE id = professional_documents.professional_id
        )
        OR 
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'ADMIN'
        )
    );

CREATE POLICY "Professionals can insert their own documents"
    ON professional_documents FOR INSERT
    WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM professionals WHERE id = professional_documents.professional_id
        )
    );

CREATE POLICY "Professionals can delete their own documents"
    ON professional_documents FOR DELETE
    USING (
        auth.uid() IN (
            SELECT user_id FROM professionals WHERE id = professional_documents.professional_id
        )
        OR 
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'ADMIN'
        )
    );

CREATE POLICY "Admins can update documents"
    ON professional_documents FOR UPDATE
    USING (
        auth.uid() IN (
            SELECT id FROM profiles WHERE role = 'ADMIN'
        )
    );

-- 3. Storage Buckets (if they don't exist)
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('professional-verifications', 'professional-verifications', false),
    ('job-attachments', 'job-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for professional-verifications (PRIVATE bucket)
CREATE POLICY "Professionals can upload their own verifications"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'professional-verifications' AND
        (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Professionals and admins can read verifications"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'professional-verifications' AND (
            (storage.foldername(name))[1] = auth.uid()::text
            OR 
            EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
        )
    );

CREATE POLICY "Professionals can delete their own verifications"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'professional-verifications' AND
        (storage.foldername(name))[1] = auth.uid()::text
    );

-- Policies for job-attachments (PUBLIC bucket)
CREATE POLICY "Authenticated users can upload job attachments"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'job-attachments' AND
        auth.role() = 'authenticated' AND
        (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Public read for job attachments"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'job-attachments');

CREATE POLICY "Users can delete their own job attachments"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'job-attachments' AND
        (storage.foldername(name))[1] = auth.uid()::text
    );
