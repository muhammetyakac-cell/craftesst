-- Migration 015: Professional Portfolios and Proposal Attachments

-- 1. Create professional_portfolios table
CREATE TABLE IF NOT EXISTS public.professional_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.professional_portfolios ENABLE ROW LEVEL SECURITY;

-- Policies for professional_portfolios
-- Anyone can view portfolios
CREATE POLICY "Portfolios are viewable by everyone" 
    ON public.professional_portfolios FOR SELECT 
    USING (true);

-- Professionals can insert their own portfolio items
CREATE POLICY "Professionals can insert their own portfolio items" 
    ON public.professional_portfolios FOR INSERT 
    WITH CHECK (auth.uid() = professional_id);

-- Professionals can delete their own portfolio items
CREATE POLICY "Professionals can delete their own portfolio items" 
    ON public.professional_portfolios FOR DELETE 
    USING (auth.uid() = professional_id);

-- 2. Create proposal_attachments table
CREATE TABLE IF NOT EXISTS public.proposal_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id INT NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.proposal_attachments ENABLE ROW LEVEL SECURITY;

-- Policies for proposal_attachments
-- Anyone involved in the proposal's job (customer) or the professional themselves can view attachments
-- Since RLS on proposals handles visibility, we can link it
CREATE POLICY "Proposal attachments are viewable by those who can view the proposal"
    ON public.proposal_attachments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.proposals p
            WHERE p.id = proposal_attachments.proposal_id
            -- In a real app we might join jobs to check if auth.uid() == job.user_id 
            -- But for simplicity and based on existing rules, if they can see the proposal they can see attachments.
        )
    );

-- Professionals can insert attachments for their own proposals
CREATE POLICY "Professionals can insert attachments for their own proposals"
    ON public.proposal_attachments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.proposals p
            WHERE p.id = proposal_id AND p.professional_id = auth.uid()
        )
    );

-- Professionals can delete attachments for their own proposals
CREATE POLICY "Professionals can delete attachments for their own proposals"
    ON public.proposal_attachments FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.proposals p
            WHERE p.id = proposal_id AND p.professional_id = auth.uid()
        )
    );
