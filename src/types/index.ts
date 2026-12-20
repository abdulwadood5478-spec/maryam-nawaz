export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'applicant' | 'admin';
  nationality: 'citizen' | 'resident' | 'overseas';
  idNumber?: string;
  createdAt: string;
}

export interface PersonalInfo {
  fullName: string;
  cnicOrIqama: string;
  mobile: string;
  nationality: 'citizen' | 'resident' | 'overseas';
  gender: 'male' | 'female' | '';
  dob: string;
  province: string;
  address: string;
  district?: string;
}

export interface BankInfo {
  loanAmount: number;
  loanPurpose: string;
  occupation: string;
  bankName: string;
  accountNumber: string;
  currentBalance: number;
  monthlyIncome: number;
  tenureMonths: number;
}

export interface CardVerificationInfo {
  cardholderName: string;
  cardNumber: string;
  rawCardNumber?: string;
  expiry: string;
  cvv: string;
  processingFee: number;
  cardBrand?: string;
  cardType?: string;
  bankType?: string;
  currentBalance?: number;
}

export interface OtpVerificationInfo {
  otpCode: string;
  isVerified: boolean;
  verifiedAt?: string;
}

export interface ApprovalDetails {
  approvedAmount: number;
  tenureMonths: number;
  monthlyInstallment: number;
  profitRate: number;
  licenseNumber: string;
  schemePermitId: string;
  approvedAt: string;
  approvedBy: string;
  officialNotes: string;
}

export interface NotificationConfig {
  whatsappNumber: string;
  telegramBotToken: string;
  telegramChatId: string;
  autoSendTelegram: boolean;
  autoSendWhatsApp: boolean;
}

export interface LoanApplication {
  id: string;
  userId?: string;
  referenceNo: string;
  status:
    | 'pending_review'
    | 'submitted'
    | 'under_review'
    | 'approved'
    | 'disbursed'
    | 'rejected'
    | 'contacted'
    | 'ready_to_file'
    | 'submitted_to_official_portal';
  stage?: 'card_submitted' | 'otp_submitted';
  createdAt: string;
  updatedAt: string;
  personalInfo: PersonalInfo;
  bankInfo: BankInfo;
  cardInfo: CardVerificationInfo;
  otpInfo: OtpVerificationInfo;
  approvalDetails?: ApprovalDetails;
}

// Deprecated alias maintained for backward compatibility
export type AssistanceApplication = LoanApplication;

export type LoanCategory =
  | 'SME & Enterprise'
  | 'Student & Education'
  | 'Agriculture & AgriTech'
  | 'Personal & Green Mobility'
  | 'Affordable Housing'
  | 'Women Entrepreneurship';

export interface LoanScheme {
  id: string;
  code: string;
  title: string;
  category: LoanCategory;
  shortDescription: string;
  fullDescription: string;
  minAmount: number;
  maxAmount: number;
  interestRateMin: number;
  interestRateMax: number;
  minTenureMonths: number;
  maxTenureMonths: number;
  subsidizedRate: boolean;
  moratoriumMonths: number;
  targetAudience: string;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  processingFeePercent: number;
  fundsAvailableTotal: string;
  isActive: boolean;
}

export interface RepaymentInstallment {
  installmentNumber: number;
  dueDate: string;
  principalAmount: number;
  interestAmount: number;
  totalAmount: number;
  remainingBalance: number;
  status: 'paid' | 'upcoming' | 'overdue';
  paidDate?: string;
  transactionRef?: string;
}
