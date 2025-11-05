-- Make user_id nullable to support QR code walk-ins
ALTER TABLE public.reservations ALTER COLUMN user_id DROP NOT NULL;

-- Update RLS policies to support both authenticated reservations and QR walk-ins
DROP POLICY IF EXISTS "Users can view their own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can create their own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can delete their own reservations" ON public.reservations;

-- Allow anyone to view all reservations (needed to display on website)
CREATE POLICY "Anyone can view reservations"
ON public.reservations
FOR SELECT
USING (true);

-- Allow authenticated users to create their own reservations
CREATE POLICY "Authenticated users can create their own reservations"
ON public.reservations
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow anyone to create walk-in reservations (QR code scans)
CREATE POLICY "Anyone can create walk-in reservations"
ON public.reservations
FOR INSERT
WITH CHECK (user_id IS NULL);

-- Allow authenticated users to delete their own reservations
CREATE POLICY "Authenticated users can delete their own reservations"
ON public.reservations
FOR DELETE
USING (auth.uid() = user_id AND user_id IS NOT NULL);

-- Allow anyone to delete walk-in reservations by slot_id
CREATE POLICY "Anyone can delete walk-in reservations"
ON public.reservations
FOR DELETE
USING (user_id IS NULL);