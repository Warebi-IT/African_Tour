import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Registration = Tables<"registrations">;
export type ContactMessage = Tables<"contact_messages">;

export const REGISTRATION_STATUS = {
  nouveau: "À contacter",
  contacte: "Contacté",
  confirme: "Confirmé",
  annule: "Annulé",
} as const;

export const MESSAGE_STATUS = {
  nouveau: "À traiter",
  traite: "Traité",
  archive: "Archivé",
} as const;

// Actualisation automatique chaque minute
const REFRESH = 60_000;

export const useRegistrations = () =>
  useQuery({
    queryKey: ["admin-registrations"],
    refetchInterval: REFRESH,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useMessages = () =>
  useQuery({
    queryKey: ["admin-messages"],
    refetchInterval: REFRESH,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const formatEuros = (n: number) =>
  n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** Export CSV lisible par Excel (séparateur ; et accents conservés). */
export function downloadCsv(filename: string, rows: (string | number | null)[][]) {
  const cell = (v: string | number | null) => {
    let s = String(v ?? "");
    // Empêche un texte saisi par un visiteur d'être interprété comme une formule
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
