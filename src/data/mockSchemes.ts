import { LoanScheme } from '../types';

export const MOCK_SCHEMES: LoanScheme[] = [
  {
    id: 'scheme-sme-01',
    code: 'SME-SCALE-2026',
    title: 'National SME Modernization & Working Capital Scheme',
    category: 'SME & Enterprise',
    shortDescription: 'Subsidized credit facility designed for registered domestic small and medium enterprises expanding equipment, hiring, or upgrading tech.',
    fullDescription: 'Backed by the National Enterprise Development Fund, this scheme provides working capital and equipment financing at below-market rates. Features a 6-month initial principal grace period and simple digital reporting.',
    minAmount: 10000,
    maxAmount: 250000,
    interestRateMin: 4.25,
    interestRateMax: 5.75,
    minTenureMonths: 12,
    maxTenureMonths: 84,
    subsidizedRate: true,
    moratoriumMonths: 6,
    targetAudience: 'Registered enterprises operating for at least 12 months with gross annual revenue above $50,000.',
    eligibilityCriteria: [
      'Valid business registration certificate or corporate charter',
      'Minimum 12 months continuous operational history',
      'Debt Service Coverage Ratio (DSCR) of at least 1.25x',
      'Clear tax compliance status for prior fiscal year'
    ],
    requiredDocuments: [
      'National ID / Passport of principal directors',
      'Last 2 years audited financial statements or tax returns',
      'Bank statements for the previous 6 months',
      'Equipment quote or working capital utilization memo'
    ],
    processingFeePercent: 0.5,
    fundsAvailableTotal: '$45,000,000 pool allocated for FY2026',
    isActive: true
  },
  {
    id: 'scheme-edu-02',
    code: 'EDU-STEM-2026',
    title: 'STEM & Healthcare Graduate Education Facility',
    category: 'Student & Education',
    shortDescription: 'Zero-collateral student loan with repayment deferred until 6 months post-graduation for accredited university degree programs.',
    fullDescription: 'Designed to foster high-demand national technical talent in engineering, computing, biomedical sciences, and nursing. Interest does not accrue during study duration, with an extended 10-year repayment schedule upon employment.',
    minAmount: 5000,
    maxAmount: 60000,
    interestRateMin: 2.90,
    interestRateMax: 3.50,
    minTenureMonths: 24,
    maxTenureMonths: 120,
    subsidizedRate: true,
    moratoriumMonths: 12,
    targetAudience: 'Enrolled or admitted full-time students in certified university or graduate programs.',
    eligibilityCriteria: [
      'Proof of admission or active matriculation in an accredited institution',
      'Minimum GPA equivalent of 3.0 / B or admission letter',
      'Age between 18 and 38 at time of initial draw',
      'National citizenship or certified permanent residency'
    ],
    requiredDocuments: [
      'Official letter of admission / enrollment verification',
      'Government photographic ID',
      'Academic transcripts from previous level',
      'Academic fee schedule voucher'
    ],
    processingFeePercent: 0.0,
    fundsAvailableTotal: '$25,000,000 dedicated endowment pool',
    isActive: true
  },
  {
    id: 'scheme-agri-03',
    code: 'AGRI-TECH-2026',
    title: 'Sustainable Agriculture & Climate Resilience Loan',
    category: 'Agriculture & AgriTech',
    shortDescription: 'Low-interest financing for precision irrigation, solar farm retrofits, soil regeneration, and high-efficiency harvesting machinery.',
    fullDescription: 'Supports agricultural producers transitioning toward climate-resilient practices. Offers seasonal balloon payment structures aligning with harvest cycles and guaranteed credit protection.',
    minAmount: 15000,
    maxAmount: 300000,
    interestRateMin: 3.75,
    interestRateMax: 4.80,
    minTenureMonths: 18,
    maxTenureMonths: 96,
    subsidizedRate: true,
    moratoriumMonths: 9,
    targetAudience: 'Certified farm operators, agricultural cooperatives, and agro-processing businesses.',
    eligibilityCriteria: [
      'Documented land title, long-term lease agreement, or cooperative membership',
      'Minimum 2 consecutive harvest cycles recorded',
      'Commitment to water-efficiency or low-carbon agricultural guidelines'
    ],
    requiredDocuments: [
      'Land title or lease registry extract',
      'Agricultural production records (last 2 seasons)',
      'Vendor invoice or quotation for planned machinery/solar',
      'Farm operator national identity document'
    ],
    processingFeePercent: 0.25,
    fundsAvailableTotal: '$60,000,000 ministry co-financing facility',
    isActive: true
  },
  {
    id: 'scheme-green-04',
    code: 'GREEN-SOLAR-2026',
    title: 'Residential Solar & Clean Energy Transition Loan',
    category: 'Personal & Green Mobility',
    shortDescription: 'Fixed-rate civic loan for homeowners installing rooftop photovoltaic panels, domestic battery storage, or heat pumps.',
    fullDescription: 'Accelerates the national clean power transition. Fixed interest rate subsidized by civic green bonds. Monthly loan payment is intentionally calibrated to approximate homeowner energy bill savings.',
    minAmount: 5000,
    maxAmount: 45000,
    interestRateMin: 3.25,
    interestRateMax: 4.10,
    minTenureMonths: 12,
    maxTenureMonths: 120,
    subsidizedRate: true,
    moratoriumMonths: 3,
    targetAudience: 'Property owners seeking to install certified domestic renewable energy systems.',
    eligibilityCriteria: [
      'Proof of primary home ownership or joint ownership',
      'Minimum credit bureau score of 620',
      'Work contracted through a licensed civic green installer'
    ],
    requiredDocuments: [
      'Property deed or latest civic property tax assessment',
      'Government identification card',
      'Recent 3 months electricity utility bills',
      'Installer site survey and binding equipment quotation'
    ],
    processingFeePercent: 0.0,
    fundsAvailableTotal: '$35,000,000 clean energy civic reserve',
    isActive: true
  },
  {
    id: 'scheme-women-05',
    code: 'WOMEN-FOUNDER-2026',
    title: 'Women Entrepreneurs Commercial Catalyst Facility',
    category: 'Women Entrepreneurship',
    shortDescription: 'Targeted capital support with flexible collateral requirements, mentorship integration, and reduced interest rates for women-led enterprises.',
    fullDescription: 'Structured to close the commercial credit gap for female founders across technology, retail, healthcare, and artisanal manufacturing. Features zero prepayment penalties and quarterly business clinic support.',
    minAmount: 10000,
    maxAmount: 150000,
    interestRateMin: 3.50,
    interestRateMax: 4.50,
    minTenureMonths: 12,
    maxTenureMonths: 60,
    subsidizedRate: true,
    moratoriumMonths: 6,
    targetAudience: 'Enterprises with at least 51% female equity ownership or executive leadership.',
    eligibilityCriteria: [
      'Minimum 51% ownership by woman founder(s) verified by share register',
      'Operational for at least 6 months with verified sales',
      'Submission of a 12-month business expansion cashflow plan'
    ],
    requiredDocuments: [
      'Company incorporation certificate & share register',
      'Founders national identity documents',
      'Last 6 months commercial bank statements',
      'Brief 2-page project expenditure outline'
    ],
    processingFeePercent: 0.2,
    fundsAvailableTotal: '$20,000,000 empowerment initiative',
    isActive: true
  },
  {
    id: 'scheme-housing-06',
    code: 'CIVIC-HOME-2026',
    title: 'First-Time Civic Home Buyer Assisted Mortgage Scheme',
    category: 'Affordable Housing',
    shortDescription: 'Public co-sponsored low-deposit mortgage scheme assisting young families and civic workers in purchasing their primary home.',
    fullDescription: 'Provides mortgage rate caps and down-payment gap financing for qualifying primary residences under median regional market value. Includes mandatory homeownership counseling and debt protection.',
    minAmount: 40000,
    maxAmount: 380000,
    interestRateMin: 4.10,
    interestRateMax: 5.25,
    minTenureMonths: 60,
    maxTenureMonths: 360,
    subsidizedRate: true,
    moratoriumMonths: 0,
    targetAudience: 'First-time home purchasers who do not currently own any residential real estate.',
    eligibilityCriteria: [
      'No property ownership in past 3 consecutive years',
      'Combined household income under regional median threshold',
      'Minimum 5% personal down payment saved',
      'Completion of free civic homebuyer advisory session'
    ],
    requiredDocuments: [
      'Valid Government Photo IDs for all applicants',
      'Last 3 years tax returns and W-2 / Salary certificates',
      'Proof of down payment funds (bank/savings statements)',
      'Preliminary purchase contract or property assessment'
    ],
    processingFeePercent: 0.35,
    fundsAvailableTotal: '$110,000,000 statutory mortgage pool',
    isActive: true
  }
];
