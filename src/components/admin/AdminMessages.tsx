import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Mail, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { MESSAGE_STATUS, formatDateTime, useMessages } from "@/components/admin/adminData";

const AdminMessages = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useMessages();
  const [filter, setFilter] = useState("nouveau");

  const done = (error: { message: string } | null) => {
    if (error) toast({ title: "Action impossible", description: error.message, variant: "destructive" });
    queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
  };

  if (isError) return <p className="text-destructive">Impossible de charger les messages.</p>;
  if (isLoading || !data) return <p className="text-muted-foreground">Chargement…</p>;

  const rows = data.filter((m) => !filter || m.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[["nouveau", MESSAGE_STATUS.nouveau], ["traite", MESSAGE_STATUS.traite], ["archive", MESSAGE_STATUS.archive], ["", "Tous"]].map(([k, label]) => (
          <Button key={label} size="sm" variant={filter === k ? "default" : "outline"} onClick={() => setFilter(k)} className="rounded-full">
            {label} ({data.filter((m) => !k || m.status === k).length})
          </Button>
        ))}
      </div>

      {!rows.length && <p className="text-muted-foreground py-8 text-center">Aucun message.</p>}

      {rows.map((m) => (
        <article key={m.id} className="bg-card rounded-2xl border border-border p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-bold text-foreground">{m.prenom} {m.nom}</p>
              <p className="text-sm text-muted-foreground">
                {m.email}{m.destination && ` · ${m.destination}`} · {formatDateTime(m.created_at)}
                {!m.email_sent && " · alerte e-mail non envoyée"}
              </p>
            </div>
            <select
              aria-label="Statut du message"
              value={m.status}
              onChange={async (e) => done((await supabase.from("contact_messages").update({ status: e.target.value }).eq("id", m.id)).error)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              {Object.entries(MESSAGE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <p className="mt-3 text-sm text-foreground whitespace-pre-wrap break-words">{m.message || "(aucun texte)"}</p>
          <div className="mt-4 flex gap-2">
            <Button asChild size="sm" className="gap-2">
              <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Votre demande — African Tour")}`}>
                <Mail size={14} /> Répondre
              </a>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="gap-2 text-destructive"
              onClick={async () => {
                if (!window.confirm(`Supprimer définitivement le message de ${m.prenom} ${m.nom} ?`)) return;
                done((await supabase.from("contact_messages").delete().eq("id", m.id)).error);
              }}
            >
              <Trash2 size={14} /> Supprimer
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
};

export default AdminMessages;
