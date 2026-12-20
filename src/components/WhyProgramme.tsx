import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Sparkles } from 'lucide-react';

export const WhyProgramme: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section
      id="why-programme"
      className="text-[#06291b] py-18 px-4 sm:px-8 border-b border-[#116843]/15 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#0c4a30] border border-[#5eead4]/30 rounded-full text-xs text-[#d9f47b] font-extrabold tracking-widest uppercase mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#d9f47b]" />
            <span>{t.whyKicker}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-[#06291b] tracking-tight">
            {t.whyHeading}
          </h2>
          <p className="text-xs sm:text-sm text-[#0b3b27] max-w-2xl mx-auto mt-2 leading-relaxed font-medium">
            {t.whySub}
          </p>
        </div>

        {/* 4 Pillars Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Card 01 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#116843]/20 rounded-2xl p-7 relative group hover:border-[#116843] hover:shadow-xl transition-all">
            <span className="text-xs font-mono font-black text-[#d9f47b] px-2.5 py-1 rounded-md bg-[#116843]">
              01
            </span>
            <h3 className="text-xl font-black text-[#06291b] mt-4 mb-2">{t.pillar1Title}</h3>
            <p className="text-xs text-[#154832] leading-relaxed font-medium">
              {t.pillar1Desc}
            </p>
          </div>

          {/* Card 02 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#116843]/20 rounded-2xl p-7 relative group hover:border-[#116843] hover:shadow-xl transition-all">
            <span className="text-xs font-mono font-black text-[#d9f47b] px-2.5 py-1 rounded-md bg-[#116843]">
              02
            </span>
            <h3 className="text-xl font-black text-[#06291b] mt-4 mb-2">{t.pillar2Title}</h3>
            <p className="text-xs text-[#154832] leading-relaxed font-medium">
              {t.pillar2Desc}
            </p>
          </div>

          {/* Card 03 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#116843]/20 rounded-2xl p-7 relative group hover:border-[#116843] hover:shadow-xl transition-all">
            <span className="text-xs font-mono font-black text-[#d9f47b] px-2.5 py-1 rounded-md bg-[#116843]">
              03
            </span>
            <h3 className="text-xl font-black text-[#06291b] mt-4 mb-2">{t.pillar3Title}</h3>
            <p className="text-xs text-[#154832] leading-relaxed font-medium">
              {t.pillar3Desc}
            </p>
          </div>

          {/* Card 04 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#116843]/20 rounded-2xl p-7 relative group hover:border-[#116843] hover:shadow-xl transition-all">
            <span className="text-xs font-mono font-black text-[#d9f47b] px-2.5 py-1 rounded-md bg-[#116843]">
              04
            </span>
            <h3 className="text-xl font-black text-[#06291b] mt-4 mb-2">{t.pillar4Title}</h3>
            <p className="text-xs text-[#154832] leading-relaxed font-medium">
              {t.pillar4Desc}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
