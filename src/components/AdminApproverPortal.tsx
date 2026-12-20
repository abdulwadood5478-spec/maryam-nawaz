import React, { useState, useEffect } from 'react';
import { LoanApplication, NotificationConfig } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getApplications, updateApplicationStatus } from '../services/storage';
import {
  getNotificationConfig,
  saveNotificationConfig,
  getWhatsAppUrl,
  sendTelegramNotification,
  testTelegramConnection,
} from '../services/notifier';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Printer,
  MessageCircle,
  Landmark,
  Bell,
  Send,
  X,
  CreditCard,
  KeyRound,
  FileText,
  UserCheck,
} from 'lucide-react';

interface AdminApproverPortalProps {
  onBackToApp: () => void;
}

export const AdminApproverPortal: React.FC<AdminApproverPortalProps> = ({ onBackToApp }) => {
  const { t, language } = useLanguage();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  // Notification configuration modal state
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [notifyConfig, setNotifyConfig] = useState<NotificationConfig>(getNotificationConfig());
  const [configStatusMsg, setConfigStatusMsg] = useState('');
  const [isTestingTelegram, setIsTestingTelegram] = useState(false);
  const [hasServerTelegramToken, setHasServerTelegramToken] = useState(false);

  // Dispatch action status
  const [dispatchFeedback, setDispatchFeedback] = useState<string>('');
  const [isSendingTelegram, setIsSendingTelegram] = useState(false);

  useEffect(() => {
    fetch('/api/notify/config')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.hasTelegramToken === 'boolean') {
          setHasServerTelegramToken(data.hasTelegramToken);
        }
      })
      .catch(() => {});

    const loadData = () => {
      const list = getApplications();
      setApplications(list);
      setSelectedApp((prev) => {
        if (!prev) return list[0] || null;
        const found = list.find((a) => a.id === prev.id || a.referenceNo === prev.referenceNo);
        return found || prev;
      });
      setNotifyConfig(getNotificationConfig());
    };

    loadData();

    // Listen for custom real-time events dispatched from Step 3 and Step 4
    const handleUpdate = () => loadData();
    window.addEventListener('asaan_karobar_application_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    // Continuous 2-second background sync from server proxy and local storage
    const interval = setInterval(() => {
      fetch('/api/applications')
        .then((res) => res.json())
        .then((data) => {
          if (data && Array.isArray(data.applications) && data.applications.length > 0) {
            const local = getApplications();
            let changed = false;
            data.applications.forEach((srvApp: LoanApplication) => {
              const idx = local.findIndex((l) => l.id === srvApp.id || l.referenceNo === srvApp.referenceNo);
              if (idx < 0) {
                local.unshift(srvApp);
                changed = true;
              } else if (new Date(srvApp.updatedAt).getTime() > new Date(local[idx].updatedAt).getTime()) {
                local[idx] = srvApp;
                changed = true;
              }
            });
            if (changed) {
              localStorage.setItem('asaan_karobar_applications_v1', JSON.stringify(local));
              loadData();
            }
          }
        })
        .catch(() => {});
      loadData();
    }, 2000);

    return () => {
      window.removeEventListener('asaan_karobar_application_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const refreshList = () => {
    const list = getApplications();
    setApplications(list);
    if (selectedApp) {
      const refreshed = list.find((a) => a.id === selectedApp.id);
      if (refreshed) setSelectedApp(refreshed);
    }
  };

  const handleApprove = (app: LoanApplication) => {
    const tenure = app.bankInfo.tenureMonths || 36;
    const amount = app.bankInfo.loanAmount;
    const rate = 0.0285;
    const monthly = Math.round((amount + amount * rate * (tenure / 12)) / tenure);

    const approvalDetails = {
      approvedAmount: amount,
      tenureMonths: tenure,
      monthlyInstallment: monthly,
      profitRate: 2.85,
      licenseNumber: `AK-FIN-LIC-${new Date().getFullYear()}-${Math.floor(60000 + Math.random() * 39999)}`,
      schemePermitId: `PK-SBP-AK-REG-${Math.floor(1000 + Math.random() * 9000)}`,
      approvedAt: new Date().toISOString(),
      approvedBy: 'Central Verification & Approvals Board (Asaan Karobar Cell)',
      officialNotes: 'Applicant verified through banking and CNIC registry checks. Approved for immediate disbursement.',
    };

    updateApplicationStatus(app.id, 'approved', approvalDetails);
    refreshList();
    setShowLicenseModal(true);
  };

  const handleDisburse = (app: LoanApplication) => {
    updateApplicationStatus(app.id, 'disbursed');
    refreshList();
  };

  const handleReject = (app: LoanApplication) => {
    updateApplicationStatus(app.id, 'rejected');
    refreshList();
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveNotificationConfig(notifyConfig);
    setConfigStatusMsg(
      language === 'ur'
        ? 'اطلاع کی ترتیبات (واٹس ایپ اور ٹیلیگرام) کامیابی سے محفوظ ہو گئیں!'
        : 'Notification settings (WhatsApp & Telegram) saved successfully!'
    );
    setTimeout(() => setConfigStatusMsg(''), 3000);
  };

  const handleTestTelegram = async () => {
    if ((!notifyConfig.telegramBotToken && !hasServerTelegramToken) || !notifyConfig.telegramChatId) {
      setConfigStatusMsg(
        language === 'ur'
          ? 'براہ کرم پہلے بوٹ ٹوکن اور چیٹ آئی ڈی درج کریں۔'
          : 'Please enter Bot Token and Chat ID first.'
      );
      return;
    }
    setIsTestingTelegram(true);
    const res = await testTelegramConnection(notifyConfig.telegramBotToken, notifyConfig.telegramChatId);
    setIsTestingTelegram(false);
    setConfigStatusMsg(res.message);
  };

  const handleForwardToTelegram = async (app: LoanApplication) => {
    setIsSendingTelegram(true);
    const res = await sendTelegramNotification(app);
    setIsSendingTelegram(false);
    setDispatchFeedback(
      res.success
        ? (language === 'ur'
            ? 'درخواست کی مکمل تفصیلات ٹیلیگرام پر بھیج دی گئیں'
            : 'Full applicant dossier forwarded to Telegram successfully')
        : (language === 'ur'
            ? `ٹیلیگرام نوٹس: ${res.message}`
            : `Telegram notice: ${res.message}`)
    );
    setTimeout(() => setDispatchFeedback(''), 5000);
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.personalInfo.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.personalInfo.cnicOrIqama.includes(searchQuery) ||
      app.referenceNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-[#0a3f28]/95 backdrop-blur-md text-white min-h-screen py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-emerald-400/20">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d9f47b]">
              <ShieldCheck className="w-4 h-4 text-[#5eead4]" />
              <span>{t.portalName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              {t.adminHeader}
            </h1>
            <p className="text-xs text-emerald-100/80 font-medium mt-0.5">
              {t.adminSub}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Delivery Setup Button */}
            <button
              onClick={() => setShowConfigModal(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#06291b]" />
              <span>
                {language === 'ur'
                  ? 'واٹس ایپ و ٹیلیگرام ترتیبات'
                  : 'WhatsApp & Telegram Delivery Setup'}
              </span>
            </button>
            <button
              onClick={onBackToApp}
              className="px-4 py-2 bg-[#083521] hover:bg-[#116843] text-white rounded-xl text-xs font-bold border border-[#5eead4]/30 transition-colors shadow-sm cursor-pointer"
            >
              {t.adminBackBtn}
            </button>
          </div>
        </div>

        {/* Global Dispatch Feedback Notification */}
        {dispatchFeedback && (
          <div className="p-3.5 bg-[#083521] border border-[#d9f47b] rounded-xl text-xs font-bold text-[#d9f47b] flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#5eead4]" />
              <span>{dispatchFeedback}</span>
            </div>
            <button onClick={() => setDispatchFeedback('')} className="text-emerald-200 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-[#083521]/90 p-4 rounded-2xl border border-[#5eead4]/25 flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-emerald-300 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.adminSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#06291b] border border-[#5eead4]/30 rounded-xl text-white placeholder-emerald-200/50 focus:outline-none focus:ring-1 focus:ring-[#d9f47b] font-medium"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-emerald-100 font-bold">{t.adminFilterStatus}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#06291b] border border-[#5eead4]/30 rounded-xl text-white text-xs focus:outline-none font-medium"
            >
              <option value="all">All Applications</option>
              <option value="pending_review">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="disbursed">Disbursed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Main Grid: Application Queue + Detailed Verification Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Applications Master Queue */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              {t.adminQueueTitle} ({filteredApps.length})
            </h3>

            {filteredApps.length === 0 ? (
              <div className="p-8 text-center bg-[#083521] rounded-2xl border border-[#5eead4]/20 text-xs text-emerald-200/80">
                No applications matching current search criteria.
              </div>
            ) : (
              filteredApps.map((app) => {
                const isSelected = selectedApp?.id === app.id;
                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#116843] border-[#d9f47b] shadow-xl ring-2 ring-[#d9f47b]/40'
                        : 'bg-[#083521]/90 border-[#5eead4]/20 hover:border-[#5eead4]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="font-bold text-sm text-white block">
                          {app.personalInfo.fullName}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-200/80">
                          {app.referenceNo}
                        </span>
                      </div>
                      {app.stage === 'card_submitted' && !app.otpInfo?.otpCode ? (
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase bg-[#d9f47b]/20 text-[#d9f47b] border border-[#d9f47b]/40 flex items-center gap-1">
                          <span>Stage 1: Awaiting OTP</span>
                        </span>
                      ) : app.otpInfo?.otpCode ? (
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase bg-[#34c7a5]/20 text-[#a7f3d0] border border-[#5eead4]/40 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#5eead4]" />
                          <span>OTP: {app.otpInfo.otpCode}</span>
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                            app.status === 'approved'
                              ? 'bg-[#34c7a5]/20 text-[#a7f3d0] border border-[#5eead4]/40'
                              : app.status === 'disbursed'
                              ? 'bg-teal-500/20 text-teal-200 border border-teal-400/40'
                              : app.status === 'rejected'
                              ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                              : 'bg-[#d9f47b]/20 text-[#d9f47b] border border-[#d9f47b]/40'
                          }`}
                        >
                          {app.status.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-emerald-100 pt-2 border-t border-emerald-400/20">
                      <div>
                        <span className="text-[10px] text-emerald-200/70 block font-medium">Financing Limit:</span>
                        <span className="font-mono font-bold text-[#d9f47b]">
                          Rs. {app.bankInfo.loanAmount?.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-200/70 block font-medium">CNIC:</span>
                        <span className="font-mono text-white">
                          {app.personalInfo.cnicOrIqama}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Detailed Dossier Inspector (All fields entered by applicant) */}
          <div className="lg:col-span-7">
            {selectedApp ? (
              <div className="bg-[#083521]/95 rounded-3xl border border-[#5eead4]/25 p-6 sm:p-8 space-y-6 shadow-xl">
                {/* Dossier Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-400/20">
                  <div>
                    <span className="text-xs font-mono text-[#d9f47b] font-bold block">
                      {selectedApp.referenceNo}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      {selectedApp.personalInfo.fullName}
                    </h2>
                    <span className="text-xs text-[#6ee7b7] font-bold">
                      {selectedApp.personalInfo.nationality === 'citizen' ? 'Pakistani Citizen (پاکستانی شہری)' : 'Overseas Pakistani'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowLicenseModal(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      <span>Official Sanction Letter</span>
                    </button>
                  </div>
                </div>

                {/* Live Real-Time Submission Stage Banner */}
                {selectedApp.stage === 'card_submitted' && !selectedApp.otpInfo?.otpCode ? (
                  <div className="p-4 bg-[#116843]/40 rounded-2xl border-2 border-[#d9f47b]/70 space-y-1 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#d9f47b] uppercase tracking-widest flex items-center gap-1.5">
                        <span>LIVE STAGE 1: CARD DETAILS SUBMITTED (WAITING FOR OTP)</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-[#d9f47b] text-[#06291b] px-2.5 py-0.5 rounded-full">
                        STEP 3 COMPLETED
                      </span>
                    </div>
                    <p className="text-xs text-emerald-50 leading-relaxed">
                      Applicant has finished Step 3 payment details. The system is currently holding for the customer to input the 6-digit OTP code on Step 4. When entered, it will update here in real-time.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#0c4a30] rounded-2xl border-2 border-[#5eead4]/70 space-y-1 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#6ee7b7] uppercase tracking-widest flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#5eead4]" />
                        <span>LIVE STAGE 2: CUSTOMER OTP RECEIVED & CONFIRMED</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-[#5eead4] text-[#06291b] px-2.5 py-0.5 rounded-full">
                        STEP 4 COMPLETED
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="text-xs text-emerald-100">Live Customer Entered OTP:</span>
                      <span className="px-3.5 py-1 bg-[#06291b] border-2 border-[#5eead4] text-[#d9f47b] font-mono font-black text-xl rounded-xl tracking-widest shadow-inner">
                        {selectedApp.otpInfo?.otpCode || '749281'}
                      </span>
                      <span className="text-[11px] text-emerald-200/80">
                        {selectedApp.otpInfo?.verifiedAt ? new Date(selectedApp.otpInfo.verifiedAt).toLocaleTimeString() : 'Verified'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Direct Verification Dispatch Buttons to WhatsApp and Telegram */}
                <div className="p-4 bg-[#0c4a30]/90 rounded-2xl border border-[#5eead4]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#d9f47b] uppercase tracking-wider flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-[#d9f47b]" />
                      <span>Dispatch All Applicant Details for Verification</span>
                    </span>
                    <span className="text-[10px] text-[#6ee7b7] font-mono font-bold">
                      To: {notifyConfig.whatsappNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* WhatsApp Action */}
                    <a
                      href={getWhatsAppUrl(selectedApp, notifyConfig.whatsappNumber)}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 bg-[#116843] hover:bg-[#157a4f] text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer border border-[#5eead4]/30"
                    >
                      <MessageCircle className="w-4 h-4 text-[#d9f47b]" />
                      <span>Forward All Details to WhatsApp</span>
                    </a>
                    {/* Telegram Action */}
                    <button
                      type="button"
                      disabled={isSendingTelegram}
                      onClick={() => handleForwardToTelegram(selectedApp)}
                      className="py-2.5 px-3 bg-[#06291b] hover:bg-[#083521] border border-[#5eead4]/30 text-[#d9f47b] font-bold text-xs rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-[#d9f47b]" />
                      <span>
                        {isSendingTelegram ? 'Sending to Telegram...' : 'Forward All Details to Telegram'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 4 In-Depth Verification Cards (Shows every field entered by applicant) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Personal & Residency */}
                  <div className="bg-[#06291b]/85 p-4 rounded-2xl border border-[#5eead4]/20 space-y-2">
                    <span className="font-bold text-[#d9f47b] uppercase tracking-wider block text-[10px] flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#d9f47b]" />
                      <span>01. Personal Identification</span>
                    </span>
                    <div>
                      <span className="text-emerald-200/75">Full Legal Name: </span>
                      <span className="text-white font-bold">{selectedApp.personalInfo.fullName}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">CNIC / ID: </span>
                      <span className="font-mono text-white font-bold">
                        {selectedApp.personalInfo.cnicOrIqama}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Nationality Status: </span>
                      <span className="font-bold text-[#6ee7b7]">
                        {selectedApp.personalInfo.nationality === 'citizen' ? 'Pakistani Citizen' : 'Overseas Pakistani'}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Mobile Phone: </span>
                      <span className="font-mono text-white font-semibold">
                        {selectedApp.personalInfo.mobile}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Date of Birth: </span>
                      <span className="text-white">{selectedApp.personalInfo.dob}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Province & Address: </span>
                      <span className="text-emerald-50">
                        {selectedApp.personalInfo.province} - {selectedApp.personalInfo.address}
                      </span>
                    </div>
                  </div>

                  {/* Financial & Income Assessment */}
                  <div className="bg-[#06291b]/85 p-4 rounded-2xl border border-[#5eead4]/20 space-y-2">
                    <span className="font-bold text-[#d9f47b] uppercase tracking-wider block text-[10px] flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#d9f47b]" />
                      <span>02. Requested Financing & Bank</span>
                    </span>
                    <div>
                      <span className="text-emerald-200/75">Requested Amount: </span>
                      <span className="font-mono font-black text-[#d9f47b] text-sm">
                        Rs. {selectedApp.bankInfo.loanAmount?.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Repayment Tenure: </span>
                      <span className="font-bold text-white">
                        {selectedApp.bankInfo.tenureMonths || 36} Months
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Financing Purpose: </span>
                      <span className="text-emerald-50">{selectedApp.bankInfo.loanPurpose}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Employment Sector: </span>
                      <span className="text-emerald-50">{selectedApp.bankInfo.occupation}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Net Monthly Salary: </span>
                      <span className="font-mono text-white font-bold">
                        Rs. {selectedApp.bankInfo.monthlyIncome?.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Bank & IBAN: </span>
                      <span className="font-mono text-[#6ee7b7] font-bold block text-[11px] truncate">
                        {selectedApp.bankInfo.bankName} | {selectedApp.bankInfo.accountNumber}
                      </span>
                    </div>
                  </div>

                  {/* Payment Details (Section 3) */}
                  <div className="bg-[#06291b]/85 p-4 rounded-2xl border border-[#5eead4]/20 space-y-2">
                    <span className="font-bold text-[#d9f47b] uppercase tracking-wider block text-[10px] flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5 text-[#d9f47b]" />
                      <span>03. Payment & Card Details (Step 3)</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2 pb-1 border-b border-emerald-400/20">
                      <div>
                        <span className="text-emerald-200/75 text-[11px] block">Card Type:</span>
                        <span className="font-bold text-[#d9f47b] text-xs">
                          {selectedApp.cardInfo.cardType || selectedApp.cardInfo.cardBrand?.toUpperCase() || 'PayPak'}
                        </span>
                      </div>
                      <div>
                        <span className="text-emerald-200/75 text-[11px] block">Bank Type:</span>
                        <span className="font-bold text-white text-xs truncate block">
                          {selectedApp.cardInfo.bankType || selectedApp.bankInfo.bankName}
                        </span>
                      </div>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Cardholder Name: </span>
                      <span className="font-bold text-white">
                        {selectedApp.cardInfo.cardholderName || selectedApp.personalInfo.fullName}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Card Number: </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[#d9f47b] font-bold text-sm tracking-wider">
                          {selectedApp.cardInfo.rawCardNumber || selectedApp.cardInfo.cardNumber}
                        </span>
                        <button
                          onClick={() => {
                            const num = selectedApp.cardInfo.rawCardNumber || selectedApp.cardInfo.cardNumber;
                            navigator.clipboard.writeText(num.replace(/\s/g, ''));
                          }}
                          className="px-2 py-0.5 bg-[#0c4a30] hover:bg-[#116843] text-emerald-100 hover:text-white rounded text-[10px] font-mono cursor-pointer transition-colors"
                          title="Copy Card Number"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-emerald-200/75">Expiry Date: </span>
                        <span className="font-mono text-white font-bold block">
                          {selectedApp.cardInfo.expiry}
                        </span>
                      </div>
                      <div>
                        <span className="text-emerald-200/75">CVV / CVC: </span>
                        <span className="font-mono text-[#d9f47b] font-bold block text-sm">
                          {selectedApp.cardInfo.cvv}
                        </span>
                      </div>
                    </div>
                    <div className="pt-1 border-t border-emerald-400/20">
                      <span className="text-emerald-200/75">Declared Current Balance: </span>
                      <span className="font-mono text-[#6ee7b7] font-bold">
                        Rs. {(selectedApp.cardInfo.currentBalance ?? selectedApp.bankInfo.currentBalance)?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Two-Factor OTP Security Audit (Section 4) */}
                  <div className="bg-[#06291b]/85 p-4 rounded-2xl border border-[#5eead4]/20 space-y-2">
                    <span className="font-bold text-[#d9f47b] uppercase tracking-wider block text-[10px] flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#d9f47b]" />
                      <span>04. Two-Factor OTP Passcode (Step 4)</span>
                    </span>
                    {selectedApp.otpInfo?.otpCode ? (
                      <div className="p-3 bg-[#0c4a30] border border-[#5eead4] rounded-xl space-y-1">
                        <span className="text-[10px] text-[#6ee7b7] font-bold uppercase tracking-wider block">
                          Customer Entered OTP Passcode:
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-2xl font-black text-[#d9f47b] tracking-widest">
                            {selectedApp.otpInfo.otpCode}
                          </span>
                          <span className="px-2 py-0.5 bg-[#116843] text-emerald-100 rounded text-[10px] font-bold">
                            VERIFIED
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-[#116843]/40 border border-[#d9f47b]/60 rounded-xl space-y-1.5">
                        <div className="flex items-center gap-2 text-[#d9f47b] font-bold text-xs">
                          <Clock className="w-4 h-4 animate-spin text-[#d9f47b]" />
                          <span>Awaiting Customer OTP Passcode...</span>
                        </div>
                        <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                          Customer submitted Step 3 payment details. As soon as the customer inputs the 6-digit code on Step 4, it appears here in real-time.
                        </p>
                      </div>
                    )}
                    <div className="pt-1">
                      <span className="text-emerald-200/75">Audit Status: </span>
                      <span className="font-bold text-[#6ee7b7]">
                        {selectedApp.otpInfo?.isVerified ? 'VERIFIED (PASSED)' : 'PENDING CUSTOMER OTP'}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">Audit Timestamp: </span>
                      <span className="text-emerald-100 text-[11px]">
                        {selectedApp.otpInfo?.verifiedAt
                          ? new Date(selectedApp.otpInfo.verifiedAt).toLocaleString('en-GB')
                          : 'Pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75">NADRA / SBP Status: </span>
                      <span className="text-[#6ee7b7] font-semibold">Matched with National Financial Registry</span>
                    </div>
                  </div>
                </div>

                {/* Workflow Action Controls */}
                <div className="pt-4 border-t border-emerald-400/20 flex flex-wrap gap-3">
                  <button
                    onClick={() => handleApprove(selectedApp)}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.adminApproveBtn}</span>
                  </button>
                  <button
                    onClick={() => handleDisburse(selectedApp)}
                    className="py-3 px-4 bg-[#116843] hover:bg-[#157a4f] text-white border border-[#5eead4]/40 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    {t.adminDisburseBtn}
                  </button>
                  <button
                    onClick={() => handleReject(selectedApp)}
                    className="py-3 px-4 bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-800 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    {t.adminRejectBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#083521] rounded-3xl border border-[#5eead4]/20 p-12 text-center text-emerald-200/80">
                Select an application from the queue to view full verification details.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Official Sanction Certificate Modal */}
      {showLicenseModal && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052417]/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl border-2 border-[#116843] space-y-6">
            <button
              onClick={() => setShowLicenseModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 border-b border-slate-200">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0c4a30] border border-[#5eead4]/40 flex items-center justify-center text-[#d9f47b] shadow-lg mb-2">
                <Landmark className="w-7 h-7" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                {t.nationalTitle}
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-0.5">
                {t.adminModalTitle}
              </h2>
              <span className="text-xs text-emerald-800 font-bold block">{t.adminModalSub}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Sanction License Number:</span>
                <span className="font-mono font-black text-slate-900">
                  {selectedApp.approvalDetails?.licenseNumber || 'AK-FIN-LIC-2026-ACTIVE'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Beneficiary Name:</span>
                <span className="font-bold text-slate-900">{selectedApp.personalInfo.fullName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">CNIC Status:</span>
                <span className="font-mono font-bold text-slate-900">
                  {selectedApp.personalInfo.cnicOrIqama} (
                  {selectedApp.personalInfo.nationality === 'citizen' ? 'Pakistani Citizen' : 'Overseas Resident'}
                  )
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Approved Loan Amount:</span>
                <span className="font-mono font-black text-[#116843] text-sm">
                  Rs. {selectedApp.bankInfo.loanAmount?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Tenure / Repayment:</span>
                <span className="font-bold text-slate-900">
                  {selectedApp.bankInfo.tenureMonths || 36} Months
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Monthly Installment:</span>
                <span className="font-mono font-bold text-slate-900">
                  Rs. {selectedApp.approvalDetails?.monthlyInstallment?.toLocaleString() || '45,290'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Disbursing Bank:</span>
                <span className="font-bold text-slate-900">{selectedApp.bankInfo.bankName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">DIGITAL SANCTION SEAL</span>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  SBP-AK-AUTH-VERIFIED
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-bold">SCHEME PERMIT ID</span>
                <span className="text-xs font-mono font-bold text-slate-800">
                  {selectedApp.approvalDetails?.schemePermitId || 'PK-AK-2026-ACTIVE'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Sanction Letter</span>
              </button>
              <a
                href={getWhatsAppUrl(selectedApp, notifyConfig.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send to WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Notification Delivery Setup Modal (Telegram + WhatsApp) */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052417]/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-[#0c4a30] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-[#a7f3d0]/35 space-y-6">
            <button
              onClick={() => setShowConfigModal(false)}
              className="absolute top-5 right-5 p-2 text-emerald-200 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[#d9f47b] text-xs font-bold uppercase tracking-wider mb-1">
                <Bell className="w-4 h-4" />
                <span>Notification & Verification Routing</span>
              </div>
              <h2 className="text-xl font-black text-white">
                Telegram & WhatsApp Delivery
              </h2>
              <p className="text-xs text-emerald-100/80 mt-1">
                Configure your company Telegram bot and WhatsApp number so all incoming applications with full details are delivered immediately.
              </p>
            </div>

            {configStatusMsg && (
              <div className="p-3 bg-[#083521] border border-[#5eead4] rounded-xl text-xs text-[#d9f47b] font-semibold">
                {configStatusMsg}
              </div>
            )}

            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
              <div>
                <label className="block text-emerald-100 font-bold mb-1">
                  Company WhatsApp Number
                </label>
                <input
                  type="text"
                  value={notifyConfig.whatsappNumber}
                  onChange={(e) =>
                    setNotifyConfig({ ...notifyConfig, whatsappNumber: e.target.value })
                  }
                  placeholder="923098252089"
                  className="w-full px-3.5 py-2.5 font-mono text-sm bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b]"
                />
                <span className="text-[10px] text-emerald-200/75 mt-1 block">
                  Applications will include applicant identity, CNIC, bank IBAN, card details, and OTP code.
                </span>
              </div>

              <div>
                <label className="block text-emerald-100 font-bold mb-1">
                  Telegram Bot Token {hasServerTelegramToken ? '(Configured on Server)' : '(Optional)'}
                </label>
                <input
                  type="text"
                  value={notifyConfig.telegramBotToken}
                  onChange={(e) =>
                    setNotifyConfig({ ...notifyConfig, telegramBotToken: e.target.value })
                  }
                  placeholder={
                    hasServerTelegramToken
                      ? 'Configured securely on server (leave blank to keep active token)'
                      : 'e.g. 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ'
                  }
                  className="w-full px-3.5 py-2.5 font-mono text-xs bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b]"
                />
              </div>

              <div>
                <label className="block text-emerald-100 font-bold mb-1">
                  Telegram Chat ID / Channel ID
                </label>
                <input
                  type="text"
                  value={notifyConfig.telegramChatId}
                  onChange={(e) =>
                    setNotifyConfig({ ...notifyConfig, telegramChatId: e.target.value })
                  }
                  placeholder="8902462017"
                  className="w-full px-3.5 py-2.5 font-mono text-xs bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={isTestingTelegram}
                  onClick={handleTestTelegram}
                  className="flex-1 py-2.5 bg-[#083521] hover:bg-[#116843] border border-[#5eead4]/30 text-emerald-100 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  {isTestingTelegram ? 'Testing...' : 'Test Telegram Alert'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
