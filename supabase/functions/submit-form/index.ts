// Reçoit les formulaires du site, les enregistre puis notifie l'équipe par e-mail.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const NOTIFY_TO = Deno.env.get("NOTIFY_TO") ?? "contact.theafricantour@gmail.com";
const NOTIFY_FROM = Deno.env.get("NOTIFY_FROM") ?? "African Tour <onboarding@resend.dev>";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } }
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function notify(subject: string, replyTo: string, rows: [string, string][]): Promise<boolean> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY manquant : e-mail non envoyé");
    return false;
  }
  const html =
    `<h2>${escapeHtml(subject)}</h2><table cellpadding="6">` +
    rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td valign="top"><b>${k}</b></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("") +
    `</table><p>Retrouvez cette demande dans le tableau de bord (/gestion-african-tour).</p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: NOTIFY_FROM, to: [NOTIFY_TO], reply_to: replyTo, subject, html }),
    });
    if (!res.ok) console.error("Resend", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Resend", e);
    return false;
  }
}

// Limite les envois répétés depuis la même adresse (anti-spam)
async function tooMany(table: string, email: string): Promise<boolean> {
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", since);
  return (count ?? 0) >= 3;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405);

  try {
    const body = await req.json();
    // Champ piège invisible : rempli uniquement par les robots
    if (body.website) return json({ ok: true });

    const type = body.type;
    if (type !== "inscription" && type !== "contact") return json({ error: "Type inconnu" }, 400);

    const prenom = text(body.prenom, 100);
    const nom = text(body.nom, 100);
    const email = text(body.email, 200).toLowerCase();
    if (!prenom || !nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Champs obligatoires manquants" }, 400);
    }

    const table = type === "inscription" ? "registrations" : "contact_messages";
    if (await tooMany(table, email)) return json({ error: "Trop de demandes, réessayez plus tard" }, 429);

    let record: Record<string, unknown>;
    let subject: string;
    let rows: [string, string][];

    if (type === "inscription") {
      const telephone = text(body.telephone, 40);
      const age = Number(body.age);
      if (telephone.length < 5 || !Number.isInteger(age) || age < 1 || age > 120) {
        return json({ error: "Téléphone ou âge invalide" }, 400);
      }
      const { data: trip } = await db
        .from("trips")
        .select("id, name, dates")
        .eq("id", text(body.trip_id, 40))
        .eq("is_active", true)
        .maybeSingle();
      if (!trip) return json({ error: "Voyage introuvable" }, 400);

      record = {
        trip_id: trip.id,
        trip_name: trip.name,
        prenom,
        nom,
        email,
        telephone,
        age,
        source: body.source === "voyage" ? "voyage" : "contact",
        allergies: text(body.allergies, 1000) || null,
        engagement: text(body.engagement, 10) || null,
        assurance: text(body.assurance, 40) || null,
        autre: text(body.autre, 3000) || null,
      };
      subject = `Nouvelle inscription : ${prenom} ${nom} — ${trip.name}`;
      rows = [
        ["Voyage", `${trip.name} (${trip.dates})`],
        ["Nom", `${prenom} ${nom}`],
        ["Âge", String(age)],
        ["E-mail", email],
        ["Téléphone", telephone],
        ["Engagement", String(record.engagement ?? "")],
        ["Assurance", String(record.assurance ?? "")],
        // Données de santé : jamais dans l'e-mail
        ["Santé", record.allergies ? "Information renseignée (voir le tableau de bord)" : ""],
        ["Remarques", String(record.autre ?? "")],
      ];
    } else {
      const destination = text(body.destination, 100);
      const message = text(body.message, 5000);
      record = { prenom, nom, email, destination: destination || null, message: message || null };
      subject = `Nouveau message : ${prenom} ${nom}`;
      rows = [
        ["Nom", `${prenom} ${nom}`],
        ["E-mail", email],
        ["Destination", destination],
        ["Message", message],
      ];
    }

    const { data: saved, error } = await db.from(table).insert(record).select("id").single();
    if (error) {
      console.error(error);
      return json({ error: "Enregistrement impossible" }, 500);
    }

    // Un échec d'e-mail ne doit pas faire perdre la demande
    if (await notify(subject, email, rows)) {
      await db.from(table).update({ email_sent: true }).eq("id", saved.id);
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Erreur serveur" }, 500);
  }
});
