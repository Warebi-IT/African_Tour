import { Link } from "react-router-dom";
import AnimatedLogo from "@/components/AnimatedLogo";
import { Instagram, Mail } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Footer = () => {
  return (
    <footer className="py-16 mt-20 bg-espresso text-cream-card">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all group mb-6"
            >
              <AnimatedLogo className="h-20 w-20 -my-6 -ml-4 -mr-[28px]" />
              <div className="flex items-baseline gap-0">
                <span className="font-pp-neue-corp-compact text-xl font-semibold tracking-tight text-ink leading-none group-hover:text-citra-orange transition-colors">
                  African
                </span>
                <span className="font-pp-neue-corp-compact text-xl not-italic font-medium tracking-tight text-citra-orange leading-none">
                  Tour
                </span>
              </div>
            </Link>
            <p className="text-cream-card/80 text-sm font-dm-sans font-medium leading-relaxed">
              Des voyages de groupe solidaires en Afrique : découvrir, rencontrer,
              partager. Une aventure humaine, avant tout.
            </p>
          </div>

          {/* Links */}
          <div>
 <h4 className="font-pp-neue-corp-compact text-2xl font-semibold text-cream-card tracking-tight mb-4">
              Navigation
            </h4>
            <div className="flex flex-col sm:flex-row gap-8 sm:gap-16">
              <ul className="space-y-3">
                {[
                  { label: "Accueil", to: "/" },
                  { label: "Voyages", to: "/voyages" },
                  { label: "Concept", to: "/concept" },
                  { label: "Galerie", to: "/galerie" },
                  { label: "Contact", to: "/contact" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm font-dm-sans font-medium text-cream-card/70 hover:text-citra-orange transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-3">
                {[
                  // Masqué temporairement : { label: "Mentions Légales", to: "/mentions-legales" },
                  { label: "Confidentialité", to: "/politique-confidentialite" },
                  // Masqué temporairement : { label: "CGV", to: "/cgv" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm font-dm-sans font-medium text-cream-card/70 hover:text-citra-orange transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div>
 <h4 className="font-pp-neue-corp-compact text-2xl font-semibold text-cream-card tracking-tight mb-4">
              Nous suivre
            </h4>
            <div className="flex gap-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="https://www.instagram.com/african__tour/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full shadow-sm bg-white/10 flex items-center justify-center text-cream-card hover:bg-citra-orange hover:text-ink hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                    aria-label="Instagram"
                  >
                    <Instagram size={20} />
                  </a>
                </TooltipTrigger>
                <TooltipContent className="bg-ink border-cream-card/10 text-cream-card font-dm-sans">
                  <p>Instagram</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="https://www.tiktok.com/@african_tour"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full shadow-sm bg-white/10 flex items-center justify-center text-cream-card hover:bg-citra-orange hover:text-ink hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                    aria-label="TikTok"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                    </svg>
                  </a>
                </TooltipTrigger>
                <TooltipContent className="bg-ink border-cream-card/10 text-cream-card font-dm-sans">
                  <p>TikTok</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="mailto:contact.theafricantour@gmail.com"
                    className="w-12 h-12 rounded-full shadow-sm bg-white/10 flex items-center justify-center text-cream-card hover:bg-citra-orange hover:text-ink hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                    aria-label="Email"
                  >
                    <Mail size={20} />
                  </a>
                </TooltipTrigger>
                <TooltipContent className="bg-ink border-cream-card/10 text-cream-card font-dm-sans">
                  <p>Email</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        <div className="pt-8 text-left md:text-center mt-8 border-t border-cream-card/10">
          <p className="text-xs font-dm-sans font-medium uppercase tracking-widest text-cream-card/60">
            © {new Date().getFullYear()} AFRICAN TOUR. TOUS DROITS RÉSERVÉS.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
