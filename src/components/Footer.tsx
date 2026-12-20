import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Phone, MessageCircle, Mail, MapPin, Landmark, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onApplyClick: () => void;
  onOpenCalculator: () => void;
  onOpenAdmin: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onApplyClick,
  onOpenCalculator,
  onOpenAdmin,
  onScrollToSection,
}) => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#083521] text-emerald-100 border-t border-[#5eead4]/20 pt-16 pb-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-emerald-400/20">
          {/* Col 1: Brand & Initiative Info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#34c7a5] to-[#d9f47b] border border-white/30 flex items-center justify-center text-[#06291b] shadow-lg">
                <Landmark className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#d9f47b] block">
                  {t.nationalTitle}
                </span>
                <h3 className="font-black text-white text-base sm:text-lg leading-tight">
                  {t.portalName}
                </h3>
                <span className="text-xs text-emerald-200/80 font-medium">{t.portalSub}</span>
              </div>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed max-w-sm">
              {t.footerDesc}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0c4a30] border border-[#5eead4]/30 rounded-lg text-xs text-emerald-50">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5eead4]" />
              <span>State Bank SBP Approved Microfinance Initiative</span>
            </div>
          </div>

          {/* Col 2: Contact Info */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#d9f47b]">
              {t.footerContactHeading}
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-emerald-50">
                <Phone className="w-3.5 h-3.5 text-[#d9f47b] shrink-0" />
                <span className="text-emerald-200/80 text-[11px] font-mono">{t.helpline}:</span>
                <a href="tel:0512310477" className="hover:text-white font-mono font-bold">
                  051-2310477
                </a>
              </div>
              {/* Verified WhatsApp +92 309 8252089 */}
              <div className="flex items-center gap-2 text-emerald-50">
                <MessageCircle className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                <a
                  href="https://wa.me/923098252089"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white font-mono text-[#a7f3d0] font-bold"
                >
                  WhatsApp
                </a>
              </div>
              <div className="flex items-center gap-2 text-emerald-50">
                <Mail className="w-3.5 h-3.5 text-emerald-200/80 shrink-0" />
                <a href="mailto:support@asaankarobar.gov.pk" className="hover:text-white text-emerald-100">
                  support@asaankarobar.gov.pk
                </a>
              </div>
              <div className="flex items-start gap-2 text-emerald-50 pt-1">
                <MapPin className="w-3.5 h-3.5 text-[#d9f47b] shrink-0 mt-0.5" />
                <span className="text-emerald-100/80 text-[11px]">
                  {t.footerAddress}
                </span>
              </div>
            </div>
          </div>

          {/* Col 3: Sections & Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#d9f47b]">
              {t.footerSectionHeading}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onApplyClick}
                  className="text-emerald-100 hover:text-[#d9f47b] hover:underline transition-colors font-medium text-start cursor-pointer"
                >
                  {t.wizardTitle}
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenCalculator}
                  className="text-emerald-100 hover:text-[#d9f47b] hover:underline transition-colors font-medium text-start cursor-pointer"
                >
                  {t.calcBadge}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onScrollToSection('leadership-section')}
                  className="text-emerald-100 hover:text-[#d9f47b] hover:underline transition-colors font-medium text-start cursor-pointer"
                >
                  {t.navLeadership}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onScrollToSection('why-programme')}
                  className="text-emerald-100 hover:text-[#d9f47b] hover:underline transition-colors font-medium text-start cursor-pointer"
                >
                  {t.navProgramme}
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenAdmin}
                  className="text-[#d9f47b] hover:text-white hover:underline transition-colors font-semibold text-start cursor-pointer"
                >
                  {t.adminConsole}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-emerald-200/80">
          <div className="flex gap-4">
            <span className="hover:text-white cursor-pointer">{t.footerTerms}</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">{t.footerPrivacy}</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">{t.footerSamaNotice}</span>
          </div>
          <div>{t.footerCopyright}</div>
        </div>
      </div>
    </footer>
  );
};
