import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import {
  REGISTRATION_STATUS,
  downloadCsv,
  formatDateTime,
  useRegistrations,
  type Registration,
} from "@/components/admin/adminData";

const selectClass = "h-10 rounded-md border border-input bg-background px-3 text-sm";

const AdminRegistrations = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useRegistrations();
  const [search, setSearch] = useState("");
  const [trip, setTrip] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Registration | null>(null);
  const [notes, setNotes] = useState("");

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-registrations"] });

  const update = async (id: string, patch: TablesUpdate<"registrations">) => {
    const { error } = await supabase.from("registrations").update(patch).eq("id", id);
    if (error) {
      toast({ title: "Modification impossible", description: error.message, variant: "destructive" });
      return false;
    }
    refresh();
    return true;
  };

  const remove = async (r: Registration) => {
    if (!window.confirm(`Supprimer définitivement l'inscription de ${r.prenom} ${r.nom} ?`)) return;
    const { error } = await supabase.from("registrations").delete().eq("id", r.id);
    if (error) return toast({ title: "Suppression impossible", description: error.message, variant: "destructive" });
    setSelected(null);
    refresh();
  };

  if (isError) return <p className="text-destructive">Impossible de charger les inscriptions.</p>;
  if (isLoading || !data) return <p className="text-muted-foreground">Chargement…</p>;

  const q = search.trim().toLowerCase();
  const rows = data.filter(
    (r) =>
      (!trip || r.trip_name === trip) &&
      (!status || r.status === status) &&
      (!q || `${r.prenom} ${r.nom} ${r.email} ${r.telephone}`.toLowerCase().includes(q))
  );
  const tripNames = [...new Set(data.map((r) => r.trip_name))].sort();

  const exportCsv = () =>
    downloadCsv(`inscriptions-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Date", "Prénom", "Nom", "Âge", "E-mail", "Téléphone", "Voyage", "Statut", "Origine", "Allergies / maladies", "Engagement", "Assurance", "Remarques", "Notes internes"],
      ...rows.map((r) => [
        formatDateTime(r.created_at), r.prenom, r.nom, r.age, r.email, r.telephone, r.trip_name,
        REGISTRATION_STATUS[r.status as keyof typeof REGISTRATION_STATUS] ?? r.status,
        r.source === "voyage" ? "Page voyage" : "Page contact",
        r.allergies, r.engagement, r.assurance, r.autre, r.admin_notes,
      ]),
    ]);

  const statusSelect = (r: Registration) => (
    <select
      aria-label={`Statut de ${r.prenom} ${r.nom}`}
      value={r.status}
      onChange={(e) => {
        update(r.id, { status: e.target.value });
        if (selected?.id === r.id) setSelected({ ...selected, status: e.target.value });
      }}
      className={selectClass}
    >
      {Object.entries(REGISTRATION_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un nom, e-mail, téléphone…" className="max-w-xs bg-background" />
        <select aria-label="Filtrer par voyage" value={trip} onChange={(e) => setTrip(e.target.value)} className={selectClass}>
          <option value="">Tous les voyages</option>
          {tripNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <select aria-label="Filtrer par statut" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
          <option value="">Tous les statuts</option>
          {Object.entries(REGISTRATION_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <span className="text-sm text-muted-foreground">{rows.length} résultat(s)</span>
        <Button variant="outline" onClick={exportCsv} disabled={!rows.length} className="ml-auto gap-2">
          <Download size={16} /> Exporter (Excel)
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Inscrit</th>
              <th className="p-3 font-medium">Contact</th>
              <th className="p-3 font-medium">Voyage</th>
              <th className="p-3 font-medium">Reçu le</th>
              <th className="p-3 font-medium">Statut</th>
              <th className="p-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="p-3">
                  <p className="font-medium text-foreground">{r.prenom} {r.nom}</p>
                  <p className="text-xs text-muted-foreground">{r.age} ans</p>
                </td>
                <td className="p-3">
                  <a href={`mailto:${encodeURIComponent(r.email)}`} className="block underline">{r.email}</a>
                  <a href={`tel:${r.telephone}`} className="block text-muted-foreground">{r.telephone}</a>
                </td>
                <td className="p-3">{r.trip_name}</td>
                <td className="p-3 whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                <td className="p-3">{statusSelect(r)}</td>
                <td className="p-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => { setSelected(r); setNotes(r.admin_notes ?? ""); }}>
                    Détails
                  </Button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Aucune inscription.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.prenom} {selected.nom}</DialogTitle>
              </DialogHeader>
              <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-sm">
                {[
                  ["Voyage", selected.trip_name],
                  ["Âge", `${selected.age} ans`],
                  ["E-mail", selected.email],
                  ["Téléphone", selected.telephone],
                  ["Origine", selected.source === "voyage" ? "Page du voyage" : "Page contact"],
                  ["Reçu le", formatDateTime(selected.created_at)],
                  ["Santé", selected.allergies],
                  ["Engagement", selected.engagement],
                  ["Assurance", selected.assurance],
                  ["Remarques", selected.autre],
                  ["E-mail d'alerte", selected.email_sent ? "Envoyé" : "Non envoyé"],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-foreground whitespace-pre-wrap break-words">{v}</dd>
                    </div>
                  ))}
              </dl>
              <label className="text-sm font-medium" htmlFor="notes">Notes internes</label>
              <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Appel effectué, acompte reçu…" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {statusSelect(selected)}
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => remove(selected)} className="gap-2 text-destructive">
                    <Trash2 size={16} /> Supprimer
                  </Button>
                  <Button
                    onClick={async () => {
                      if (await update(selected.id, { admin_notes: notes || null })) {
                        setSelected(null);
                        toast({ title: "Notes enregistrées" });
                      }
                    }}
                  >
                    Enregistrer
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRegistrations;
