import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Award, Landmark, UserCheck } from 'lucide-react';

export const LeadershipSection: React.FC = () => {
  const { t } = useLanguage();
  const [shehbazImgError, setShehbazImgError] = useState(false);
  const [maryamImgError, setMaryamImgError] = useState(false);

  return (
    <section
      id="leadership-section"
      className="bg-[#0d4d32]/92 backdrop-blur-md text-white py-16 px-4 sm:px-8 border-y border-[#5eead4]/25 relative overflow-hidden"
    >
      {/* Ambient mint and lime lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] bg-[#34c7a5]/15 blur-[170px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#083823] border border-[#5eead4]/35 rounded-full text-xs text-[#d9f47b] font-extrabold tracking-widest uppercase mb-3 shadow-md">
            <Award className="w-4 h-4 text-[#d9f47b]" />
            <span>{t.leadershipKicker}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {t.leadershipHeading}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl mx-auto mt-2 leading-relaxed">
            {t.leadershipSub}
          </p>
        </div>

        {/* Dignified Leadership Portraits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Card 1: Prime Minister Shehbaz Sharif */}
          <div className="bg-gradient-to-b from-[#116140] to-[#083a24] border border-[#a7f3d0]/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative group hover:border-[#d9f47b] transition-all flex flex-col justify-between">
            <div>
              {/* Top Title Header */}
              <div className="flex items-center justify-between pb-4 border-b border-emerald-300/20 mb-5">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d9f47b] block">
                    {t.pmTitle}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                    {t.pmName}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#083823] border border-[#5eead4]/35 flex items-center justify-center text-[#d9f47b] shadow-inner">
                  <Landmark className="w-5 h-5" />
                </div>
              </div>

              {/* Portrait Image with border */}
              <div className="relative mb-5 rounded-2xl overflow-hidden border border-[#a7f3d0]/30 shadow-xl aspect-[3/4] max-h-[440px] bg-[#06291b] flex items-center justify-center">
                {!shehbazImgError ? (
                  <img
                    src="/src/assets/images/shehbaz_sharif_portrait_1792236888234.jpg"
                    alt="Prime Minister Mian Muhammad Shehbaz Sharif"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    onError={() => setShehbazImgError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#116843] to-[#072e1d] text-center p-6 text-emerald-100 space-y-3">
                    <div className="w-20 h-20 rounded-full bg-[#083823] border-2 border-[#d9f47b] flex items-center justify-center text-[#d9f47b] shadow-lg">
                      <UserCheck className="w-10 h-10 text-[#d9f47b]" />
                    </div>
                    <span className="font-bold text-white text-lg">Prime Minister Mian Muhammad Shehbaz Sharif</span>
                    <span className="text-xs text-[#a7f3d0] font-semibold px-3 py-1 bg-[#083823] rounded-full border border-[#5eead4]/30">
                      Patron-in-Chief · Asaan Karobar National Scheme
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#06291b]/85 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 right-3 text-start bg-[#06291b]/85 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-[#5eead4]/25">
                  <span className="text-[10px] text-[#d9f47b] font-bold block uppercase tracking-wider">
                    {t.pmTitle}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {t.pmName}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Leadership Quote */}
            <blockquote className="relative p-4 rounded-xl bg-[#07311f] border border-[#5eead4]/20 text-xs sm:text-sm text-emerald-50 italic leading-relaxed">
              <p className="relative z-10 pt-1">{t.pmQuote}</p>
            </blockquote>
          </div>

          {/* Card 2: Chief Minister Maryam Nawaz */}
          <div className="bg-gradient-to-b from-[#116140] to-[#083a24] border border-[#a7f3d0]/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative group hover:border-[#d9f47b] transition-all flex flex-col justify-between">
            <div>
              {/* Top Title Header */}
              <div className="flex items-center justify-between pb-4 border-b border-emerald-300/20 mb-5">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d9f47b] block">
                    {t.cmTitle}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                    {t.cmName}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#083823] border border-[#5eead4]/35 flex items-center justify-center text-[#d9f47b] shadow-inner">
                  <Landmark className="w-5 h-5" />
                </div>
              </div>

              {/* Portrait Image with border */}
              <div className="relative mb-5 rounded-2xl overflow-hidden border border-[#a7f3d0]/30 shadow-xl aspect-[3/4] max-h-[440px] bg-[#06291b] flex items-center justify-center">
                {!maryamImgError ? (
                  <img
                    src="/src/assets/images/maryam_nawaz_portrait_1792236901504.jpg"
                    alt="Chief Minister Maryam Nawaz Sharif"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    onError={() => setMaryamImgError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#116843] to-[#072e1d] text-center p-6 text-emerald-100 space-y-3">
                    <div className="w-20 h-20 rounded-full bg-[#083823] border-2 border-[#d9f47b] flex items-center justify-center text-[#d9f47b] shadow-lg">
                      <UserCheck className="w-10 h-10 text-[#d9f47b]" />
                    </div>
                    <span className="font-bold text-white text-lg">Chief Minister Maryam Nawaz Sharif</span>
                    <span className="text-xs text-[#a7f3d0] font-semibold px-3 py-1 bg-[#083823] rounded-full border border-[#5eead4]/30">
                      Youth & Women Enterprise Empowerment Lead
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#06291b]/85 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 right-3 text-start bg-[#06291b]/85 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-[#5eead4]/25">
                  <span className="text-[10px] text-[#d9f47b] font-bold block uppercase tracking-wider">
                    {t.cmTitle}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {t.cmName}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Leadership Quote */}
            <blockquote className="relative p-4 rounded-xl bg-[#07311f] border border-[#5eead4]/20 text-xs sm:text-sm text-emerald-50 italic leading-relaxed">
              <p className="relative z-10 pt-1">{t.cmQuote}</p>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
};
