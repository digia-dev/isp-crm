-- Add SIGNATURE value to DocumentCategory enum (T-073 schema completeness)
-- Uses DO block to be idempotent — safe to re-run

DO $$
BEGIN
  ALTER TYPE "DocumentCategory" ADD VALUE IF NOT EXISTS 'SIGNATURE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
