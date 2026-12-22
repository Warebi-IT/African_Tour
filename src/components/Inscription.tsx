import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Send, Calendar, Clock, MapPin, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { submitForm } from "@/lib/submitForm";
import { useSpotsLeft, spotsLabel } from "@/hooks/useSpotsLeft";

// Champs clairs sur fond sombre : contraste maximal pour la saisie
const fieldClass =
  "w-full rounded-[10px] border border-transparent bg-cream-card px-5 py-4 text-base font-dm-sans text-ink placeholder:text-[rgba(45,27,16,0.55)] focus:outline-none focus:ring-2 focus:ring-[#D9C6A5]";
const labelClass = "block text-sm font-dm-sans font-bold text-cream-card mb-2";

const Inscription = () => {
  const spotsLeft = useSpotsLeft();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [age, setAge] = useState("");
  const [searchParams] = useSearchParams();
  const [tripId, setTripId] = useState(searchParams.get("voyage") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // Voyages présents sur le site (les mêmes que la page « Voyages »)
  const { data: trips, isLoading } = useQuery({
    queryKey: ["public-trips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .eq("is_active", true)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const selectedTrip = trips?.find((t) => t.id === tripId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trip = trips?.find((t) => t.id === tripId);
    if (!trip) {
      setError("Choisis d'abord un voyage dans la liste ci-dessus.");
      return;
    }
    setSubmitting(true);
    const ok = await submitForm("inscription", {
      source: "contact",
      trip_id: trip.id,
      nom,
      prenom,
      email,
      telephone,
      age: Number(age),
    });
    setSubmitting(false);
    if (!ok) {
      setError("Une erreur est survenue. Réessaie dans un instant ou contacte-nous directement.");
      return;
    }
    setDone(true);
  };

  return (
    <section id="inscription" className="bg-espresso text-cream-card pt-36 pb-20 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-10">
          <p className="inline-block font-dm-sans text-sm uppercase tracking-widest font-bold text-hazard-yellow border border-[rgba(217,198,165,0.4)] px-4 py-1.5 rounded-full mb-5">
            Inscription
          </p>
          <h2 className="font-pp-neue-corp-compact text-5xl md:text-6xl font-bold text-cream-card leading-[0.95]">
            Choisis ton voyage
          </h2>
        </div>

        {/* 1. Voyages disponibles */}
        <div role="radiogroup" aria-label="Voyages disponibles" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-10">
          {isLoading && <p className="col-span-full text-center font-dm-sans text-cream-card">Chargement des voyages…</p>}
          {!isLoading && !trips?.length && (
            <p className="col-span-full text-center font-dm-sans text-cream-card">Aucun voyage ouvert pour le moment.</p>
          )}
          {trips?.map((t) => {
            const selected = t.id === tripId;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setTripId(t.id);
                  setError("");
                  setTimeout(() => document.getElementById("inscription-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
                }}
                className={`text-left overflow-hidden rounded-[16px] border-2 transition-all bg-[rgba(246,241,232,0.06)] hover:-translate-y-1 ${
                  selected ? "border-hazard-yellow shadow-[0_0_0_3px_rgba(217,198,165,0.35)]" : "border-[rgba(246,241,232,0.2)]"
                }`}
              >
                {t.image_url && <img src={t.image_url} alt="" loading="lazy" className="h-40 w-full object-cover" />}
                <div className="p-5 space-y-2 font-dm-sans text-cream-card">
                  <h3 className="font-pp-neue-corp-compact text-2xl font-bold leading-tight">{t.name}</h3>
                  <p className="flex items-center gap-2 text-sm"><MapPin size={14} />{t.destination}</p>
                  <p className="flex items-center gap-2 text-sm"><Calendar size={14} />{t.dates}</p>
                  <p className="flex items-center gap-2 text-sm"><Clock size={14} />{t.duration}</p>
                  {spotsLeft(t) !== null && <p className="flex items-center gap-2 text-sm"><Users size={14} />{spotsLabel(spotsLeft(t)!)}</p>}
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-bold">À partir de {t.price} €</span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-hazard-yellow">
                      {selected && <CheckCircle2 size={16} />}
                      {selected ? "Sélectionné" : "Choisir"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2. Formulaire d'inscription */}
        <div id="inscription-form" className="mx-auto max-w-3xl scroll-mt-28 rounded-[16px] border border-[rgba(246,241,232,0.2)] bg-[rgba(246,241,232,0.06)] p-6 md:p-10">
          {!done && (
            <p className="mb-6 rounded-[10px] bg-[rgba(246,241,232,0.12)] px-4 py-3 text-center font-dm-sans font-bold text-cream-card">
              {selectedTrip ? <>Voyage choisi : {selectedTrip.name}{selectedTrip.dates ? ` — ${selectedTrip.dates}` : ""}</> : "Choisis d'abord un voyage ci-dessus."}
            </p>
          )}
          {done ? (
            <div className="text-center py-10" role="status">
              <CheckCircle2 size={56} className="mx-auto mb-5 text-hazard-yellow" />
              <h3 className="font-pp-neue-corp-compact text-3xl font-bold text-cream-card mb-3">
                Inscription envoyée !
              </h3>
              <p className="font-dm-sans text-lg font-medium text-cream-card">
                Merci {prenom.trim()}. Nous reviendrons vers toi très vite par e-mail ou par téléphone.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="ins-nom" className={labelClass}>Nom</label>
                  <input
                    id="ins-nom"
                    type="text"
                    required
                    autoComplete="family-name"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    className={fieldClass}
                    placeholder="Ton nom"
                  />
                </div>
                <div>
                  <label htmlFor="ins-prenom" className={labelClass}>Prénom</label>
                  <input
                    id="ins-prenom"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    className={fieldClass}
                    placeholder="Ton prénom"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="ins-email" className={labelClass}>Adresse e-mail</label>
                  <input
                    id="ins-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={fieldClass}
                    placeholder="email@exemple.com"
                  />
                </div>
                <div>
                  <label htmlFor="ins-tel" className={labelClass}>Numéro de téléphone</label>
                  <input
                    id="ins-tel"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    className={fieldClass}
                    placeholder="+33 6 00 00 00 00"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="ins-age" className={labelClass}>Âge</label>
                  <input
                    id="ins-age"
                    type="number"
                    required
                    min={1}
                    max={120}
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className={fieldClass}
                    placeholder="Ex : 28"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-[10px] bg-[rgba(246,241,232,0.12)] px-4 py-3 font-dm-sans font-bold text-cream-card">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-3 rounded-[10px] bg-cream-card px-[34px] py-4 text-base font-dm-sans font-bold uppercase tracking-[0.04em] text-citra-orange transition-colors hover:bg-hazard-yellow disabled:opacity-60"
              >
                <Send size={20} />
                {submitting ? "Envoi…" : "Je m'inscris"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Inscription;
