import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  MessageCircle,
} from 'lucide-react';

interface HeroProps {
  onApplyClick: () => void;
  onLearnMoreClick: () => void;
  onOpenCalculator: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onApplyClick,
  onOpenCalculator,
}) => {
  const { t, isRtl, language } = useLanguage();

  return (
    <div className="relative overflow-hidden pt-12 pb-20 px-4 sm:px-8 border-b border-[#116843]/15">
      <div className="relative max-w-5xl mx-auto text-center space-y-7">
        {/* Regulatory Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#0c4a30]/95 border border-[#a7f3d0]/30 rounded-full text-xs text-[#d9f47b] font-bold shadow-md">
          <ShieldCheck className="w-4 h-4 text-[#5eead4] shrink-0" />
          <span>{t.heroBadge}</span>
        </div>

        {/* Main Headline */}
        <h1
          className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#06291b] leading-tight max-w-4xl mx-auto drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]"
          style={{ textWrap: 'balance' }}
        >
          {t.heroTitle}
        </h1>

        {/* Subtitle stating Rs. 50,000 to Rs. 10,000,000 */}
        <p className="text-sm sm:text-base text-[#0b3b27] leading-relaxed font-medium max-w-3xl mx-auto">
          {t.heroSubtitle}
        </p>

        {/* Quick Limit Presets Strip (Starting from Rs. 50,000) */}
        <div className="max-w-2xl mx-auto p-4 bg-white/88 backdrop-blur-md border border-[#116843]/20 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between text-xs mb-2.5">
            <span className="font-bold text-[#0c4a30] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#116843]" />
              <span>
                {language === 'ur' ? 'فوری فنانسنگ کی حدیں (50,000 سے شروع):' : 'Financing brackets starting from Rs. 50,000:'}
              </span>
            </span>
            <span className="text-[10px] text-[#0f5b3a] font-mono font-bold">PKR 50,000 - 10,000,000</span>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {['Rs. 50,000', 'Rs. 250,000', 'Rs. 500,000', 'Rs. 1,500,000', 'Rs. 3,000,000', 'Rs. 7,500,000'].map((val) => (
              <button
                key={val}
                onClick={onApplyClick}
                className="px-3 py-1.5 bg-[#ecfdf5] hover:bg-[#116843] hover:text-[#d9f47b] border border-[#116843]/25 rounded-lg text-xs font-mono font-bold text-[#072b1c] transition-all cursor-pointer"
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <button
            onClick={onApplyClick}
            className="px-8 py-4 bg-[#0b472d] hover:bg-[#083521] text-[#d9f47b] font-black text-sm sm:text-base rounded-xl transition-transform active:scale-95 shadow-xl shadow-[#06291b]/25 flex items-center gap-2.5 cursor-pointer"
          >
            <span>{t.heroCtaApply}</span>
            <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>

          <button
            onClick={onOpenCalculator}
            className="px-6 py-4 bg-white/92 hover:bg-white text-[#072b1c] font-bold text-sm sm:text-base rounded-xl border border-[#116843]/25 transition-colors flex items-center gap-2 shadow-md cursor-pointer"
          >
            <span>{t.heroCtaCalc}</span>
          </button>

          <a
            href="https://wa.me/923098252089"
            target="_blank"
            rel="noreferrer"
            className="px-5 py-4 bg-[#116843]/92 hover:bg-[#0c4a30] border border-white/30 text-white font-bold text-sm rounded-xl transition-colors flex items-center gap-2 shadow-md"
          >
            <MessageCircle className="w-4 h-4 text-[#d9f47b]" />
            <span>WhatsApp</span>
          </a>
        </div>

        {/* Quick Trust Highlights */}
        <div className="pt-2 flex flex-wrap justify-center gap-6 text-xs text-[#072b1c] font-bold">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0c4a30]" />
            <span>{language === 'ur' ? '50,000 سے شروع' : 'Starts from Rs. 50,000'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0c4a30]" />
            <span>{language === 'ur' ? 'تمام شہری اہل ہیں' : 'All Pakistani Citizens Eligible'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0c4a30]" />
            <span>{language === 'ur' ? '100% شرعی اصول' : '100% Sharia-Compliant'}</span>
          </div>
        </div>

        {/* 3 Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 max-w-4xl mx-auto">
          <div className="bg-[#0c4a30]/92 backdrop-blur-md border border-[#a7f3d0]/25 rounded-2xl p-4 text-center shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-100/80 block">
              {t.statMaxLimit}
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono text-[#d9f47b] mt-1 tabular-nums">
              PKR 10,000,000
            </div>
            <span className="text-[11px] text-emerald-100/90 mt-0.5 block">{t.statMaxLimitSub}</span>
          </div>

          <div className="bg-[#0c4a30]/92 backdrop-blur-md border border-[#a7f3d0]/25 rounded-2xl p-4 text-center shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-100/80 block">
              {t.statApprovalTime}
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono text-[#6ee7b7] mt-1 tabular-nums">
              24 Hours
            </div>
            <span className="text-[11px] text-emerald-100/90 mt-0.5 block">{t.statApprovalTimeSub}</span>
          </div>

          <div className="bg-[#0c4a30]/92 backdrop-blur-md border border-[#a7f3d0]/25 rounded-2xl p-4 text-center shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-100/80 block">
              {t.statBeneficiaries}
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono text-[#d9f47b] mt-1 tabular-nums">
              85,000+
            </div>
            <span className="text-[11px] text-emerald-100/90 mt-0.5 block">{t.statBeneficiariesSub}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
