export type TransactionType =
  | 'CASH_SALE'
  | 'CREDIT_SALE'
  | 'PURCHASE'
  | 'EXPENSE'
  | 'CUSTOMER_COLLECTION'
  | 'SUPPLIER_PAYMENT'
  | 'INVENTORY_PURCHASE'
  | 'LIABILITY_PAYMENT';

export type PaymentStatus = 'PAID' | 'PENDING' | 'PARTIAL';

export type AccountType =
  | 'Cash'
  | 'Bank Account'
  | 'Accounts Receivable'
  | 'Inventory Asset'
  | 'Accounts Payable'
  | 'Other Current Liabilities'
  | 'Sales Revenue'
  | 'Cost of Goods Sold'
  | 'Operating Expense'
  | 'Owner Equity';

export interface LedgerEntry {
  id: string;
  transactionId: string;
  date: string;
  account: AccountType;
  debit: number;
  credit: number;
  description: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  type: TransactionType;
  amount: number;
  description: string;
  counterparty: string;
  category: string;
  paymentStatus: PaymentStatus;
  invoiceNumber?: string;
  dueDate?: string;
  notes?: string;
  createdAt: string;
  idempotencyKey?: string;
  costOfGoodsSold?: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  city: string;
  totalBilled: number;
  totalPaid: number;
  outstandingBalance: number;
  creditLimit: number;
  daysOverdue: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  city: string;
  totalPurchased: number;
  totalPaid: number;
  outstandingBalance: number;
  dueWithinDays: number;
  nextPaymentDate: string;
  amountDueWithin7Days?: number;
}

export interface ScheduledObligation {
  id: string;
  label: string;
  category: string;
  amount: number;
  dueWithinDays: number;
  nextPaymentDate: string;
}

export interface BusinessProfile {
  name: string;
  tradeName: string;
  ownerName: string;
  category: string;
  address: string;
  city: string;
  state: string;
  gstin: string;
  preferredLanguage: 'ta' | 'en' | 'tanglish';
  openingCashBalance: number;
  openingReceivables: number;
  openingPayables: number;
  openingInventoryValue: number;
  openingOtherCurrentLiabilities?: number;
  openingOwnerEquity?: number;
  sevenDayOperatingObligations?: ScheduledObligation[];
}

export interface FinancialMetrics {
  cashBalance: number;
  accountsReceivable: number;
  accountsPayable: number;
  inventoryValue: number;
  workingCapital: number;
  totalRevenue: number;
  totalExpenses: number;
  cogs: number;
  grossProfit: number;
  netProfit: number;
  grossMarginPercent: number;
  netMarginPercent: number;
  breakEvenMonthly: number;
  runwayDays: number;
  recentCashInflow: number;
  recentCashOutflow: number;
  otherCurrentLiabilities?: number;
  ownerEquity?: number;
  totalCurrentAssets?: number;
  totalCurrentLiabilities?: number;
  sevenDaySupplierPayables?: number;
  sevenDayOperatingObligations?: number;
  sevenDayObligationsTotal?: number;
  conservativeExpectedInflows?: number;
  projectedSevenDayCash?: number;
  openingCashBalance?: number;
  isProfitabilityProvisional?: boolean;
  cogsRecorded?: boolean;
}

export interface RiskAlert {
  id: string;
  level: 'CRITICAL' | 'WARNING' | 'INFO' | 'FAVORABLE';
  title: string;
  message: string;
  metric?: string;
  value?: string;
  recommendation: string;
  actionText?: string;
  actionType?: 'TWIN_SIMULATION' | 'NEGOTIATE' | 'VIEW_RECEIVABLES' | 'VIEW_PAYABLES';
}

export interface RecommendedAction {
  id: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  impact: string;
  actionLabel: string;
  targetView: string;
  contextData?: Record<string, unknown>;
}

export interface TwinScenarioResult {
  scenarioName: string;
  tagline: string;
  cost: number;
  discountReceived: number;
  immediateCashOutflow: number;
  deferredObligation: number;
  projectedEndingCash: number;
  projectedWorkingCapital: number;
  cashDeficit: boolean;
  deficitAmount: number;
  riskRating: 'SAFE' | 'MODERATE' | 'CRITICAL_RISK';
  summaryTamil: string;
  summaryTanglish: string;
  summaryEnglish: string;
  projectedCashFlow: { day: string; projectedCash: number }[];
}

export type TwinScenarioMode = 'supplier_purchase' | 'delayed_collection' | 'additional_expense';

export interface DigitalTwinSimulation {
  simulationMode?: TwinScenarioMode;
  baselineCash: number;
  baselineWorkingCapital: number;
  itemDescription: string;
  supplierName: string;
  supplierQuoteAmount: number;
  discountPercent: number;
  negotiatedUpfront: number;
  deferralDays: number;
  acceptScenario: TwinScenarioResult;
  declineScenario: TwinScenarioResult;
  negotiateScenario: TwinScenarioResult;
}

export interface NegotiationDraft {
  id: string;
  supplierId: string;
  supplierName: string;
  stockDescription: string;
  originalQuote: number;
  discountPercent: number;
  discountedTotal: number;
  proposedUpfront: number;
  proposedDeferred: number;
  deferralDays: number;
  messageTamil: string;
  messageTanglish: string;
  messageEnglish: string;
  status: 'DRAFT' | 'COPIED' | 'CONFIRMED_ACCEPTED';
  createdAt: string;
}

export type VoiceIntentType =
  | 'RECORD_CREDIT_SALE'
  | 'RECORD_CASH_SALE'
  | 'RECORD_EXPENSE'
  | 'RECORD_COLLECTION'
  | 'CUSTOMER_COLLECTION'
  | 'RECORD_SUPPLIER_PAYMENT'
  | 'SUPPLIER_PAYMENT'
  | 'LIABILITY_PAYMENT'
  | 'GET_CASH_POSITION'
  | 'GET_PROFITABILITY'
  | 'GET_OUTSTANDING_BALANCES'
  | 'GET_WORKING_CAPITAL'
  | 'CREATE_SIMULATION'
  | 'SIMULATION_FOLLOWUP'
  | 'NEGOTIATE_SUPPLIER'
  | 'CONFIRM_PENDING_ACTION'
  | 'CORRECT_PENDING_ACTION'
  | 'CANCEL_ACTION'
  | 'GENERAL_QUERY'
  | 'CLARIFICATION_REQUIRED';

export interface ExtractedFinancialAction {
  id?: string;
  intent: VoiceIntentType;
  rawQuery: string;
  language: 'ta' | 'en' | 'tanglish';
  confidence: number;
  amount?: number;
  counterparty?: string;
  category?: string;
  description?: string;
  discountPercent?: number;
  upfrontAmount?: number;
  deferredDays?: number;
  missingFields: string[];
  idempotencyKey?: string;
  clarificationQuestion?: {
    ta: string;
    tanglish: string;
    en: string;
  };
  confirmationCard?: {
    title: string;
    summary: string;
    debitAccount: AccountType;
    creditAccount: AccountType;
    amountFormatted: string;
    counterparty: string;
    impactExplanation: string;
  };
  requiresConfirmation: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  idempotencyKey?: string;
  status: 'SUCCESS' | 'CANCELLED' | 'BLOCKED_DUPLICATE';
}

export interface ConversationTurn {
  id: string;
  sender: 'user' | 'vaak';
  text: string;
  timestamp: string;
  action?: ExtractedFinancialAction;
  pendingState?: 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'CANCELLED' | 'CORRECTED';
}
