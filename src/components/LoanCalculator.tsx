import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Calculator, ArrowRight, ShieldCheck, X, Sparkles } from 'lucide-react';

interface LoanCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyWithAmount: (amount: number, tenure: number) => void;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  isOpen,
  onClose,
  onApplyWithAmount,
}) => {
  const { t, isRtl, language } = useLanguage();
  const [amount, setAmount] = useState<number>(500000);
  const [tenure, setTenure] = useState<number>(36);

  if (!isOpen) return null;

  // Annual Sharia-compliant subsidized profit margin: 2.85%
  const annualRate = 0.0285;
  const totalProfit = amount * annualRate * (tenure / 12);
  const totalRepayment = amount + totalProfit;
  const monthlyPayment = Math.round(totalRepayment / tenure);

  const presets = [50000, 150000, 300000, 500000, 1500000, 3000000, 5000000, 10000000];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052417]/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-gradient-to-br from-[#116843] via-[#0c4d32] to-[#083521] border-2 border-[#a7f3d0]/30 rounded-3xl p-6 sm:p-10 shadow-2xl text-white my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 sm:top-6 sm:right-6 p-2 text-emerald-100 hover:text-white hover:bg-[#083521]/80 rounded-xl transition-colors cursor-pointer border border-[#5eead4]/30"
          aria-label="Close calculator"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-8 pr-8 pl-8">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#083521] border border-[#5eead4]/35 rounded-full text-xs text-[#d9f47b] font-extrabold mb-2 shadow-xs">
            <Calculator className="w-3.5 h-3.5 text-[#d9f47b]" />
            <span>{t.calcBadge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {t.calcHeading}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl mx-auto mt-1 leading-relaxed">
            {t.calcSub}
          </p>
        </div>

        {/* Quick Amount Presets */}
        <div className="mb-6 p-3.5 bg-[#083521]/85 rounded-2xl border border-[#5eead4]/25">
          <span className="text-[11px] font-bold text-[#d9f47b] uppercase tracking-wider block mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{language === 'ur' ? 'فوری فنانسنگ کی حدیں (50,000 سے شروع):' : 'Quick Financing Presets (Starts from Rs. 50,000):'}</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {presets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  amount === val
                    ? 'bg-[#d9f47b] text-[#06291b] shadow-md'
                    : 'bg-[#0f5738] hover:bg-[#15754d] text-emerald-50 border border-[#5eead4]/25'
                }`}
              >
                Rs. {val.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders & Calculation Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Sliders Area */}
          <div className="space-y-6">
            {/* Amount Slider starting from Rs. 50,000 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-emerald-50 uppercase tracking-wider">
                  {t.calcAmountLabel}
                </label>
                <span className="text-lg font-mono font-black text-[#d9f47b] tabular-nums">
                  Rs. {amount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={10000000}
                step={25000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-2.5 bg-[#083521] rounded-lg appearance-none cursor-pointer accent-[#d9f47b]"
              />
              <div className="flex justify-between text-[11px] text-emerald-200/80 mt-1 font-mono">
                <span>50,000 PKR</span>
                <span>5,000,000 PKR</span>
                <span>10,000,000 PKR</span>
              </div>
            </div>

            {/* Tenure Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-emerald-50 uppercase tracking-wider">
                  {t.calcTenureLabel}
                </label>
                <span className="text-lg font-mono font-black text-white tabular-nums">
                  {tenure} {language === 'ur' ? 'ماہ' : 'Months'}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={60}
                step={6}
                value={tenure}
                onChange={(e) => setTenure(Number(e.target.value))}
                className="w-full h-2.5 bg-[#083521] rounded-lg appearance-none cursor-pointer accent-[#d9f47b]"
              />
              <div className="flex justify-between text-[11px] text-emerald-200/80 mt-1 font-mono">
                <span>6 Mo</span>
                <span>24 Mo</span>
                <span>36 Mo</span>
                <span>60 Mo</span>
              </div>
            </div>

            <div className="p-4 bg-[#083521] border border-[#5eead4]/25 rounded-2xl text-xs text-emerald-100 space-y-1 shadow-inner">
              <div className="flex items-center gap-1.5 text-white font-bold">
                <ShieldCheck className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>{t.calcShariaNotice}</span>
              </div>
            </div>
          </div>

          {/* Calculated Result Display Card */}
          <div className="bg-[#083521] border-2 border-[#a7f3d0]/35 rounded-2xl p-7 text-center space-y-5 shadow-2xl relative">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100/90 block">
              {t.calcEstimatedMonthly}
            </span>

            <div className="py-2">
              <div className="text-3xl sm:text-4xl font-black text-[#d9f47b] font-mono tracking-tight tabular-nums">
                Rs. {monthlyPayment.toLocaleString()}
              </div>
              <div className="text-xs text-emerald-200/80 font-medium mt-1">
                {t.calcPerMonth}
              </div>
            </div>

            <div className="pt-4 border-t border-emerald-400/20 grid grid-cols-2 gap-3 text-start text-xs">
              <div>
                <span className="text-emerald-200/80 text-[11px] block">{t.calcTotalRepayment}</span>
                <span className="font-mono font-bold text-white text-sm tabular-nums">
                  Rs. {Math.round(totalRepayment).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-emerald-200/80 text-[11px] block">{t.calcAnnualRate}</span>
                <span className="font-mono font-bold text-[#6ee7b7] text-sm">2.85% Annual</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  onApplyWithAmount(amount, tenure);
                  onClose();
                }}
                className="w-full py-3.5 bg-gradient-to-r from-[#d8f474] to-[#a3e635] hover:from-[#e4f992] hover:to-[#b5ee52] text-[#06291b] font-black text-sm rounded-xl transition-transform active:scale-95 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.calcApplyButton}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="w-full py-2 text-xs font-semibold text-emerald-200/80 hover:text-white transition-colors cursor-pointer"
              >
                {language === 'ur' ? 'بند کریں' : 'Close Calculator & Return'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
