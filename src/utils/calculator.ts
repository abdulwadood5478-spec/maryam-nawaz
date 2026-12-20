import { RepaymentInstallment } from '../types';

/**
 * Calculates Estimated Monthly Installment (EMI) using standard compound formula:
 * E = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * @param principal Loan amount in currency units
 * @param annualRate Annual interest rate as percentage (e.g. 5.5 for 5.5%)
 * @param tenureMonths Loan duration in months
 */
export function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  if (annualRate <= 0) return Math.round(principal / tenureMonths);
  const monthlyRate = annualRate / (12 * 100);
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  return Math.round(emi);
}

/**
 * Calculates Debt-to-Income (DTI) percentage.
 * DTI = ((existingMonthlyDebt + newEMI) / monthlyIncome) * 100
 */
export function calculateDTI(monthlyIncome: number, existingDebt: number, newEMI: number): number {
  if (monthlyIncome <= 0) return 100;
  const totalDebtObligations = existingDebt + newEMI;
  const dti = (totalDebtObligations / monthlyIncome) * 100;
  return Math.min(100, Math.round(dti * 10) / 10);
}

export type ViabilityTier = 'optimal' | 'moderate' | 'stretched' | 'ineligible';

export interface ViabilityAssessment {
  tier: ViabilityTier;
  label: string;
  description: string;
  colorClass: string;
  badgeBg: string;
  badgeText: string;
  maxBorrowCapacity: number;
  recommendations: string[];
}

/**
 * Evaluates viability based on DTI, age, and loan duration.
 */
export function assessViability(
  monthlyIncome: number,
  existingDebt: number,
  newEMI: number,
  age: number,
  tenureYears: number
): ViabilityAssessment {
  const dti = calculateDTI(monthlyIncome, existingDebt, newEMI);
  const endAge = age + tenureYears;

  // Maximum recommended debt capacity = 45% of income minus existing debt
  const maxAvailableEmi = Math.max(0, monthlyIncome * 0.45 - existingDebt);
  // Estimate max loan amount from maxAvailableEmi at a benchmark 6.5% interest over tenureYears
  const monthlyBenchmarkRate = 6.5 / 1200;
  const totalMonths = tenureYears * 12;
  const discountFactor = (Math.pow(1 + monthlyBenchmarkRate, totalMonths) - 1) / (monthlyBenchmarkRate * Math.pow(1 + monthlyBenchmarkRate, totalMonths));
  const maxBorrowCapacity = Math.round(maxAvailableEmi * discountFactor);

  if (age < 18 || endAge > 70) {
    return {
      tier: 'ineligible',
      label: 'Age Eligibility Exception',
      description: age < 18 ? 'Applicant must be at least 18 years of age.' : 'Loan maturity extends past the maximum allowable age limit (70 years).',
      colorClass: 'text-red-700',
      badgeBg: 'bg-red-50 border-red-200',
      badgeText: 'text-red-700',
      maxBorrowCapacity: 0,
      recommendations: [
        'Adjust loan tenure to mature prior to age 70',
        'Add a qualified co-applicant or guarantor'
      ]
    };
  }

  if (dti <= 35) {
    return {
      tier: 'optimal',
      label: 'Optimal Affordability',
      description: 'Your combined debt burden is under 35% of gross income, representing a prime credit viability profile.',
      colorClass: 'text-emerald-700',
      badgeBg: 'bg-emerald-50 border-emerald-200',
      badgeText: 'text-emerald-700',
      maxBorrowCapacity,
      recommendations: [
        'Eligible for preferential subsidized interest brackets',
        'Standard document fast-track review enabled'
      ]
    };
  } else if (dti <= 48) {
    return {
      tier: 'moderate',
      label: 'Moderate Viability',
      description: 'Your debt-to-income ratio is between 36% and 48%. This is manageable, though subject to underwriting review.',
      colorClass: 'text-amber-700',
      badgeBg: 'bg-amber-50 border-amber-200',
      badgeText: 'text-amber-700',
      maxBorrowCapacity,
      recommendations: [
        'Consider extending tenure by 12–24 months to reduce monthly EMI',
        'Provide supplementary proof of secondary income or savings reserve'
      ]
    };
  } else {
    return {
      tier: 'stretched',
      label: 'High Debt Burden',
      description: 'Total monthly repayments would consume over 48% of stated monthly income, posing significant financial strain.',
      colorClass: 'text-rose-700',
      badgeBg: 'bg-rose-50 border-rose-200',
      badgeText: 'text-rose-700',
      maxBorrowCapacity,
      recommendations: [
        'Reduce the requested principal amount',
        'Choose a subsidized scheme with longer moratorium period',
        'Consolidate or pay down existing debts before submission'
      ]
    };
  }
}

/**
 * Generates an amortization schedule.
 */
export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  tenureMonths: number,
  startDateStr: string = '2026-03-01'
): RepaymentInstallment[] {
  const emi = calculateEMI(principal, annualRate, tenureMonths);
  const monthlyRate = annualRate / 1200;
  let remaining = principal;
  const schedule: RepaymentInstallment[] = [];
  const baseDate = new Date(startDateStr);

  for (let i = 1; i <= tenureMonths; i++) {
    const interest = Math.round(remaining * monthlyRate);
    const principalPaid = Math.min(remaining, emi - interest);
    remaining = Math.max(0, remaining - principalPaid);

    const installmentDate = new Date(baseDate);
    installmentDate.setMonth(baseDate.getMonth() + i);
    const dateFormatted = installmentDate.toISOString().split('T')[0];

    // For initial seed demo: first 2 are paid, 3rd is upcoming, rest upcoming
    let status: 'paid' | 'upcoming' | 'overdue' = 'upcoming';
    let paidDate: string | undefined = undefined;
    let transactionRef: string | undefined = undefined;

    if (i === 1) {
      status = 'paid';
      paidDate = dateFormatted;
      transactionRef = `TXN-GOV-${892000 + i}`;
    } else if (i === 2) {
      status = 'paid';
      paidDate = dateFormatted;
      transactionRef = `TXN-GOV-${892000 + i}`;
    } else if (i === 3) {
      status = 'upcoming';
    }

    schedule.push({
      installmentNumber: i,
      dueDate: dateFormatted,
      principalAmount: principalPaid,
      interestAmount: interest,
      totalAmount: principalPaid + interest,
      remainingBalance: remaining,
      status,
      paidDate,
      transactionRef
    });
  }

  return schedule;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0
  }).format(amount);
}
