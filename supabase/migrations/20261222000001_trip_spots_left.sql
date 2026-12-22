-- Places restantes par voyage, exposées au public sans révéler les inscriptions.
-- Places restantes = quantité de places (trips.qte) - inscriptions confirmées.
CREATE OR REPLACE FUNCTION public.trip_spots_left()
RETURNS TABLE (trip_id UUID, spots_left INTEGER)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.id,
         GREATEST(0, t.qte - COUNT(r.id) FILTER (WHERE r.status = 'confirme'))::INTEGER
  FROM public.trips t
  LEFT JOIN public.registrations r ON r.trip_id = t.id
  WHERE t.is_active AND t.qte IS NOT NULL
  GROUP BY t.id, t.qte;
$$;

GRANT EXECUTE ON FUNCTION public.trip_spots_left() TO anon, authenticated;
