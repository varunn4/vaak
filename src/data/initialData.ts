import { BusinessProfile, Customer, Supplier, Transaction, LedgerEntry } from '../types';

export const OPENING_BALANCE_DATE = '2026-11-30';
export const OPENING_BALANCE_TX_ID = 'tx-opening-balance';

/**
 * Approved reconciled baseline for Srinivas Textiles (Chennai, Tamil Nadu).
 *
 * Opening Balance Sheet:
 *   Assets:
 *     Cash & Bank                ₹50,000
 *     Trade Receivables          ₹72,000  (Kumar ₹18,000 + Lakshmi Silks ₹32,000 + Anand Garments ₹22,000)
 *     Inventory                ₹2,40,000
 *     Total Assets             ₹3,62,000
 *
 *   Liabilities & Equity:
 *     Trade Payables             ₹85,000  (Kanchipuram Weavers ₹45,000 + Sri Murugan Mills ₹40,000)
 *     Other Current Liabilities  ₹25,000  (includes ₹10,000 wages & rent due within 7 days)
 *     Owner's Equity           ₹2,52,000
 *     Total Liab. & Equity     ₹3,62,000
 *
 * Expected Baseline Metrics:
 *   Working Capital            ₹2,52,000  (₹3,62,000 − ₹1,10,000)
 *   7-Day Obligations            ₹35,000  (Kanchipuram Weavers ₹25,000 + Wages & Rent ₹10,000)
 *   Conservative Inflows              ₹0
 *   Projected 7-Day Cash         ₹15,000  (₹50,000 − ₹35,000)
 */
export const INITIAL_BUSINESS_PROFILE: BusinessProfile = {
  name: 'Srinivas Textiles',
  tradeName: 'Srinivas Textiles — Cotton, Silk & Garments',
  ownerName: 'Meenakshi Sundaram',
  category: 'Cotton, Silk & Garments Wholesale',
  address: 'No. 42, Godown Street, Sowcarpet',
  city: 'Chennai',
  state: 'Tamil Nadu',
  gstin: '33AAACM1234F1Z5',
  preferredLanguage: 'tanglish',
  openingCashBalance: 50000,
  openingReceivables: 72000,
  openingPayables: 85000,
  openingInventoryValue: 240000,
  openingOtherCurrentLiabilities: 25000,
  openingOwnerEquity: 252000,
  sevenDayOperatingObligations: [
    {
      id: 'obl-wages-rent',
      label: 'Wages and rent',
      category: 'Other Current Liabilities',
      amount: 10000,
      dueWithinDays: 6,
      nextPaymentDate: '2026-12-06',
    },
  ],
};

// Helper to dynamically calculate calendar date string relative to today
export function getDateOffset(offsetDays: number): string {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().split('T')[0];
}

// Helper to dynamically calculate days remaining from today relative to target date
export function computeDaysFromNow(targetDateStr: string, fallbackDays: number): number {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDateStr);
    target.setHours(0, 0, 0, 0);
    const diffMs = target.getTime() - today.getTime();
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return isNaN(days) ? fallbackDays : days;
  } catch {
    return fallbackDays;
  }
}

// Trade receivables sum: ₹18,000 + ₹32,000 + ₹22,000 = ₹72,000
export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Kumar',
    phone: '+91 98401 23456',
    city: 'T. Nagar, Chennai',
    totalBilled: 18000,
    totalPaid: 0,
    outstandingBalance: 18000,
    creditLimit: 60000,
    daysOverdue: 0,
  },
  {
    id: 'cust-2',
    name: 'Lakshmi Silks',
    phone: '+91 98402 34567',
    city: 'Purasawalkam, Chennai',
    totalBilled: 32000,
    totalPaid: 0,
    outstandingBalance: 32000,
    creditLimit: 75000,
    daysOverdue: 18,
  },
  {
    id: 'cust-3',
    name: 'Anand Garments',
    phone: '+91 98403 45678',
    city: 'George Town, Chennai',
    totalBilled: 22000,
    totalPaid: 0,
    outstandingBalance: 22000,
    creditLimit: 50000,
    daysOverdue: 0,
  },
];

// Trade payables sum: ₹45,000 + ₹40,000 = ₹85,000 (of which ₹25,000 is due within 7 days)
export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'supp-1',
    name: 'Kanchipuram Weavers',
    phone: '+91 94431 87654',
    city: 'Kanchipuram, Tamil Nadu',
    totalPurchased: 45000,
    totalPaid: 0,
    outstandingBalance: 45000,
    dueWithinDays: 4,
    nextPaymentDate: getDateOffset(4),
    amountDueWithin7Days: 25000,
  },
  {
    id: 'supp-2',
    name: 'Sri Murugan Mills',
    phone: '+91 94432 98765',
    city: 'Erode, Tamil Nadu',
    totalPurchased: 40000,
    totalPaid: 0,
    outstandingBalance: 40000,
    dueWithinDays: 18,
    nextPaymentDate: getDateOffset(18),
    amountDueWithin7Days: 0,
  },
];

// Reconciled opening and period transactions supporting the P&L and Balance Sheet
export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-hist-cs-1',
    date: getDateOffset(-12),
    type: 'CASH_SALE',
    amount: 45000,
    counterparty: 'Retail Customers',
    description: 'Retail counter sale - Festive cotton & silk dress materials',
    category: 'Retail Textiles',
    paymentStatus: 'PAID',
    costOfGoodsSold: 31500,
    invoiceNumber: 'INV-2026-0025',
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
  {
    id: 'tx-hist-exp-1',
    date: getDateOffset(-8),
    type: 'EXPENSE',
    amount: 5000,
    counterparty: 'TNEB Electricity & Shop Upkeep',
    description: 'Commercial power bill and shop packaging supplies',
    category: 'Operating Expense',
    paymentStatus: 'PAID',
    invoiceNumber: 'VOU-2026-0026',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-cs-1',
    date: getDateOffset(-10),
    type: 'CREDIT_SALE',
    amount: 18000,
    counterparty: 'Kumar',
    description: 'Wholesale shirting & dress materials on credit',
    category: 'Cotton Textiles',
    paymentStatus: 'PENDING',
    costOfGoodsSold: 12600,
    invoiceNumber: 'INV-2026-0041',
    dueDate: getDateOffset(5),
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-cs-2',
    date: getDateOffset(-18),
    type: 'CREDIT_SALE',
    amount: 32000,
    counterparty: 'Lakshmi Silks',
    description: 'Bridal Kanchi silk sarees & festive fabrics (18 days overdue)',
    category: 'Silk Sarees',
    paymentStatus: 'PENDING',
    costOfGoodsSold: 22400,
    invoiceNumber: 'INV-2026-0038',
    dueDate: getDateOffset(-18),
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-cs-3',
    date: getDateOffset(-5),
    type: 'CREDIT_SALE',
    amount: 22000,
    counterparty: 'Anand Garments',
    description: 'Readymade garments wholesale consignment',
    category: 'Garments',
    paymentStatus: 'PENDING',
    costOfGoodsSold: 15400,
    invoiceNumber: 'INV-2026-0045',
    dueDate: getDateOffset(10),
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-pur-1',
    date: getDateOffset(-11),
    type: 'PURCHASE',
    amount: 45000,
    counterparty: 'Kanchipuram Weavers',
    description: 'Pure silk yarn & traditional loom lot (₹25,000 due in 4 days)',
    category: 'Silk Materials',
    paymentStatus: 'PENDING',
    invoiceNumber: 'BILL-KW-892',
    dueDate: getDateOffset(4),
    createdAt: new Date(Date.now() - 11 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-pur-2',
    date: getDateOffset(-2),
    type: 'PURCHASE',
    amount: 40000,
    counterparty: 'Sri Murugan Mills',
    description: 'Combed cotton yarn bales lot #504',
    category: 'Cotton Yarn',
    paymentStatus: 'PENDING',
    invoiceNumber: 'BILL-SMM-114',
    dueDate: getDateOffset(18),
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'tx-init-obl-1',
    date: getDateOffset(-1),
    type: 'EXPENSE',
    amount: 10000,
    counterparty: 'Wages and rent',
    description: 'Staff monthly wages & godown rent accrued for November',
    category: 'Other Current Liabilities',
    paymentStatus: 'PENDING',
    invoiceNumber: 'VCHR-2026-011',
    dueDate: getDateOffset(6),
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

// Strictly balanced double-entry opening & historical journal entries (Debits ₹4,48,900 = Credits ₹4,48,900)
export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'leg-open-cash',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Cash',
    debit: 50000,
    credit: 0,
    description: 'Opening cash and bank balance',
  },
  {
    id: 'leg-open-ar',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Accounts Receivable',
    debit: 72000,
    credit: 0,
    description: 'Opening trade receivables (Kumar ₹18,000; Lakshmi Silks ₹32,000; Anand Garments ₹22,000)',
  },
  {
    id: 'leg-open-inv',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Inventory Asset',
    debit: 240000,
    credit: 0,
    description: 'Opening textile inventory (Cotton, Silk & Garments)',
  },
  {
    id: 'leg-open-ap',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Accounts Payable',
    debit: 0,
    credit: 85000,
    description: 'Opening trade payables (Kanchipuram Weavers ₹45,000; Sri Murugan Mills ₹40,000)',
  },
  {
    id: 'leg-open-ocl',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Other Current Liabilities',
    debit: 0,
    credit: 25000,
    description: 'Opening other current liabilities (includes ₹10,000 wages & rent due within 7 days)',
  },
  {
    id: 'leg-hist-rev',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Sales Revenue',
    debit: 0,
    credit: 117000,
    description: 'Recorded operating revenue from cash & wholesale credit textile sales',
  },
  {
    id: 'leg-hist-cogs',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Cost of Goods Sold',
    debit: 81900,
    credit: 0,
    description: 'Recognized cost of goods sold for recorded sales (70% wholesale inventory cost)',
  },
  {
    id: 'leg-hist-exp',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Operating Expense',
    debit: 5000,
    credit: 0,
    description: 'Operating utility and store upkeep expenses',
  },
  {
    id: 'leg-open-equity',
    transactionId: OPENING_BALANCE_TX_ID,
    date: OPENING_BALANCE_DATE,
    account: 'Owner Equity',
    debit: 0,
    credit: 221900,
    description: 'Opening owner capital (Retained net earnings of ₹30,100 brings total equity to ₹2,52,000)',
  },
];
