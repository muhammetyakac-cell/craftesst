-- Migration: 027_add_rejection_reason.sql
-- Description: Adds status and rejection_reason columns to professionals table for soft deletes.

ALTER TABLE professionals
ADD COLUMN status VARCHAR(20) DEFAULT 'PENDING',
ADD COLUMN rejection_reason TEXT;

-- Migrate existing data
UPDATE professionals
SET status = 'APPROVED'
WHERE is_active = TRUE;

UPDATE professionals
SET status = 'PENDING'
WHERE is_active = FALSE;
