import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type TripLike = { id: string; qte?: number | null };

/**
 * Places restantes par voyage (sans jamais exposer le nombre total).
 * Source : fonction SQL `trip_spots_left` (quantité - inscriptions confirmées).
 * Si elle n'est pas disponible, on se rabat sur la quantité de places du voyage.
 * Retourne null quand le nombre de places n'est pas renseigné : rien n'est alors affiché.
 */
export const useSpotsLeft = () => {
  const { data } = useQuery({
    queryKey: ["trip-spots-left"],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("trip_spots_left");
      if (error) throw error;
      return new Map<string, number>((data as { trip_id: string; spots_left: number }[]).map((r) => [r.trip_id, r.spots_left]));
    },
    retry: false,
    staleTime: 60_000,
  });

  return (trip: TripLike): number | null => data?.get(trip.id) ?? trip.qte ?? null;
};

export const spotsLabel = (n: number) =>
  n <= 0 ? "Complet" : `${n} ${n > 1 ? "places restantes" : "place restante"}`;
