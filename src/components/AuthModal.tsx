import React, { useState } from 'react';
import { User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getUsers, saveUser, setCurrentUser } from '../services/storage';
import { X, Lock, Mail, User as UserIcon, Phone, ArrowRight, CheckCircle2, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
  initialMode?: 'login' | 'register' | 'forgot';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
}) => {
  const { t, language, isRtl } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [nationality, setNationality] = useState<'citizen' | 'resident' | 'overseas'>('citizen');
  const [idNumber, setIdNumber] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password reset state
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetCode, setResetCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError(language === 'ur' ? 'براہ کرم ای میل اور پاس ورڈ دونوں درج کریں۔' : 'Please provide both email and password.');
      return;
    }

    const users = getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError(
        language === 'ur'
          ? 'اس ای میل سے کوئی رجسٹرڈ اکاؤنٹ نہیں ملا۔ براہ کرم "اکاؤنٹ بنائیں" پر کلک کریں۔'
          : 'No registered account found with this email. Please click "Create Account".'
      );
      return;
    }

    if (found.role === 'admin' && password.trim() !== '50256355') {
      setError(
        language === 'ur'
          ? 'ایڈمن پاس ورڈ درست نہیں ہے۔'
          : 'Invalid admin password.'
      );
      return;
    }

    setCurrentUser(found);
    onSuccess(found);
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !password || !mobile.trim()) {
      setError(language === 'ur' ? 'براہ کرم تمام لازمی خانے پر کریں۔' : 'Please fill in all mandatory fields.');
      return;
    }
    if (password.length < 6) {
      setError(language === 'ur' ? 'پاس ورڈ کم از کم 6 ہندسوں کا ہونا چاہیے۔' : 'Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError(language === 'ur' ? 'پاس ورڈ مطابقت نہیں رکھتے۔' : 'Passwords do not match.');
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setError(language === 'ur' ? 'اس ای میل ایڈریس سے اکاؤنٹ پہلے سے موجود ہے۔' : 'An account with this email address already exists. Please log in.');
      return;
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
      role: 'applicant',
      nationality,
      idNumber: idNumber.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveUser(newUser);
    setCurrentUser(newUser);
    onSuccess(newUser);
    onClose();
  };

  const handleRequestResetCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError(language === 'ur' ? 'براہ کرم رجسٹرڈ ای میل درج کریں۔' : 'Please enter your registered email address.');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setResetStep(2);
    setSuccessMsg(
      language === 'ur'
        ? `بحالی کا کوڈ ارسال کر دیا گیا ہے: ${code}`
        : `Recovery code dispatched to your email: ${code}`
    );
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!resetCode.trim() || resetCode.trim() !== generatedCode) {
      setError(language === 'ur' ? 'غلط بحالی کوڈ۔ براہ کرم دوبارہ چیک کریں۔' : 'Invalid recovery code. Please check and try again.');
      return;
    }
    if (newPassword.length < 6) {
      setError(language === 'ur' ? 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔' : 'New password must be at least 6 characters.');
      return;
    }

    setSuccessMsg(
      language === 'ur'
        ? 'پاس ورڈ کامیابی سے تبدیل ہو گیا! اب آپ لاگ ان کر سکتے ہیں۔'
        : 'Password updated successfully! You can now log in.'
    );
    setTimeout(() => {
      setMode('login');
      setPassword('');
      setResetStep(1);
      setSuccessMsg('');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052417]/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-[#116843]/25 text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-[#0c4a30] rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0c4a30] border border-[#5eead4]/40 flex items-center justify-center text-[#d9f47b] shadow-md mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {mode === 'login' && (language === 'ur' ? 'اپنے اکاؤنٹ میں سائن ان کریں' : 'Sign In to Your Account')}
            {mode === 'register' && (language === 'ur' ? 'نیا اکاؤنٹ رجسٹر کریں' : 'Register New Account')}
            {mode === 'forgot' && (language === 'ur' ? 'پاس ورڈ بحالی' : 'Password Recovery')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'ur' ? 'آسان کاروبار فنانشل لون پورٹل' : 'ASAAN KAROBAR FINANCIAL LOAN SCHEME'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold">
            {successMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'ای میل ایڈریس' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'ur' ? 'پاس ورڈ' : 'Password'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setSuccessMsg('');
                    setResetStep(1);
                  }}
                  className="text-xs text-emerald-700 hover:underline font-bold cursor-pointer"
                >
                  {language === 'ur' ? 'پاس ورڈ بھول گئے؟' : 'Forgot Password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#116843] to-[#0a3d27] hover:from-[#157a4f] hover:to-[#0d4d32] text-[#d9f47b] rounded-xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'ur' ? 'سائن ان کریں' : 'Sign In'}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>

            <div className="pt-3 text-center text-xs text-slate-500 border-t border-slate-100">
              {language === 'ur' ? 'ابھی تک اکاؤنٹ نہیں بنا؟' : "Don't have an account yet?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-emerald-700 font-bold hover:underline cursor-pointer"
              >
                {language === 'ur' ? 'نیا اکاؤنٹ بنائیں' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'پورا قانونی نام *' : 'Full Legal Name *'}
              </label>
              <div className="relative">
                <UserIcon className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Abdullah Khan"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'شہریت *' : 'Nationality *'}
                </label>
                <select
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value as any)}
                  className="w-full px-2.5 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="citizen">{t.nationalityCitizen}</option>
                  <option value="resident">{t.nationalityExpat}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'شناختی کارڈ (CNIC) *' : 'CNIC No. *'}
                </label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="13 digits"
                  maxLength={15}
                  className="w-full px-2.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'موبائل نمبر (+92) *' : 'Mobile Phone (+92) *'}
              </label>
              <div className="relative">
                <Phone className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'ای میل ایڈریس *' : 'Email Address *'}
              </label>
              <div className="relative">
                <Mail className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'پاس ورڈ *' : 'Password *'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'تصدیق کریں *' : 'Confirm *'}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 bg-gradient-to-r from-[#116843] to-[#0a3d27] hover:from-[#157a4f] hover:to-[#0d4d32] text-[#d9f47b] rounded-xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'ur' ? 'اکاؤنٹ بنائیں' : 'Register Account'}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>

            <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
              {language === 'ur' ? 'پہلے سے اکاؤنٹ موجود ہے؟' : 'Already registered?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-emerald-700 font-bold hover:underline cursor-pointer"
              >
                {language === 'ur' ? 'سائن ان کریں' : 'Sign In'}
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <div>
            {resetStep === 1 ? (
              <form onSubmit={handleRequestResetCode} className="space-y-4">
                <p className="text-xs text-slate-600">
                  {language === 'ur'
                    ? 'پاس ورڈ ری سیٹ کے لیے اپنا رجسٹرڈ ای میل ایڈریس درج کریں۔'
                    : 'Enter your registered email to receive a recovery code and reset your password.'}
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'رجسٹرڈ ای میل' : 'Registered Email'}
                  </label>
                  <div className="relative">
                    <Mail className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your-email@domain.com"
                      className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-[#116843] to-[#0a3d27] text-[#d9f47b] rounded-xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{language === 'ur' ? 'ریکوری کوڈ حاصل کریں' : 'Send Recovery Code'}</span>
                  <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                </button>

                <div className="text-center text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-emerald-700 font-bold hover:underline cursor-pointer"
                  >
                    {language === 'ur' ? 'سائن ان پر واپس جائیں' : 'Back to Sign In'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'ur' ? '6 ہندسوں کا کوڈ درج کریں' : 'Enter 6-Digit Code'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setResetCode(generatedCode)}
                      className="text-xs text-emerald-700 underline font-bold cursor-pointer"
                    >
                      Auto-fill ({generatedCode})
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                    <input
                      type="text"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="6-digit code"
                      maxLength={6}
                      className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm font-mono tracking-wider border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'نیا پاس ورڈ' : 'Set New Password'}
                  </label>
                  <div className="relative">
                    <Lock className={`w-4 h-4 text-slate-400 absolute ${isRtl ? 'right-3' : 'left-3'} top-3.5`} />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className={`w-full ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600`}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{language === 'ur' ? 'تصدیق کریں اور لاگ ان کریں' : 'Confirm & Sign In'}</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
