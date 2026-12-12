import { supabase } from "@/integrations/supabase/client";

/** Envoie un formulaire du site (enregistrement + notification e-mail). */
export async function submitForm(
  type: "inscription" | "contact",
  fields: Record<string, unknown>
): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke("submit-form", {
    body: { ...fields, type },
  });
  return !error && !!data?.ok;
}
