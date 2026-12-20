import React, { useState } from 'react';
import { User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  Phone,
  MessageCircle,
  LogIn,
  LogOut,
  User as UserIcon,
  CheckSquare,
  Globe,
  Landmark,
  Menu,
  X,
} from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onLogout: () => void;
  onApplyNowClick: () => void;
  onOpenAdmin: () => void;
  onScrollToSection: (sectionId: string) => void;
  activeView: 'landing' | 'apply' | 'admin' | 'calculator';
  setActiveView: (view: 'landing' | 'apply' | 'admin' | 'calculator') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenAuth,
  onLogout,
  onApplyNowClick,
  onOpenAdmin,
  onScrollToSection,
  activeView,
  setActiveView,
}) => {
  const { t, toggleLanguage } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <header className="w-full relative md:sticky md:top-0 z-40 bg-[#0d5235]/95 backdrop-blur-md text-white border-b border-[#5eead4]/25 shadow-xl">
      {/* Top Announcement Bar */}
      <div className="bg-[#083a24] border-b border-[#5eead4]/15 text-emerald-50 text-xs py-2 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* State Emblem & Country Label */}
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-4 bg-[#116843] rounded-xs border border-[#a7f3d0]/40 flex items-center justify-center shadow-xs">
              <span className="text-[10px] text-white font-bold">🇵🇰</span>
            </div>
            <span className="font-bold text-white tracking-wide">{t.nationalTitle}</span>
            <span className="text-emerald-400/50 hidden sm:inline">|</span>
            <span className="text-[#d9f47b] hidden sm:inline text-[11px] font-semibold">
              State Bank SBP Approved
            </span>
          </div>

          {/* Contact, Language Switcher & Admin Shortcuts */}
          <div className="flex items-center gap-3 sm:gap-4 text-xs">
            {/* Helpline */}
            <div className="hidden sm:flex items-center gap-1.5 text-emerald-100">
              <Phone className="w-3.5 h-3.5 text-[#d9f47b]" />
              <span className="font-mono text-emerald-200/80 text-[11px]">{t.helpline}:</span>
              <a href="tel:0512310477" className="hover:underline font-mono font-semibold text-white">
                051-2310477
              </a>
            </div>

            {/* WhatsApp link to +92 309 8252089 */}
            <div className="flex items-center gap-1.5 text-emerald-100">
              <MessageCircle className="w-3.5 h-3.5 text-[#5eead4]" />
              <a
                href="https://wa.me/923098252089"
                target="_blank"
                rel="noreferrer"
                className="hover:underline font-mono text-[#a7f3d0] hover:text-white font-semibold flex items-center gap-1"
              >
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Language Switcher Button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0d5235] hover:bg-[#116843] text-[#d9f47b] border border-[#5eead4]/30 text-xs font-semibold transition-all shadow-xs cursor-pointer"
              title="Switch Language (English / اردو)"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.switchLanguage}</span>
            </button>

            {/* Admin Approver Toggle */}
            <button
              onClick={onOpenAdmin}
              className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-[#d9f47b] text-[#06291b] font-black shadow-md'
                  : 'bg-[#0d5235] hover:bg-[#116843] text-emerald-50 border border-[#5eead4]/30'
              }`}
            >
              <CheckSquare className="w-3 h-3 text-[#d9f47b]" />
              <span>{t.adminConsole}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <div
          onClick={() => {
            setActiveView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#34c7a5] to-[#d9f47b] border border-white/40 flex items-center justify-center text-[#06291b] shadow-lg group-hover:scale-105 transition-transform">
            <Landmark className="w-6 h-6 text-[#06291b]" />
          </div>
          <div>
            <div className="font-black text-sm sm:text-base lg:text-lg tracking-tight text-white flex items-center gap-2">
              <span>{t.portalName}</span>
            </div>
            <div className="text-[11px] text-[#d9f47b] font-medium -mt-0.5">
              {t.portalSub}
            </div>
          </div>
        </div>

        {/* Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-xs sm:text-sm font-semibold text-emerald-50">
          <button
            onClick={() => handleNavClick('leadership-section')}
            className="hover:text-[#d9f47b] transition-colors cursor-pointer"
          >
            {t.navLeadership}
          </button>
          <button
            onClick={() => handleNavClick('why-programme')}
            className="hover:text-[#d9f47b] transition-colors cursor-pointer"
          >
            {t.navProgramme}
          </button>
          <button
            onClick={() => handleNavClick('loan-calculator')}
            className="hover:text-[#d9f47b] transition-colors cursor-pointer"
          >
            {t.navCalculator}
          </button>
          <button
            onClick={onOpenAdmin}
            className={`hover:text-[#d9f47b] transition-colors flex items-center gap-1 cursor-pointer ${
              activeView === 'admin' ? 'text-[#d9f47b] font-bold border-b-2 border-[#d9f47b] pb-0.5' : ''
            }`}
          >
            <span>{t.adminConsole}</span>
          </button>
        </nav>

        {/* Action & Auth Zone */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 bg-[#083a24] border border-[#5eead4]/30 rounded-xl px-3 py-1.5 text-xs shadow-inner">
                <UserIcon className="w-3.5 h-3.5 text-[#d9f47b]" />
                <span className="font-semibold text-white truncate max-w-[120px]">
                  {currentUser.name}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#116843] text-[#d9f47b] border border-[#5eead4]/30 rounded">
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={onLogout}
                title={t.signOut}
                className="p-2 text-emerald-100 hover:text-white hover:bg-[#116843] rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-50 hover:text-white bg-[#083a24] hover:bg-[#116843] border border-[#5eead4]/30 rounded-xl transition-colors shadow-xs cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-[#d9f47b]" />
              <span>{t.signIn}</span>
            </button>
          )}

          <button
            onClick={onApplyNowClick}
            className="px-4 py-2 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-xs sm:text-sm rounded-xl transition-transform active:scale-95 shadow-md shadow-black/20 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>{t.applyNow}</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-emerald-100 hover:text-white hover:bg-[#116843] rounded-xl border border-[#5eead4]/30 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0a422a] border-b border-[#5eead4]/25 px-5 py-4 space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-semibold">
            <button
              onClick={() => handleNavClick('leadership-section')}
              className="text-start py-2 px-3 rounded-lg hover:bg-[#116843] text-emerald-50 hover:text-[#d9f47b] transition-colors"
            >
              {t.navLeadership}
            </button>
            <button
              onClick={() => handleNavClick('why-programme')}
              className="text-start py-2 px-3 rounded-lg hover:bg-[#116843] text-emerald-50 hover:text-[#d9f47b] transition-colors"
            >
              {t.navProgramme}
            </button>
            <button
              onClick={() => handleNavClick('loan-calculator')}
              className="text-start py-2 px-3 rounded-lg hover:bg-[#116843] text-emerald-50 hover:text-[#d9f47b] transition-colors"
            >
              {t.navCalculator}
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="text-start py-2 px-3 rounded-lg hover:bg-[#116843] text-[#d9f47b] flex items-center gap-2"
            >
              <CheckSquare className="w-4 h-4 text-[#d9f47b]" />
              <span>{t.adminConsole}</span>
            </button>
          </div>
          <div className="pt-2 border-t border-[#5eead4]/20 flex items-center justify-between text-xs text-emerald-100">
            <a href="tel:0512310477" className="flex items-center gap-1.5 hover:text-white">
              <Phone className="w-3.5 h-3.5 text-[#d9f47b]" />
              <span>051-2310477</span>
            </a>
            <a
              href="https://wa.me/923098252089"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-[#a7f3d0] font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#5eead4]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
