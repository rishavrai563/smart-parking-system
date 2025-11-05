-- Add password field to reservations table
ALTER TABLE public.reservations
ADD COLUMN password_hash text NOT NULL DEFAULT '';