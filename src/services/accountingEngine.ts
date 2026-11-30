import {
  Transaction,
  LedgerEntry,
  Customer,
  Supplier,
  FinancialMetrics,
  BusinessProfile,
} from '../types';
import { OPENING_BALANCE_TX_ID } from '../data/initialData';

/**
 * Helper to determine a supplier's obligation due within 7 days.
 * Respects partial 7-day tranches (e.g. Kanchipuram Weavers ₹25,000 of ₹45,000)
 * and falls back safely for suppliers without an explicit tranche field.
 */
export function getSupplierDueWithin7Days(supplier: Supplier): number {
  const outstanding = Math.max(0, supplier.outstandingBalance);
  if (outstanding === 0) return 0;
  if (typeof supplier.amountDueWithin7Days === 'number') {
    return Math.min(outstanding, Math.max(0, supplier.amountDueWithin7Days));
  }
  return supplier.dueWithinDays <= 7 ? outstanding : 0;
}

/**
 * Creates balanced double-entry ledger entries for any supported transaction type.
 * Enforces: sum(debits) === sum(credits)
 */
export function generateLedgerEntriesForTransaction(tx: Transaction): LedgerEntry[] {
  // Opening balance and initial seed transactions are already strictly captured in INITIAL_LEDGER_ENTRIES
  if (
    tx.id.startsWith('tx-init-') ||
    tx.id.startsWith('tx-hist-') ||
    tx.id === OPENING_BALANCE_TX_ID
  ) {
    return [];
  }

  const timestamp = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const entries: LedgerEntry[] = [];

  switch (tx.type) {
    case 'CASH_SALE':
      entries.push(
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Cash',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Cash sale - ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Sales Revenue',
          debit: 0,
          credit: tx.amount,
          description: `Revenue from cash sale to ${tx.counterparty}`,
        }
      );
      if (tx.costOfGoodsSold && tx.costOfGoodsSold > 0) {
        entries.push(
          {
            id: `leg-${timestamp}-3`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Cost of Goods Sold',
            debit: tx.costOfGoodsSold,
            credit: 0,
            description: `Cost of goods sold for ${tx.counterparty}`,
          },
          {
            id: `leg-${timestamp}-4`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Inventory Asset',
            debit: 0,
            credit: tx.costOfGoodsSold,
            description: `Inventory reduction for cash sale to ${tx.counterparty}`,
          }
        );
      }
      return entries;

    case 'CREDIT_SALE':
      entries.push(
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Accounts Receivable',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Credit sale to ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Sales Revenue',
          debit: 0,
          credit: tx.amount,
          description: `Revenue recognized on credit to ${tx.counterparty}`,
        }
      );
      if (tx.costOfGoodsSold && tx.costOfGoodsSold > 0) {
        entries.push(
          {
            id: `leg-${timestamp}-3`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Cost of Goods Sold',
            debit: tx.costOfGoodsSold,
            credit: 0,
            description: `Cost of goods sold for credit sale to ${tx.counterparty}`,
          },
          {
            id: `leg-${timestamp}-4`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Inventory Asset',
            debit: 0,
            credit: tx.costOfGoodsSold,
            description: `Inventory reduction for credit sale to ${tx.counterparty}`,
          }
        );
      }
      return entries;

    case 'CUSTOMER_COLLECTION':
      return [
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Cash',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Collection received from ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Accounts Receivable',
          debit: 0,
          credit: tx.amount,
          description: `Receivable settlement by ${tx.counterparty}`,
        },
      ];

    case 'EXPENSE':
      if (tx.paymentStatus === 'PAID') {
        return [
          {
            id: `leg-${timestamp}-1`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Operating Expense',
            debit: tx.amount,
            credit: 0,
            description: tx.description || `Expense for ${tx.category}`,
          },
          {
            id: `leg-${timestamp}-2`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Cash',
            debit: 0,
            credit: tx.amount,
            description: `Cash outflow for ${tx.category}`,
          },
        ];
      }
      return [
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Operating Expense',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Accrued expense for ${tx.category}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Other Current Liabilities',
          debit: 0,
          credit: tx.amount,
          description: `Accrued liability payable to ${tx.counterparty}`,
        },
      ];

    case 'SUPPLIER_PAYMENT':
      return [
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Accounts Payable',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Payment made to supplier ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Cash',
          debit: 0,
          credit: tx.amount,
          description: `Cash paid to supplier ${tx.counterparty}`,
        },
      ];

    case 'LIABILITY_PAYMENT':
      return [
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Other Current Liabilities',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Settlement of accrued liability: ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Cash',
          debit: 0,
          credit: tx.amount,
          description: `Cash paid to settle accrued liability: ${tx.counterparty}`,
        },
      ];

    case 'PURCHASE':
    case 'INVENTORY_PURCHASE':
      if (tx.paymentStatus === 'PAID') {
        return [
          {
            id: `leg-${timestamp}-1`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Inventory Asset',
            debit: tx.amount,
            credit: 0,
            description: tx.description || `Inventory purchased from ${tx.counterparty}`,
          },
          {
            id: `leg-${timestamp}-2`,
            transactionId: tx.id,
            date: tx.date,
            account: 'Cash',
            debit: 0,
            credit: tx.amount,
            description: `Immediate cash paid for inventory to ${tx.counterparty}`,
          },
        ];
      }
      return [
        {
          id: `leg-${timestamp}-1`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Inventory Asset',
          debit: tx.amount,
          credit: 0,
          description: tx.description || `Inventory purchased on credit from ${tx.counterparty}`,
        },
        {
          id: `leg-${timestamp}-2`,
          transactionId: tx.id,
          date: tx.date,
          account: 'Accounts Payable',
          debit: 0,
          credit: tx.amount,
          description: `Credit payable recognized to ${tx.counterparty}`,
        },
      ];

    default:
      return [];
  }
}

/**
 * Calculates current account balance from raw double-entry ledger entries.
 */
export function calculateAccountBalance(ledger: LedgerEntry[], accountName: string): number {
  const entries = ledger.filter(e => e.account === accountName);
  const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
  const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);

  // Asset & Expense accounts have normal debit balances:
  if (
    [
      'Cash',
      'Bank Account',
      'Accounts Receivable',
      'Inventory Asset',
      'Operating Expense',
      'Cost of Goods Sold',
    ].includes(accountName)
  ) {
    return totalDebit - totalCredit;
  }
  // Liability, Revenue & Equity accounts have normal credit balances:
  return totalCredit - totalDebit;
}

/**
 * Derives full business financial metrics dynamically from the single source of truth.
 * Never fabricates COGS, revenue, or expenses. Marks profitability provisional when COGS is missing.
 */
export function deriveFinancialMetrics(
  ledger: LedgerEntry[],
  customers: Customer[],
  suppliers: Supplier[],
  profile?: BusinessProfile
): FinancialMetrics {
  const hasOpeningJournal = ledger.some(e => e.transactionId === OPENING_BALANCE_TX_ID);

  const cashBalance =
    calculateAccountBalance(ledger, 'Cash') + calculateAccountBalance(ledger, 'Bank Account');

  const ledgerInventory = calculateAccountBalance(ledger, 'Inventory Asset');
  const inventoryValue = hasOpeningJournal
    ? ledgerInventory
    : ledgerInventory + (profile?.openingInventoryValue ?? 0);

  const totalRevenue = calculateAccountBalance(ledger, 'Sales Revenue');
  const totalExpenses = calculateAccountBalance(ledger, 'Operating Expense');
  const recordedCogs = calculateAccountBalance(ledger, 'Cost of Goods Sold');

  // Reconciled receivables & payables: use ledger when opening entries are present,
  // while keeping subledger parity across customers and suppliers.
  const customerSubledgerAR = customers.reduce(
    (sum, c) => sum + Math.max(0, c.outstandingBalance),
    0
  );
  const supplierSubledgerAP = suppliers.reduce(
    (sum, s) => sum + Math.max(0, s.outstandingBalance),
    0
  );

  const accountsReceivable = hasOpeningJournal
    ? calculateAccountBalance(ledger, 'Accounts Receivable')
    : customerSubledgerAR;

  const accountsPayable = hasOpeningJournal
    ? calculateAccountBalance(ledger, 'Accounts Payable')
    : supplierSubledgerAP;

  const otherCurrentLiabilities = hasOpeningJournal
    ? calculateAccountBalance(ledger, 'Other Current Liabilities')
    : profile?.openingOtherCurrentLiabilities ?? 0;

  const ownerEquity = hasOpeningJournal
    ? calculateAccountBalance(ledger, 'Owner Equity')
    : profile?.openingOwnerEquity ??
      cashBalance + accountsReceivable + inventoryValue - accountsPayable - otherCurrentLiabilities;

  // Do NOT fabricate COGS or assume missing inventory costs are zero.
  // Track recorded COGS strictly from ledger and flag profitability as provisional whenever any sale lacks COGS.
  const salesTxIds = new Set<string>();
  const cogsTxIds = new Set<string>();
  ledger.forEach(entry => {
    if (entry.account === 'Sales Revenue' && entry.credit > 0) {
      salesTxIds.add(entry.transactionId);
    }
    if (entry.account === 'Cost of Goods Sold' && entry.debit > 0) {
      cogsTxIds.add(entry.transactionId);
    }
  });
  const hasSalesMissingCogs = Array.from(salesTxIds).some(id => !cogsTxIds.has(id));
  const cogsRecorded = recordedCogs > 0 && !hasSalesMissingCogs;
  const isProfitabilityProvisional = totalRevenue > 0 && hasSalesMissingCogs;
  const cogs = recordedCogs;
  const grossProfit = totalRevenue - cogs;
  const netProfit = grossProfit - totalExpenses;
  const grossMarginPercent = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const netMarginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Current Assets = Cash + Trade Receivables + Inventory
  const totalCurrentAssets = cashBalance + accountsReceivable + inventoryValue;
  // Current Liabilities = Trade Payables + Other Current Liabilities
  const totalCurrentLiabilities = accountsPayable + otherCurrentLiabilities;
  // Working Capital = Current Assets - Current Liabilities
  const workingCapital = totalCurrentAssets - totalCurrentLiabilities;

  // Seven-day obligations: supplier payables due within 7 days + scheduled 7-day operating obligations (e.g. wages & rent)
  const sevenDaySupplierPayables = suppliers.reduce(
    (sum, s) => sum + getSupplierDueWithin7Days(s),
    0
  );
  const sevenDayOperatingObligations = (profile?.sevenDayOperatingObligations ?? [])
    .filter(o => o.dueWithinDays <= 7 && o.amount > 0)
    .reduce((sum, o) => sum + o.amount, 0);
  const sevenDayObligationsTotal = sevenDaySupplierPayables + sevenDayOperatingObligations;
  const conservativeExpectedInflows = 0;
  const projectedSevenDayCash =
    cashBalance + conservativeExpectedInflows - sevenDayObligationsTotal;

  // Break-even only computed when meaningful expense & complete margin data exists (0 when insufficient/provisional data)
  const grossMarginDecimal =
    totalRevenue > 0 && cogsRecorded && !isProfitabilityProvisional ? grossProfit / totalRevenue : 0;
  const breakEvenMonthly =
    totalExpenses > 0 && grossMarginDecimal > 0
      ? Math.round(totalExpenses / grossMarginDecimal)
      : 0;

  // Cash runway in days based on actual recorded burn or 7-day obligations
  const dailyOutflowRate =
    totalExpenses > 0
      ? totalExpenses / 30
      : sevenDayObligationsTotal > 0
      ? sevenDayObligationsTotal / 7
      : 0;
  const runwayDays = dailyOutflowRate > 0 ? Math.max(0, Math.round(cashBalance / dailyOutflowRate)) : 0;

  // Opening cash & period cash movements (excluding opening balance journal entry)
  const openingCashBalance = hasOpeningJournal
    ? ledger
        .filter(
          e =>
            e.transactionId === OPENING_BALANCE_TX_ID &&
            (e.account === 'Cash' || e.account === 'Bank Account')
        )
        .reduce((s, e) => s + e.debit - e.credit, 0)
    : profile?.openingCashBalance ?? 0;

  const periodCashEntries = ledger.filter(
    e =>
      e.transactionId !== OPENING_BALANCE_TX_ID &&
      (e.account === 'Cash' || e.account === 'Bank Account')
  );
  const recentCashInflow = periodCashEntries.reduce((s, e) => s + e.debit, 0);
  const recentCashOutflow = periodCashEntries.reduce((s, e) => s + e.credit, 0);

  return {
    cashBalance,
    accountsReceivable,
    accountsPayable,
    inventoryValue,
    workingCapital,
    totalRevenue,
    totalExpenses,
    cogs,
    grossProfit,
    netProfit,
    grossMarginPercent: Number(grossMarginPercent.toFixed(1)),
    netMarginPercent: Number(netMarginPercent.toFixed(1)),
    breakEvenMonthly,
    runwayDays,
    recentCashInflow,
    recentCashOutflow,
    otherCurrentLiabilities,
    ownerEquity,
    totalCurrentAssets,
    totalCurrentLiabilities,
    sevenDaySupplierPayables,
    sevenDayOperatingObligations,
    sevenDayObligationsTotal,
    conservativeExpectedInflows,
    projectedSevenDayCash,
    openingCashBalance,
    isProfitabilityProvisional,
    cogsRecorded,
  };
}
