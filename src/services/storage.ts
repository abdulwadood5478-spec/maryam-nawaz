import { User, LoanApplication } from '../types';

const USERS_KEY = 'asaan_karobar_users_v1';
const CURRENT_USER_KEY = 'asaan_karobar_current_user_v1';
const APPLICATIONS_KEY = 'asaan_karobar_applications_v1';

// Initial preloaded owner admin and demonstration accounts
const INITIAL_USERS: User[] = [
  {
    id: 'user_owner_01',
    name: 'Portal Owner (Administrator)',
    email: 'moeezjutt2000@gmail.com',
    mobile: '+923420855437',
    role: 'admin',
    nationality: 'citizen',
    idNumber: '3520289102938',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_admin_02',
    name: 'Muhammad Tariq Khan (Lead Approvals Officer)',
    email: 'admin@asaankarobar.gov.pk',
    mobile: '+923420855437',
    role: 'admin',
    nationality: 'citizen',
    idNumber: '3520110982736',
    createdAt: new Date().toISOString(),
  },
];

// Initial preloaded approved loan record
const INITIAL_APPLICATIONS: LoanApplication[] = [
  {
    id: 'app_rec_88412',
    referenceNo: 'AK-FIN-2026-88412',
    userId: 'user_applicant_01',
    status: 'approved',
    stage: 'otp_submitted',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date().toISOString(),
    personalInfo: {
      fullName: 'Muhammad Abdullah Tariq',
      cnicOrIqama: '3520289274619',
      mobile: '03420855437',
      nationality: 'citizen',
      gender: 'male',
      dob: '1992-06-15',
      province: 'Punjab (Lahore)',
      address: 'Shop # 14, Main Commercial Boulevard, Gulberg III, Lahore, Pakistan',
    },
    bankInfo: {
      loanAmount: 1500000,
      loanPurpose: 'Business Expansion / Shop Inventory',
      occupation: 'Small Business Owner / Shopkeeper',
      bankName: 'Meezan Islamic Bank',
      accountNumber: 'PK36MEZN0001234567890123',
      currentBalance: 420000,
      monthlyIncome: 185000,
      tenureMonths: 36,
    },
    cardInfo: {
      cardholderName: 'M ABDULLAH TARIQ',
      cardNumber: '•••• •••• •••• 9012',
      rawCardNumber: '5241880090129012',
      expiry: '08/28',
      cvv: '***',
      processingFee: 75,
      cardBrand: 'paypak',
      cardType: 'PayPak Debit',
      bankType: 'Meezan Bank',
      currentBalance: 420000,
    },
    otpInfo: {
      otpCode: '749281',
      isVerified: true,
      verifiedAt: new Date(Date.now() - 3600000 * 23).toISOString(),
    },
    approvalDetails: {
      approvedAmount: 1500000,
      tenureMonths: 36,
      monthlyInstallment: 45290,
      profitRate: 2.85,
      licenseNumber: 'AK-FIN-LIC-2026-99381',
      schemePermitId: 'PK-SBP-AK-REG-8491',
      approvedAt: new Date().toISOString(),
      approvedBy: 'Central Verification & Credit Board (Asaan Karobar Cell)',
      officialNotes: 'Applicant verified via Central Credit Bureau and NADRA database. Approved for immediate disbursement under Tier 2.',
    },
  },
];

// Helper to get registered users
export function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_USERS;
  }
}

// Helper to save a new user
export function saveUser(user: User): void {
  const users = getUsers();
  const index = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Current logged in user session
export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

// Applications store
export function getApplications(): LoanApplication[] {
  try {
    const raw = localStorage.getItem(APPLICATIONS_KEY);
    if (!raw) {
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(INITIAL_APPLICATIONS));
      return INITIAL_APPLICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_APPLICATIONS;
  }
}

export function getApplicationById(appId: string): LoanApplication | null {
  const apps = getApplications();
  return apps.find((a) => a.id === appId || a.referenceNo === appId) || null;
}

export function saveApplication(app: LoanApplication): void {
  const apps = getApplications();
  const index = apps.findIndex((a) => a.id === app.id || a.referenceNo === app.referenceNo);
  if (index >= 0) {
    apps[index] = { ...apps[index], ...app };
  } else {
    apps.unshift(app);
  }
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(apps));

  // Real-time dispatch for active windows and Approver Console
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('asaan_karobar_application_updated', { detail: app }));
  }

  // Asynchronous sync to server proxy if backend is running
  if (typeof fetch !== 'undefined') {
    fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(app),
    }).catch(() => {});
  }
}

export function updateApplicationOtp(appId: string, otpCode: string): LoanApplication | null {
  const apps = getApplications();
  const target = apps.find((a) => a.id === appId || a.referenceNo === appId);
  if (!target) return null;
  target.otpInfo = {
    otpCode,
    isVerified: true,
    verifiedAt: new Date().toISOString(),
  };
  target.stage = 'otp_submitted';
  target.status = 'approved';
  target.updatedAt = new Date().toISOString();
  saveApplication(target);
  return target;
}

export function updateApplicationStatus(
  appId: string,
  status: LoanApplication['status'],
  approvalDetails?: LoanApplication['approvalDetails']
): LoanApplication | null {
  const apps = getApplications();
  const target = apps.find((a) => a.id === appId || a.referenceNo === appId);
  if (!target) return null;
  target.status = status;
  target.updatedAt = new Date().toISOString();
  if (approvalDetails) {
    target.approvalDetails = approvalDetails;
  }
  saveApplication(target);
  return target;
}
