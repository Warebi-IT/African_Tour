import { useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Sparkles } from "lucide-react";
import heroBg from "@/assets/hero-plage-senegal.webp";
import imgPirogues from "@/assets/pirogues.jpeg";
import imgMaroc from "@/assets/dest-maroc.jpg";
import imgTanzanie from "@/assets/dest-tanzanie.jpg";

const Hero = () => {
  const [activeImg, setActiveImg] = useState<number | null>(null);

  const handleImgClick = (index: number) => {
    setActiveImg(activeImg === index ? null : index);
  };

  return (
    <section
      id="accueil"
      className="relative z-0 w-full min-h-screen min-h-[100svh] flex flex-col items-start justify-start px-5 sm:px-8 md:px-16 pt-28 md:pt-36 pb-14 bg-transparent"
    >
      {/* Background Image (Behind Everything) */}
      <div className="absolute inset-0 w-full h-full z-[-2]">
        <img
          src={heroBg}
          alt="Groupe d'amis marchant ensemble sur une plage du Sénégal au coucher du soleil, devant des pirogues colorées"
          className="w-full h-full object-cover object-bottom"
          style={{ filter: "brightness(0.86)" }}
          fetchPriority="high"
          decoding="async"
        />
        {/* Ciel clair : voile brun à gauche pour garder le texte blanc lisible */}
        <div className="hidden absolute inset-0 bg-espresso/35 lg:bg-espresso/10" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(45,27,16,0.85)_0%,rgba(45,27,16,0.3)_100%)] md:bg-[linear-gradient(90deg,rgba(81,48,0,0.86)_0%,rgba(81,48,0,0.55)_45%,rgba(81,48,0,0)_100%)]" />
        <div className="hidden absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent" />
      </div>

      {/*
        Left Content (Text)
      */}
      <div className="relative z-10 w-full md:w-[85%] lg:w-[55%] flex flex-col items-start text-left mt-0 pointer-events-none">

        {/* Badges */}
        <div className="flex flex-row flex-wrap items-center gap-3 mb-4 pointer-events-none">
          <div className="uppercase tracking-[0.2em] text-[13px] md:text-[14px] font-dm-sans font-bold text-hazard-yellow bg-transparent px-4 py-2 rounded-full w-max border border-[rgba(217,198,165,0.4)]">
            Découvrir • Rencontrer • Partager
          </div>
          <div className="flex items-center gap-1.5 bg-[rgba(45,27,16,0.55)] px-4 py-2 rounded-full w-max border border-[rgba(246,241,232,0.2)]">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-[#D9C6A5]">
              <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
            </svg>
            <span className="font-dm-sans text-sm font-bold text-cream-card">4.93 / 5</span>
            <span className="font-dm-sans text-sm text-[rgba(246,241,232,0.7)] mx-0.5">•</span>
            <span className="font-dm-sans text-sm font-medium text-[rgba(246,241,232,0.8)]">200+ avis</span>
          </div>
        </div>

        {/* Headline */}
        <h1 className="font-pp-neue-corp-compact font-bold uppercase text-cream-card text-[clamp(40px,7.2vw,108px)] tracking-normal whitespace-nowrap mb-4 sm:mb-5 leading-[0.95]">
          <span className="block font-bold">Vivez l'Afrique</span>
          <span className="block font-bold not-italic text-hazard-yellow">autrement.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-cream-card font-dm-sans text-[clamp(16px,1.4vw,20px)] max-w-[42rem] font-normal leading-snug mb-5 sm:mb-6">
          Des voyages en groupe, des rencontres authentiques et des expériences qui restent
          bien après le retour. Seul, en couple ou entre amis, l'aventure commence ensemble.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-center gap-4 w-full sm:w-auto pointer-events-auto">
          <Link
            to="/voyages"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap bg-cream-card text-citra-orange px-[34px] py-4 rounded-[10px] text-base font-dm-sans font-bold uppercase tracking-[0.04em] transition-colors hover:bg-hazard-yellow"
          >
            <Compass size={20} strokeWidth={2.5} />
            Découvrir nos voyages
          </Link>
          <Link
            to="/concept"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap bg-transparent text-cream-card px-[34px] py-4 rounded-[10px] text-base font-dm-sans font-bold transition-colors hover:bg-[rgba(246,241,232,0.12)] border border-cream-card"
          >
            <Sparkles size={20} strokeWidth={2.5} />
            Découvrir African Tour
          </Link>
        </div>

      </div>

      {/*
        Right Content (Photos)
        A beautiful collage of photos perfectly balancing the right edge.
      */}
      <div className="relative z-10 w-full lg:w-[30%] xl:w-[25%] mt-[5vh] lg:mt-[15vh] hidden justify-center lg:justify-end pointer-events-none">
        <div className="relative w-full max-w-[320px] md:max-w-[400px] aspect-[3/4]">

           {/* Backdrop for active image */}
           {activeImg !== null && (
             <div
               className="fixed inset-0 z-40 bg-espresso/40 backdrop-blur-md cursor-pointer pointer-events-auto transition-all duration-500"
               onClick={() => setActiveImg(null)}
             />
           )}

           {/* Third Photo (Top Right, Behind) -> z-0 */}
           <div
             onClick={() => handleImgClick(0)}
             className={`absolute -top-12 -right-12 w-3/4 aspect-square rounded-[2rem] overflow-hidden shadow-xl border-[6px] border-white transition-all duration-500 pointer-events-auto cursor-pointer
               ${activeImg === 0 ? 'z-50 scale-125 rotate-0 shadow-2xl' : 'z-0 rotate-12 hover:rotate-6 hover:scale-[1.05] opacity-90 hover:opacity-100'}
             `}
           >
             <img src={imgMaroc} alt="Patio traditionnel à Marrakech" className="w-full h-full object-cover" />
           </div>

           {/* Main Photo (Tall) -> z-10 */}
           <div
             onClick={() => handleImgClick(1)}
             className={`absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border-[6px] border-white transition-all duration-500 pointer-events-auto cursor-pointer
               ${activeImg === 1 ? 'z-50 scale-[1.15] rotate-0' : 'z-10 rotate-3 hover:rotate-1 hover:scale-[1.02]'}
             `}
           >
             <img src={imgPirogues} alt="Pirogues colorées sur une plage au Sénégal" className="w-full h-full object-cover" />
           </div>

           {/* Overlapping Photo (Square/Small) -> z-20 */}
           <div
             onClick={() => handleImgClick(2)}
             className={`absolute -bottom-8 -left-12 w-2/3 aspect-square rounded-[2rem] overflow-hidden shadow-2xl border-[6px] border-white transition-all duration-500 pointer-events-auto cursor-pointer
               ${activeImg === 2 ? 'z-50 scale-[1.35] rotate-0 -translate-y-8 translate-x-8' : 'z-20 -rotate-6 hover:-rotate-2 hover:scale-[1.05]'}
             `}
           >
             <img src={imgTanzanie} alt="Savane et Kilimandjaro en Tanzanie" className="w-full h-full object-cover" />
           </div>

        </div>
      </div>

    </section>
  );
};

export default Hero;
