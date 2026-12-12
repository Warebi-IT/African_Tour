import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  REGISTRATION_STATUS,
  formatDateTime,
  formatEuros,
  useMessages,
  useRegistrations,
} from "@/components/admin/adminData";

const BAR = "#513000";
const DAY = 86_400_000;

const Card = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="bg-card rounded-2xl border border-border p-5">
    <h3 className="font-bold text-foreground">{title}</h3>
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

const Tile = ({ label, value, detail, onClick }: { label: string; value: string | number; detail: string; onClick?: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="bg-card rounded-2xl border border-border p-5 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
    <p className="text-xs text-muted-foreground mt-1">{detail}</p>
  </button>
);

const SimpleBars = ({ data, name }: { data: { label: string; value: number }[]; name: string }) => (
  <ResponsiveContainer width="100%" height={220}>
    <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
      <CartesianGrid vertical={false} stroke="#E9DFCB" />
      <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} minTickGap={16} />
      <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
      <Tooltip cursor={{ fill: "rgba(81,48,0,0.08)" }} />
      <Bar dataKey="value" name={name} fill={BAR} radius={[4, 4, 0, 0]} maxBarSize={28} />
    </BarChart>
  </ResponsiveContainer>
);

const AdminDashboard = ({ goTo }: { goTo: (tab: string) => void }) => {
  const registrations = useRegistrations();
  const messages = useMessages();

  const { data: site } = useQuery({
    queryKey: ["admin-site-overview"],
    queryFn: async () => {
      const [trips, albums, photos] = await Promise.all([
        supabase.from("trips").select("*").order("created_at"),
        supabase.from("gallery_albums").select("id, is_published"),
        supabase.from("gallery_photos").select("id", { count: "exact", head: true }),
      ]);
      if (trips.error) throw trips.error;
      return { trips: trips.data, albums: albums.data ?? [], photos: photos.count ?? 0 };
    },
  });

  if (registrations.isError || messages.isError) {
    return (
      <Card title="Données indisponibles">
        <p className="text-sm text-muted-foreground mb-3">
          Impossible de lire les inscriptions ou les messages. Si le tableau de bord vient d'être installé,
          vérifiez que les deux fichiers SQL « registrations » et « dashboard » ont été exécutés dans Supabase.
        </p>
        <Button onClick={() => { registrations.refetch(); messages.refetch(); }}>Réessayer</Button>
      </Card>
    );
  }
  if (!registrations.data || !messages.data || !site) {
    return <p className="text-muted-foreground">Chargement du tableau de bord…</p>;
  }

  const regs = registrations.data;
  const msgs = messages.data;
  const now = Date.now();
  const lastWeek = (iso: string) => now - new Date(iso).getTime() < 7 * DAY;

  const active = regs.filter((r) => r.status !== "annule");
  const toContact = regs.filter((r) => r.status === "nouveau");
  const confirmed = regs.filter((r) => r.status === "confirme");
  const newMessages = msgs.filter((m) => m.status === "nouveau");
  const priceOf = new Map(site.trips.map((t) => [t.id, t.price]));
  const revenue = confirmed.reduce((sum, r) => sum + (priceOf.get(r.trip_id ?? "") ?? 0), 0);

  // 30 derniers jours, jours sans inscription compris
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now - (29 - i) * DAY);
    return {
      label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
      value: regs.filter((r) => new Date(r.created_at).toDateString() === d.toDateString()).length,
    };
  });

  const ages = [
    ["18 et -", 0, 18],
    ["19-24", 19, 24],
    ["25-34", 25, 34],
    ["35-44", 35, 44],
    ["45 et +", 45, 200],
  ].map(([label, min, max]) => ({
    label: label as string,
    value: active.filter((r) => r.age >= (min as number) && r.age <= (max as number)).length,
  }));

  const recent = [
    ...regs.map((r) => ({ id: r.id, date: r.created_at, who: `${r.prenom} ${r.nom}`, what: `Inscription · ${r.trip_name}`, tab: "registrations" })),
    ...msgs.map((m) => ({ id: m.id, date: m.created_at, who: `${m.prenom} ${m.nom}`, what: `Message${m.destination ? ` · ${m.destination}` : ""}`, tab: "messages" })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  const today = new Date().toISOString().slice(0, 10);
  const alerts: { text: string; tab: string }[] = [];
  const unsent = [...regs, ...msgs].filter((x) => !x.email_sent).length;
  const late = toContact.filter((r) => now - new Date(r.created_at).getTime() > 2 * DAY).length;
  if (late) alerts.push({ text: `${late} inscription(s) en attente de contact depuis plus de 48 h`, tab: "registrations" });
  if (unsent) alerts.push({ text: `${unsent} demande(s) sans notification e-mail envoyée`, tab: "registrations" });
  for (const t of site.trips.filter((t) => t.is_active)) {
    if (!t.payment_link) alerts.push({ text: `« ${t.name} » n'a pas de lien de paiement`, tab: "trips" });
    if (!t.image_url) alerts.push({ text: `« ${t.name} » n'a pas de photo`, tab: "trips" });
    if (t.end_date && t.end_date < today) alerts.push({ text: `« ${t.name} » est terminé mais encore en ligne`, tab: "trips" });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Tile label="Inscriptions" value={active.length} detail={`+${active.filter((r) => lastWeek(r.created_at)).length} sur 7 jours`} onClick={() => goTo("registrations")} />
        <Tile label="À contacter" value={toContact.length} detail="inscrits sans suivi" onClick={() => goTo("registrations")} />
        <Tile label="Confirmés" value={confirmed.length} detail={`${formatEuros(revenue)} au prix affiché`} onClick={() => goTo("registrations")} />
        <Tile label="Messages à traiter" value={newMessages.length} detail={`${msgs.length} reçus au total`} onClick={() => goTo("messages")} />
        <Tile label="Voyages en ligne" value={site.trips.filter((t) => t.is_active).length} detail={`${site.albums.filter((a) => a.is_published).length} album(s), ${site.photos} photo(s)`} onClick={() => goTo("trips")} />
      </div>

      {alerts.length > 0 && (
        <Card title="Points d'attention">
          <ul className="space-y-2">
            {alerts.map((a) => (
              <li key={a.text}>
                <button type="button" onClick={() => goTo(a.tab)} className="text-sm text-foreground underline-offset-4 hover:underline text-left">
                  ⚠️ {a.text}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Remplissage des voyages" hint="Les places restantes tiennent compte des inscriptions confirmées.">
        {site.trips.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucun voyage.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-medium">Voyage</th>
                  <th className="py-2 pr-3 font-medium">Inscrits</th>
                  <th className="py-2 pr-3 font-medium">Confirmés</th>
                  <th className="py-2 pr-3 font-medium">Places restantes</th>
                  <th className="py-2 pr-3 font-medium w-40">Remplissage</th>
                  <th className="py-2 font-medium text-right">Montant confirmé</th>
                </tr>
              </thead>
              <tbody>
                {site.trips.map((t) => {
                  const mine = active.filter((r) => r.trip_id === t.id);
                  const ok = mine.filter((r) => r.status === "confirme").length;
                  const rate = t.qte ? Math.min(100, Math.round((ok / t.qte) * 100)) : null;
                  return (
                    <tr key={t.id} className="border-t border-border">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-foreground">{t.name}{!t.is_active && " (masqué)"}</p>
                        <p className="text-xs text-muted-foreground">{t.dates}</p>
                      </td>
                      <td className="py-3 pr-3 tabular-nums">{mine.length}</td>
                      <td className="py-3 pr-3 tabular-nums">{ok}</td>
                      <td className="py-3 pr-3 tabular-nums">{t.qte ? Math.max(0, t.qte - ok) : "—"}</td>
                      <td className="py-3 pr-3">
                        {rate === null ? (
                          <span className="text-xs text-muted-foreground">Nombre de places non défini</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="h-2 flex-1 rounded-full bg-[#E9DFCB] overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${rate}%`, background: BAR }} />
                            </div>
                            <span className="text-xs tabular-nums w-9 text-right">{rate}%</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 text-right tabular-nums">{formatEuros(ok * t.price)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Inscriptions par jour" hint="30 derniers jours">
            <SimpleBars data={days} name="Inscriptions" />
          </Card>
        </div>
        <Card title="Âge des inscrits" hint="Hors annulations">
          <SimpleBars data={ages} name="Personnes" />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Suivi des inscriptions">
          <ul className="space-y-3">
            {Object.entries(REGISTRATION_STATUS).map(([key, label]) => {
              const n = regs.filter((r) => r.status === key).length;
              return (
                <li key={key} className="text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-foreground">{label}</span>
                    <span className="tabular-nums text-muted-foreground">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E9DFCB] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${regs.length ? (n / regs.length) * 100 : 0}%`, background: BAR }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title="Activité récente">
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune demande reçue pour le moment.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => goTo(a.tab)} className="w-full py-2 flex justify-between gap-3 text-left hover:bg-muted/50">
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-foreground truncate">{a.who}</span>
                      <span className="block text-xs text-muted-foreground truncate">{a.what}</span>
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">{formatDateTime(a.date)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
