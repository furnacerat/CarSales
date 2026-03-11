-- Add commission rate to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(10, 2) DEFAULT 0;
