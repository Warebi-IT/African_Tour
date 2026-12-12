import { useState } from "react";
import { Send, Instagram } from "lucide-react";
import bgMaroc from "@/assets/dest-maroc.jpg";
import { submitForm } from "@/lib/submitForm";

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSending(true);
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await submitForm("contact", fields);
    setSending(false);
    if (ok) setSubmitted(true);
    else setError("Votre message n'a pas pu être envoyé. Réessayez dans un instant ou contactez-nous sur Instagram.");
  };

  return (
    <section id="contact" className="relative min-h-screen flex items-center pt-24 pb-12 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 w-full h-full z-0">
        <img src={bgMaroc} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(45,27,16,0.72)]" />
      </div>

      {/* Form & Text Container */}
      <div className="container mx-auto px-6 lg:px-12 relative z-10 flex flex-col lg:flex-row items-center justify-end w-full max-w-none min-h-[calc(100vh-8rem)] mt-20 lg:mt-0">
          
          {/* Text at Left (Top on Mobile) */}
          <div className="lg:absolute lg:top-1/2 lg:-translate-y-1/2 lg:left-12 text-center lg:text-left text-white w-full lg:w-auto mb-12 lg:mb-0 z-20 flex flex-col items-center lg:items-start">
            <p className="font-dm-sans text-sm uppercase tracking-widest font-bold mb-3 text-white/90 drop-shadow-md pointer-events-none bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/20 w-max">
              Nous contacter
            </p>
 <h2 className="font-pp-neue-corp-compact text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight leading-[1.05] drop-shadow-2xl pointer-events-none mb-8 mt-2">
              Envie de <br className="hidden lg:block"/>partir ?
            </h2>
            
            {/* Social Links */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pointer-events-auto bg-white/10 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/20 shadow-xl">
              <p className="font-dm-sans text-sm font-medium text-white/90 drop-shadow-md">
                Rejoignez la communauté
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/africantour.voyages/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full shadow-lg bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-citra-orange hover:text-ink hover:scale-110 transition-all duration-300"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
                <a
                  href="https://www.tiktok.com/@africantour.voyages"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full shadow-lg bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-citra-orange hover:text-ink hover:scale-110 transition-all duration-300"
                  aria-label="TikTok"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Right Form (Glassmorphism) */}
          <div className="w-full max-w-[500px] bg-white/40 backdrop-blur-lg rounded-[32px] p-8 md:p-10 shadow-2xl border border-white/30 pointer-events-auto">
            {submitted ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto rounded-full bg-citra-orange/20 flex items-center justify-center mb-6">
                  <Send size={32} className="text-citra-orange" />
                </div>
 <h3 className="font-pp-neue-corp-compact text-3xl font-semibold text-ink tracking-tight mb-4">
                  Message envoyé !
                </h3>
                <p className="font-dm-sans text-lg font-medium text-ink/70">
                  Merci pour votre intérêt. Notre équipe vous contactera sous 24h.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Champ piège anti-robots */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-dm-sans font-bold text-ink mb-2">
                      Prénom
                    </label>
                    <input
                      type="text"
                      name="prenom"
                      required
                      className="w-full rounded-[16px] border-none bg-gray-100/80 px-5 py-4 text-base font-dm-sans text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-citra-orange/50 transition-all"
                      placeholder="Votre prénom"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-dm-sans font-bold text-ink mb-2">
                      Nom
                    </label>
                    <input
                      type="text"
                      name="nom"
                      required
                      className="w-full rounded-[16px] border-none bg-gray-100/80 px-5 py-4 text-base font-dm-sans text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-citra-orange/50 transition-all"
                      placeholder="Votre nom"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-dm-sans font-bold text-ink mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full rounded-[16px] border-none bg-gray-100/80 px-5 py-4 text-base font-dm-sans text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-citra-orange/50 transition-all"
                    placeholder="votre@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-dm-sans font-bold text-ink mb-2">
                    Destination souhaitée
                  </label>
                  <select
                    name="destination"
                    required
                    className="w-full rounded-[16px] border-none bg-gray-100/80 px-5 py-4 text-base font-dm-sans text-ink focus:outline-none focus:ring-2 focus:ring-citra-orange/50 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Choisir une destination</option>
                    <option value="Sénégal">Sénégal</option>
                    <option value="Maroc">Maroc</option>
                    <option value="Tanzanie">Tanzanie (bientôt)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-dm-sans font-bold text-ink mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    maxLength={5000}
                    rows={4}
                    className="w-full rounded-[16px] border-none bg-gray-100/80 px-5 py-4 text-base font-dm-sans text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-citra-orange/50 transition-all resize-none"
                    placeholder="Dites-nous en plus sur votre projet de voyage…"
                  />
                </div>
                {error && (
                  <p role="alert" className="rounded-[16px] bg-white/80 px-4 py-3 font-dm-sans font-bold text-ink">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="disabled:opacity-60 w-full rounded-full bg-citra-orange py-4 text-lg font-dm-sans font-bold text-white hover:scale-[1.02] transition-transform shadow-[0_8px_30px_rgba(185,95,61,0.35)] flex items-center justify-center gap-3"
                >
                  <Send size={20} />
                  {sending ? "Envoi…" : "Envoyer"}
                </button>
              </form>
            )}
          </div>
      </div>
    </section>
  );
};

export default Contact;
