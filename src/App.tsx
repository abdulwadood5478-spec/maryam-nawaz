import { useState, useEffect } from 'react';
import { User, LoanApplication } from './types';
import { getCurrentUser, setCurrentUser } from './services/storage';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WhyProgramme } from './components/WhyProgramme';
import { LeadershipSection } from './components/LeadershipSection';
import { LoanCalculator } from './components/LoanCalculator';
import { LoanApplicationWizard } from './components/LoanApplicationWizard';
import { AdminApproverPortal } from './components/AdminApproverPortal';
import { AdminAccessModal } from './components/AdminAccessModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { ThemeBackdrop } from './components/ThemeBackdrop';

function MainApp() {
  const { t } = useLanguage();
  const [currentUser, setCurUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<'landing' | 'admin'>('landing');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState<boolean>(false);
  const [isAdminAccessModalOpen, setIsAdminAccessModalOpen] = useState<boolean>(false);
  const [calculatorPrefill, setCalculatorPrefill] = useState<{ amount: number; tenure: number }>({
    amount: 0,
    tenure: 36,
  });

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setCurUser(user);
    }
  }, []);

  const handleOpenAuth = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: User) => {
    setCurUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurUser(null);
    if (activeView === 'admin') {
      setActiveView('landing');
    }
  };

  /**
   * Secure Owner Gate:
   * Only allows access to the Approver Dashboard if authenticated as an Admin/Owner.
   * If not logged in as Admin, prompts for Admin Security PIN or Admin Credentials.
   */
  const handleOpenAdmin = () => {
    if (currentUser && currentUser.role === 'admin') {
      setActiveView('admin');
    } else {
      setIsAdminAccessModalOpen(true);
    }
  };

  const handleAdminVerifySuccess = (adminUser: User) => {
    setCurUser(adminUser);
    setIsAdminAccessModalOpen(false);
    setActiveView('admin');
  };

  // Smooth scroll helper that switches to landing first if currently on admin view
  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'loan-calculator') {
      setIsCalculatorModalOpen(true);
      return;
    }

    const performScroll = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        const yOffset = -24;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    };

    if (activeView !== 'landing') {
      setActiveView('landing');
      setTimeout(performScroll, 120);
    } else {
      performScroll();
    }
  };

  const handleApplyNow = () => {
    scrollToSection('application-section');
  };

  const handleApplyWithAmount = (amount: number, tenure: number) => {
    setCalculatorPrefill({ amount, tenure });
    setIsCalculatorModalOpen(false);
    scrollToSection('application-section');
  };

  const handleApplicationCompleted = (_app: LoanApplication) => {
    // Application record stored in storage
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-[#07291b] flex flex-col font-sans selection:bg-[#116843] selection:text-[#d9f47b]">
      <ThemeBackdrop />
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onApplyNowClick={handleApplyNow}
        onOpenAdmin={handleOpenAdmin}
        onScrollToSection={scrollToSection}
        activeView={activeView}
        setActiveView={(view) => {
          if (view === 'calculator') {
            setIsCalculatorModalOpen(true);
          } else if (view === 'apply') {
            handleApplyNow();
          } else if (view === 'admin') {
            handleOpenAdmin();
          } else {
            setActiveView(view);
          }
        }}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeView === 'admin' ? (
          <AdminApproverPortal onBackToApp={() => setActiveView('landing')} />
        ) : (
          <div>
            {/* Hero Section */}
            <Hero
              onApplyClick={handleApplyNow}
              onLearnMoreClick={() => scrollToSection('why-programme')}
              onOpenCalculator={() => setIsCalculatorModalOpen(true)}
            />

            {/* National Leadership - Prime Minister Shehbaz Sharif & Chief Minister Maryam Nawaz */}
            <div id="leadership-section">
              <LeadershipSection />
            </div>

            {/* Why This Programme Section */}
            <div id="why-programme">
              <WhyProgramme />
            </div>

            {/* Sequential 5-Step Application Wizard Section */}
            <div id="application-section" className="py-16 px-4 bg-[#d9f47b]/15 backdrop-blur-[2px]">
              <div className="max-w-xl mx-auto px-4 text-center mb-8">
                <span className="inline-block px-3.5 py-1 rounded-lg bg-[#0d4d32] text-xs font-black uppercase tracking-widest text-[#d9f47b] shadow-sm">
                  {t.portalName}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#06291b] mt-3">
                  {t.wizardTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#0c452d] font-medium mt-1">
                  {t.wizardSub}
                </p>
              </div>

              <LoanApplicationWizard
                currentUser={currentUser}
                initialAmount={calculatorPrefill.amount}
                initialTenure={calculatorPrefill.tenure}
                onApplicationCompleted={handleApplicationCompleted}
                onOpenAdminPortal={handleOpenAdmin}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onApplyClick={handleApplyNow}
        onOpenCalculator={() => setIsCalculatorModalOpen(true)}
        onOpenAdmin={handleOpenAdmin}
        onScrollToSection={scrollToSection}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        initialMode={authInitialMode}
      />

      {/* Owner Approver Security Verification Gate */}
      <AdminAccessModal
        isOpen={isAdminAccessModalOpen}
        onClose={() => setIsAdminAccessModalOpen(false)}
        onSuccess={handleAdminVerifySuccess}
      />

      {/* On-Demand Installment Calculator Modal */}
      <LoanCalculator
        isOpen={isCalculatorModalOpen}
        onClose={() => setIsCalculatorModalOpen(false)}
        onApplyWithAmount={handleApplyWithAmount}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}
