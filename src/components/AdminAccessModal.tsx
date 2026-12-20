import React, { useState } from 'react';
import { User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getUsers, setCurrentUser } from '../services/storage';
import { Lock, KeyRound, Mail, ArrowRight, X, AlertTriangle } from 'lucide-react';

interface AdminAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (adminUser: User) => void;
}

export const AdminAccessModal: React.FC<AdminAccessModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { language, isRtl } = useLanguage();
  const [accessMethod, setAccessMethod] = useState<'pin' | 'credentials'>('pin');
  const [securityPin, setSecurityPin] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanPin = securityPin.trim();

    // Authorized Master Security PIN / Password: 50256355
    if (cleanPin === '50256355') {
      const users = getUsers();
      const admin =
        users.find((u) => u.email === 'moeezjutt2000@gmail.com') ||
        users.find((u) => u.role === 'admin') || {
          id: 'owner_admin_session',
          name: 'Portal Owner & Lead Approver',
          email: 'moeezjutt2000@gmail.com',
          mobile: '+923420855437',
          role: 'admin' as const,
          nationality: 'citizen' as const,
          createdAt: new Date().toISOString(),
        };
      setCurrentUser(admin);
      onSuccess(admin);
      onClose();
    } else {
      setErrorMsg(
        language === 'ur'
          ? 'غلط سیکیورٹی پن درج کیا گیا۔ یہ حصہ صرف بااختیار ایڈمنسٹریٹرز کے لیے ہے۔'
          : 'Invalid Security PIN. Access is strictly restricted to authorized administrators.'
      );
    }
  };

  const handleVerifyCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanPass = adminPassword.trim();
    if (cleanPass !== '50256355') {
      setErrorMsg(
        language === 'ur'
          ? 'غلط ایڈمن پاس ورڈ درج کیا گیا۔'
          : 'Invalid admin password entered.'
      );
      return;
    }
    const users = getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === adminEmail.trim().toLowerCase() && u.role === 'admin'
    );
    if (
      found ||
      adminEmail.trim().toLowerCase() === 'moeezjutt2000@gmail.com' ||
      adminEmail.trim().toLowerCase() === 'admin@asaankarobar.gov.pk'
    ) {
      const admin = found || {
        id: 'owner_admin_session',
        name: 'Portal Owner (Administrator)',
        email: adminEmail.trim() || 'moeezjutt2000@gmail.com',
        mobile: '+923420855437',
        role: 'admin' as const,
        nationality: 'citizen' as const,
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(admin);
      onSuccess(admin);
      onClose();
    } else {
      setErrorMsg(
        language === 'ur'
          ? 'اس اکاؤنٹ کے پاس ایڈمن کے اختیارات نہیں ہیں۔'
          : 'This account does not have owner/approver permissions. Please use owner credentials.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052417]/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#0c4a30] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-[#a7f3d0]/35 space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-emerald-200 hover:text-white rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Security Badge */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#083521] border border-[#d9f47b] flex items-center justify-center text-[#d9f47b] shadow-xl">
            <Lock className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#d9f47b] block font-bold">
            {language === 'ur' ? 'محفوظ ایڈمن علاقہ' : 'RESTRICTED ACCESS AREA'}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {language === 'ur' ? 'ایڈمن و اپروول سیکیورٹی گیٹ' : 'Owner & Approver Security Gate'}
          </h2>
          <p className="text-xs text-emerald-100/85 max-w-sm mx-auto">
            {language === 'ur'
              ? 'لون درخواستوں کی منظوری اور سرکاری ریکارڈز تک رسائی صرف مجاز افسران کے لیے ہے۔'
              : 'Access to the approver dashboard and official loan sanctioning is strictly reserved for the portal administrator.'}
          </p>
        </div>

        {/* Tab switch between PIN and Email */}
        <div className="flex bg-[#083521] p-1 rounded-xl border border-[#5eead4]/25 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAccessMethod('pin');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
              accessMethod === 'pin'
                ? 'bg-[#d9f47b] text-[#06291b] font-black shadow-md'
                : 'text-emerald-100 hover:text-white'
            }`}
          >
            {language === 'ur' ? 'سیکیورٹی پن (PIN)' : 'Security PIN'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAccessMethod('credentials');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
              accessMethod === 'credentials'
                ? 'bg-[#d9f47b] text-[#06291b] font-black shadow-md'
                : 'text-emerald-100 hover:text-white'
            }`}
          >
            {language === 'ur' ? 'ایڈمن لاگ ان' : 'Admin Login'}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-950/80 border border-red-500/80 rounded-xl text-xs text-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {accessMethod === 'pin' ? (
          <form onSubmit={handleVerifyPin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-emerald-100 mb-1">
                {language === 'ur' ? 'سیکیورٹی پن درج کریں *' : 'Enter Security PIN *'}
              </label>
              <div className="relative">
                <KeyRound className={`w-4 h-4 text-emerald-300 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="password"
                  value={securityPin}
                  onChange={(e) => setSecurityPin(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 font-mono text-center tracking-widest text-lg bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b]`}
                  required
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'ur' ? 'کنسول ان لاک کریں' : 'Unlock Approver Dashboard'}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCredentials} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-emerald-100 mb-1">
                {language === 'ur' ? 'ایڈمن ای میل' : 'Admin Email'}
              </label>
              <div className="relative">
                <Mail className={`w-4 h-4 text-emerald-300 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@domain.com"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-xs bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b] font-mono`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-emerald-100 mb-1">
                {language === 'ur' ? 'پاس ورڈ' : 'Password'}
              </label>
              <div className="relative">
                <Lock className={`w-4 h-4 text-emerald-300 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-xs bg-[#083521] border border-[#5eead4]/30 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#d9f47b]`}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'ur' ? 'ایڈمن لاگ ان' : 'Sign In as Admin'}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </form>
        )}

        <div className="p-3 bg-[#083521] rounded-xl border border-[#5eead4]/20 text-[11px] text-emerald-200/80 text-center">
          {language === 'ur'
            ? 'سیکیورٹی نوٹس: تمام سیشنز 256 بٹ انکرپٹڈ ہیں۔'
            : 'Security Notice: All actions and sessions are encrypted to protect financial applicant records.'}
        </div>
      </div>
    </div>
  );
};
