import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { submitForm } from "@/lib/submitForm";

interface BookingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: {
    id: string;
    name: string;
    dates: string;
    price: string | number;
    payment_link?: string;
  };
}

const BookingFormModal: React.FC<BookingFormModalProps> = ({ isOpen, onClose, trip }) => {
  // Form State
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [disponibilite, setDisponibilite] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [engagement, setEngagement] = useState<"Oui" | "Non" | "">("");
  const [assurance, setAssurance] = useState<"Oui" | "Non" | "Je vais en faire une" | "">("");
  const [autre, setAutre] = useState("");
  
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleClose = () => {
    setDone(false);
    setError("");
    onClose();
  };

  // Validation
  const isValid = 
    nom.trim() !== "" &&
    prenom.trim() !== "" &&
    age.trim() !== "" &&
    email.trim() !== "" &&
    telephone.trim() !== "" &&
    disponibilite &&
    acceptedTerms;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setError("");
    setSubmitting(true);
    const ok = await submitForm("inscription", {
      source: "voyage",
      trip_id: trip.id,
      nom,
      prenom,
      email,
      telephone,
      age: Number(age),
      allergies,
      engagement,
      assurance,
      autre,
    });
    setSubmitting(false);
    // Le paiement s'ouvre ensuite par un clic (évite le blocage des fenêtres)
    if (ok) setDone(true);
    else setError("Ton inscription n'a pas pu être envoyée. Vérifie les champs et réessaie.");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col bg-concrete-canvas p-0 gap-0 rounded-[24px]">
        
        {/* Header */}
        <DialogHeader className="px-6 py-6 border-b border-ink/10 bg-white/50 backdrop-blur-md sticky top-0 z-10 shrink-0">
 <DialogTitle className="font-pp-neue-corp-compact text-3xl font-semibold tracking-tight text-ink">
            {trip.name} {trip.dates}
          </DialogTitle>
          <DialogDescription className="font-dm-sans text-ink/70">
            Rejoignez la prochaine aventure African Tour. Remplissez ce formulaire
            d'inscription pour valider votre place.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="px-6 py-12 text-center space-y-5" role="status">
            <h3 className="font-pp-neue-corp-compact text-3xl font-semibold text-ink">Inscription enregistrée !</h3>
            <p className="font-dm-sans text-ink/80">
              Merci {prenom.trim()}.{" "}
              {trip.payment_link
                ? "Il te reste à régler l'acompte (ou la totalité) pour confirmer ta place."
                : "Notre équipe te recontactera très vite pour le paiement."}
            </p>
            <div className="flex justify-center gap-4">
              <Button type="button" variant="ghost" onClick={handleClose} className="rounded-full font-dm-sans font-bold">
                Fermer
              </Button>
              {trip.payment_link && (
                <Button asChild className="rounded-full bg-citra-orange text-white hover:bg-citra-orange/90 font-dm-sans font-bold h-12 px-8">
                  <a href={trip.payment_link} target="_blank" rel="noopener noreferrer">Procéder au paiement</a>
                </Button>
              )}
            </div>
          </div>
        ) : (
        <>
        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <form id="booking-form" onSubmit={handleSubmit} className="space-y-10 max-w-2xl mx-auto">
            
            {/* Identity */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Ton Nom & Prénom *</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Input 
                    placeholder="Nom" 
                    value={nom} 
                    onChange={(e) => setNom(e.target.value)} 
                    className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Input 
                    placeholder="Prénom" 
                    value={prenom} 
                    onChange={(e) => setPrenom(e.target.value)} 
                    className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange" 
                    required 
                  />
                </div>
              </div>
            </div>

            {/* Age */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Ton âge *</h3>
              <Input 
                type="number"
                placeholder="Ex: 28" 
                value={age} 
                onChange={(e) => setAge(e.target.value)} 
                className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange w-full" 
                required 
              />
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Ton adresse e-mail *</h3>
              <Input 
                type="email"
                placeholder="email@exemple.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange w-full" 
                required 
              />
            </div>
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Ton numéro de téléphone *</h3>
              <Input 
                type="tel"
                placeholder="+33 6 00 00 00 00" 
                value={telephone} 
                onChange={(e) => setTelephone(e.target.value)} 
                className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange w-full"
                required
              />
            </div>

            {/* Availability */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Tu confirmes ta disponibilité pour cette date *</h3>
              <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                <Checkbox 
                  id="dispo" 
                  checked={disponibilite} 
                  onCheckedChange={(c) => setDisponibilite(c as boolean)} 
                  className="w-5 h-5 rounded-md border-ink/20 data-[state=checked]:bg-citra-orange data-[state=checked]:border-citra-orange"
                />
                <Label htmlFor="dispo" className="text-base font-dm-sans text-ink/80 cursor-pointer">
                  {trip.dates}
                </Label>
              </div>
            </div>

            {/* Allergies */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Des allergies/maladies à signaler</h3>
              <Input 
                placeholder="Facultatif" 
                value={allergies} 
                onChange={(e) => setAllergies(e.target.value)} 
                className="bg-white/60 border-ink/10 h-12 rounded-xl focus-visible:ring-citra-orange w-full" 
              />
            </div>

            {/* Engagement */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Tu t'engages à participer au voyage</h3>
              <RadioGroup 
                value={engagement} 
                onValueChange={(val: any) => setEngagement(val)}
                className="flex flex-col space-y-2"
              >
                <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                  <RadioGroupItem value="Oui" id="eng-oui" className="border-ink/20 text-citra-orange" />
                  <Label htmlFor="eng-oui" className="text-base font-dm-sans text-ink/80 cursor-pointer w-full">OUI</Label>
                </div>
                <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                  <RadioGroupItem value="Non" id="eng-non" className="border-ink/20 text-citra-orange" />
                  <Label htmlFor="eng-non" className="text-base font-dm-sans text-ink/80 cursor-pointer w-full">NON</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Assurance */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">As-tu une assurance voyage personnelle? (il est recommandé d'en avoir une)</h3>
              <RadioGroup 
                value={assurance} 
                onValueChange={(val: any) => setAssurance(val)}
                className="flex flex-col space-y-2"
              >
                <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                  <RadioGroupItem value="Oui" id="ass-oui" className="border-ink/20 text-citra-orange" />
                  <Label htmlFor="ass-oui" className="text-base font-dm-sans text-ink/80 cursor-pointer w-full">Oui</Label>
                </div>
                <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                  <RadioGroupItem value="Non" id="ass-non" className="border-ink/20 text-citra-orange" />
                  <Label htmlFor="ass-non" className="text-base font-dm-sans text-ink/80 cursor-pointer w-full">Non</Label>
                </div>
                <div className="flex items-center space-x-3 bg-white/40 p-4 rounded-xl border border-ink/5">
                  <RadioGroupItem value="Je vais en faire une" id="ass-faire" className="border-ink/20 text-citra-orange" />
                  <Label htmlFor="ass-faire" className="text-base font-dm-sans text-ink/80 cursor-pointer w-full">Je vais en faire une</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Autre */}
            <div className="space-y-4">
              <h3 className="font-dm-sans font-bold text-lg text-ink">Autre chose à nous dire ? :)</h3>
              <Textarea 
                placeholder="Vos remarques, questions..." 
                value={autre} 
                onChange={(e) => setAutre(e.target.value)} 
                className="bg-white/60 border-ink/10 min-h-[100px] rounded-xl focus-visible:ring-citra-orange w-full resize-y" 
              />
            </div>

            {/* T&Cs Block */}
            <div className="mt-12 space-y-6 pt-10 border-t border-ink/10">
 <h2 className="font-pp-neue-corp-compact text-2xl font-semibold text-ink tracking-tight">Conditions Générales</h2>
              
              <div className="bg-white/60 p-6 rounded-2xl border border-ink/10 h-64 overflow-y-auto text-sm font-dm-sans text-ink/80 leading-relaxed space-y-4 shadow-inner">
                <h4 className="font-bold text-ink uppercase">Conditions générales de participation aux voyages</h4>

                <p>La participante ou le participant reconnaît avoir pris connaissance de l’intégralité des présentes conditions de participation avant tout paiement et déclare les accepter, sous réserve des dispositions légales applicables. Le paiement d’un acompte ou de la totalité du montant dû vaut acceptation des présentes conditions.</p>

                <h5 className="font-bold text-ink">1. Procédures de paiement et de remboursement</h5>
                <p><strong>1.1 Modalités de paiement et de participation</strong><br/>
                Le paiement s’effectue selon les moyens communiqués officiellement par African Tour. Les modalités, les échéances éventuelles et les coordonnées nécessaires sont transmises avant toute transaction.<br/>
                Le départ peut être conditionné à l’atteinte d’un nombre minimal de participantes et participants, si ce seuil est prévu pour le voyage. Le seuil et la date limite de confirmation sont communiqués avant l’inscription.<br/>
                Si le voyage est annulé parce que le nombre minimal requis n’est pas atteint, les sommes versées sont remboursées selon les modalités annoncées et les dispositions légales applicables.<br/>
                En cas de paiement fractionné, les échéances et leurs dates limites sont communiquées au moment de l’inscription.</p>

                <p><strong>1.2 Modalités de remboursement et de désistement</strong><br/>
                Toute demande d’annulation ou de désistement à l’initiative de la participante ou du participant doit être adressée par écrit à African Tour. Les conditions applicables sont celles prévues dans les présentes conditions et dans les informations communiquées avant l’inscription.<br/>
                En cas d’annulation du voyage à l’initiative d’African Tour, quelle qu’en soit la raison, toutes les sommes versées au titre du voyage seront intégralement remboursées, y compris l’acompte. Le remboursement sera effectué selon les modalités et dans le délai applicables, conformément aux dispositions légales en vigueur.<br/>
                En cas de désistement personnel, les conditions relatives à l’acompte prévues à l’article 1.3 s’appliquent, sous réserve des dispositions légales impératives. Chaque personne doit vérifier sa disponibilité et la validité de ses documents de voyage avant de s’inscrire. Il est recommandé de souscrire une assurance couvrant notamment l’annulation, les frais médicaux et le rapatriement.</p>

                <p><strong>1.3 Conditions relatives à l’acompte</strong><br/>
                Un acompte est demandé lors de l’inscription afin de confirmer la participation et de permettre le lancement des démarches d’organisation et de réservation.<br/>
                En cas de désistement à l’initiative de la participante ou du participant, l’acompte versé n’est pas remboursable, sous réserve des dispositions légales impératives applicables.<br/>
                La participante ou le participant reconnaît avoir été informé de cette condition avant le versement de l’acompte.</p>

                <p><strong>1.4 Utilisation des données personnelles</strong><br/>
                Les données personnelles collectées, notamment les coordonnées et les informations d’identité nécessaires, sont utilisées pour organiser le séjour, effectuer les réservations et communiquer avec les personnes inscrites.<br/>
                Ces données sont traitées conformément à la réglementation applicable en matière de protection des données personnelles.</p>

                <h5 className="font-bold text-ink">2. Éthique, savoir-vivre et responsabilité personnelle</h5>
                <p><strong>2.1 Prestations, encadrement et organisation</strong><br/>
                African Tour fournit les prestations explicitement mentionnées dans le programme officiel communiqué avant le départ, notamment les hébergements, transports organisés, activités et excursions incluses.<br/>
                Toute prestation non incluse dans le programme, notamment pendant les temps libres, relève de l’initiative de la personne concernée, sous réserve des obligations légales applicables.<br/>
                Les horaires d’encadrement et les modalités d’accompagnement sont communiqués avant le départ. African Tour peut adapter le programme pour des raisons logistiques, météorologiques, de sécurité ou indépendantes de sa volonté, en veillant autant que possible à préserver l’esprit général du séjour et à informer les personnes inscrites des changements significatifs.<br/>
                Les prestations des partenaires locaux restent soumises à leurs conditions propres, sans préjudice des obligations légales d’African Tour. Il est recommandé de souscrire une assurance adaptée, notamment pour les frais médicaux, le rapatriement et l’annulation.</p>

                <p><strong>2.2 Cohabitation et savoir-vivre</strong><br/>
                Chaque participante ou participant s’engage à respecter les autres membres du groupe, les organisateurs, les prestataires et les personnes rencontrées durant le séjour.<br/>
                Lorsque le partage d’un logement, d’une chambre ou d’espaces communs est prévu, chacun s’engage à faire preuve de respect, de tolérance et de savoir-vivre.<br/>
                Tout comportement violent, menaçant, harcelant ou discriminatoire pourra entraîner des mesures adaptées, pouvant aller jusqu’à l’exclusion du séjour dans les conditions permises par la loi.</p>

                <p><strong>2.3 Responsabilité personnelle et signalement</strong><br/>
                Chaque personne demeure responsable de ses effets personnels et doit prendre les précautions nécessaires pour protéger ses documents et objets de valeur.<br/>
                Tout incident, comportement inapproprié ou situation susceptible de compromettre la sécurité d’une personne doit être signalé dans les meilleurs délais à l’équipe d’encadrement.</p>

                <p><strong>2.4 Respect des communautés locales</strong><br/>
                Les voyages African Tour reposent sur la découverte, la rencontre et le respect des populations locales. Chaque personne s’engage à respecter les coutumes, traditions, lieux de vie et sensibilités des communautés rencontrées, dans un esprit d’écoute et de respect mutuel.</p>

                <p><strong>2.5 Utilisation des outils numériques et droit à l’image</strong><br/>
                Aucune photographie, vidéo ou publication permettant d’identifier une personne ne doit être réalisée ou diffusée sans son accord lorsque celui-ci est requis.<br/>
                Toute utilisation de photographies ou de vidéos par African Tour à des fins de communication fait l’objet d’une information et, lorsque nécessaire, d’un consentement distinct.</p>

                <p><strong>2.6 Participation aux actions solidaires</strong><br/>
                Certains voyages peuvent comprendre des actions solidaires organisées avec des associations ou partenaires locaux. Les participantes et participants s’engagent à respecter les personnes, les consignes et les objectifs des structures partenaires, ainsi que la dignité et la vie privée des bénéficiaires.<br/>
                Les actions sont définies en coordination avec les partenaires locaux, en tenant compte de leurs besoins et de leurs possibilités. Toute contribution financière destinée à une association ou à un partenaire est présentée de manière transparente, notamment lorsqu’elle est incluse dans le prix du voyage.</p>

                <p><strong>2.7 Dégâts matériels et consignes de sécurité</strong><br/>
                Chaque personne s’engage à respecter les équipements, les lieux d’hébergement, le matériel mis à disposition et les consignes de sécurité. Toute personne responsable d’un dommage causé intentionnellement ou par négligence pourra être tenue d’en répondre conformément aux règles légales applicables.</p>

                <p><strong>2.8 Imprévus et limites du séjour</strong><br/>
                African Tour organise chaque séjour dans le respect du programme communiqué, des dates prévues et des prestations convenues. Toute prolongation ou réduction personnelle du séjour en dehors des dates officielles doit être organisée et financée par la personne concernée, sauf accord écrit contraire.<br/>
                En cas de circonstances exceptionnelles, de force majeure ou d’événements indépendants de la volonté des organisateurs, des modifications peuvent être nécessaires. Les conséquences éventuelles sur les prestations et les remboursements sont traitées conformément au contrat et aux dispositions légales applicables.</p>

                <h5 className="font-bold text-ink">3. Dispositions générales</h5>
                <p>Les présentes conditions définissent le cadre de participation aux voyages organisés par African Tour. Elles complètent les informations figurant dans le programme officiel, le récapitulatif d’inscription et les conditions de vente communiquées avant le paiement.<br/>
                Si une clause devait être reconnue invalide ou inapplicable, les autres dispositions resteraient applicables dans la mesure permise par la loi.<br/>
                Le droit applicable et les juridictions compétentes sont déterminés conformément aux règles légales applicables et aux informations contractuelles communiquées par African Tour.</p>
              </div>

              <div className="flex items-start space-x-4 bg-citra-orange/10 p-4 rounded-xl border border-citra-orange/20">
                <Checkbox 
                  id="terms" 
                  checked={acceptedTerms} 
                  onCheckedChange={(c) => setAcceptedTerms(c as boolean)} 
                  className="mt-1 w-6 h-6 rounded-md border-citra-orange/40 data-[state=checked]:bg-citra-orange data-[state=checked]:border-citra-orange"
                />
                <Label htmlFor="terms" className="text-base font-dm-sans text-ink/90 cursor-pointer font-bold leading-snug">
                  Je déclare avoir lu, compris et accepté l'ensemble des Conditions générales de participation aux voyages African Tour.
                </Label>
              </div>
            </div>

            <div className="py-8">
               <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 mb-8 text-center shadow-sm">
 <h4 className="font-pp-neue-corp-compact font-semibold text-xl mb-2">Les prochaines étapes</h4>
                 <ul className="text-sm font-dm-sans text-ink/80 space-y-2">
                   <li>1. Remplissez ce formulaire, puis payez l'acompte (ou la totalité) via Stripe.</li>
                   <li>2. Tu seras contactée très bientôt par téléphone !</li>
                   <li>3. Nous t'enverrons les documents de voyage à signer par e-mail.</li>
                   <li>4. Ensuite, tu seras ajoutée au Groupe WhatsApp du Voyage.</li>
                 </ul>
                 <p className="mt-4 font-bold text-citra-orange">Bienvenue dans l'aventure African Tour !</p>
               </div>
            </div>

          </form>
        </div>

        {error && (
          <p role="alert" className="px-6 py-3 bg-white font-dm-sans font-bold text-destructive shrink-0">{error}</p>
        )}

        {/* Footer actions */}
        <div className="p-6 bg-white/80 backdrop-blur-md border-t border-ink/10 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-4">
           <div className="text-ink/70 font-dm-sans text-sm">
             Total du voyage : <strong className="text-ink text-lg">{trip.price} €</strong>
           </div>
           <div className="flex gap-4 w-full sm:w-auto">
              <Button type="button" variant="ghost" onClick={handleClose} className="w-full sm:w-auto rounded-full font-dm-sans font-bold">
                Annuler
              </Button>
              <Button 
                type="submit" 
                form="booking-form"
                disabled={!isValid || submitting} 
                className="w-full sm:w-auto rounded-full bg-citra-orange text-white hover:bg-citra-orange/90 font-dm-sans font-bold shadow-md transition-all h-12 px-8 disabled:opacity-50"
              >
                {submitting ? "Envoi…" : isValid ? "Valider mon inscription" : "Remplissez les champs obligatoires"}
              </Button>
           </div>
        </div>
        </>
        )}

      </DialogContent>
    </Dialog>
  );
};

export default BookingFormModal;
