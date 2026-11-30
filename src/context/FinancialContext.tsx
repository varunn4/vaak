import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import {
  BusinessProfile,
  Customer,
  Supplier,
  Transaction,
  LedgerEntry,
  FinancialMetrics,
  RiskAlert,
  RecommendedAction,
  AuditLogEntry,
  ConversationTurn,
} from '../types';
import { StorageService } from '../services/storage';
import {
  generateLedgerEntriesForTransaction,
  deriveFinancialMetrics,
} from '../services/accountingEngine';
import {
  evaluateRiskAlerts,
  getRecommendedActions,
  formatINR,
} from '../services/financeEngine';

interface FinancialContextType {
  profile: BusinessProfile;
  updateProfile: (updated: Partial<BusinessProfile>) => void;
  customers: Customer[];
  suppliers: Supplier[];
  transactions: Transaction[];
  ledger: LedgerEntry[];
  metrics: FinancialMetrics;
  alerts: RiskAlert[];
  recommendedActions: RecommendedAction[];
  auditLogs: AuditLogEntry[];
  logAuditEvent: (event: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  conversationHistory: ConversationTurn[];
  updateConversationHistory: (history: ConversationTurn[] | ((prev: ConversationTurn[]) => ConversationTurn[])) => void;
  recordTransaction: (
    txData: Omit<Transaction, 'id' | 'createdAt'>
  ) => { success: boolean; error?: string; transaction?: Transaction };
  activeTab: string;
  setActiveTab: (tab: string) => void;
  twinInitialOffer: {
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    upfrontAmount?: number;
  } | null;
  setTwinInitialOffer: (offer: {
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    upfrontAmount?: number;
  } | null) => void;
  negotiationInitialData: {
    supplierId?: string;
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    proposedUpfront?: number;
    isRestructureExisting?: boolean;
  } | null;
  setNegotiationInitialData: (data: {
    supplierId?: string;
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    proposedUpfront?: number;
    isRestructureExisting?: boolean;
  } | null) => void;
  resetDemoData: () => void;
  showVoiceModal: boolean;
  setShowVoiceModal: (show: boolean) => void;
  selectedInvoiceTx: Transaction | null;
  setSelectedInvoiceTx: (tx: Transaction | null) => void;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

export const FinancialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<BusinessProfile>(() => StorageService.getProfile());
  const [customers, setCustomers] = useState<Customer[]>(() => StorageService.getCustomers());
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => StorageService.getSuppliers());
  const [transactions, setTransactions] = useState<Transaction[]>(() => StorageService.getTransactions());
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => StorageService.getLedger());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => StorageService.getAuditLogs());
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>(() => StorageService.getConversation());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [twinInitialOffer, setTwinInitialOffer] = useState<{
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    upfrontAmount?: number;
  } | null>(null);
  const [negotiationInitialData, setNegotiationInitialData] = useState<{
    supplierId?: string;
    supplierName?: string;
    quoteAmount?: number;
    discountPercent?: number;
    proposedUpfront?: number;
    isRestructureExisting?: boolean;
  } | null>(null);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [selectedInvoiceTx, setSelectedInvoiceTx] = useState<Transaction | null>(null);

  // Dynamically calculate metrics from the single source of truth
  const metrics = useMemo(() => {
    return deriveFinancialMetrics(ledger, customers, suppliers, profile);
  }, [ledger, customers, suppliers, profile]);

  // Risk alerts dynamically computed
  const alerts = useMemo(() => {
    return evaluateRiskAlerts(metrics, customers, suppliers, profile.preferredLanguage);
  }, [metrics, customers, suppliers, profile.preferredLanguage]);

  // Recommended actions dynamically computed
  const recommendedActions = useMemo(() => {
    return getRecommendedActions(metrics, suppliers, customers, profile.preferredLanguage);
  }, [metrics, suppliers, customers, profile.preferredLanguage]);

  // Update profile
  const updateProfile = useCallback((updated: Partial<BusinessProfile>) => {
    setProfile(prev => {
      const next = { ...prev, ...updated };
      StorageService.saveProfile(next);
      return next;
    });
  }, []);

  // Update & persist conversation history
  const updateConversationHistory = useCallback((updater: ConversationTurn[] | ((prev: ConversationTurn[]) => ConversationTurn[])) => {
    setConversationHistory(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      StorageService.saveConversation(next);
      return next;
    });
  }, []);

  // Log audit event
  const logAuditEvent = useCallback((event: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    const entry: AuditLogEntry = {
      ...event,
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs(prev => {
      const next = [entry, ...prev];
      StorageService.saveAuditLogs(next);
      return next;
    });
  }, []);

  // Record a transaction with action-based idempotency, double-entry balancing and safety verification
  const recordTransaction = useCallback(
    (txData: Omit<Transaction, 'id' | 'createdAt'>) => {
      // 1. Unique Action-Based Idempotency Check: prevent duplicate double-click submissions with same action token
      if (txData.idempotencyKey) {
        const isDuplicateKey = transactions.some(t => t.idempotencyKey === txData.idempotencyKey);
        if (isDuplicateKey) {
          logAuditEvent({
            action: 'TRANSACTION_REJECTED',
            details: `Action-based idempotency block: action token ${txData.idempotencyKey} already executed and posted.`,
            idempotencyKey: txData.idempotencyKey,
            status: 'BLOCKED_DUPLICATE',
          });
          return {
            success: false,
            error: `Action already executed (Action Token: ${txData.idempotencyKey}). Prevented duplicate entry.`,
          };
        }
      }

      // 2. Subledger Integrity Verification: Validate counterparties and guard against overpayment corruption
      if (txData.type === 'CUSTOMER_COLLECTION') {
        const matchedCust = customers.find(
          c => c.name.toLowerCase().trim() === txData.counterparty.toLowerCase().trim()
        );
        if (!matchedCust) {
          return {
            success: false,
            error: `Customer '${txData.counterparty}' does not exist in receivables subledger. Cannot record collection for unknown counterparty.`,
          };
        }
        if (txData.amount > matchedCust.outstandingBalance) {
          return {
            success: false,
            error: `Collection amount of ${formatINR(txData.amount)} exceeds ${matchedCust.name}'s outstanding receivable of ${formatINR(matchedCust.outstandingBalance)}. Overpayments cannot be posted to trade receivables.`,
          };
        }
      }

      if (txData.type === 'SUPPLIER_PAYMENT') {
        const matchedSupp = suppliers.find(
          s => s.name.toLowerCase().trim() === txData.counterparty.toLowerCase().trim()
        );
        if (!matchedSupp) {
          return {
            success: false,
            error: `Supplier '${txData.counterparty}' does not exist in payables subledger. Cannot record payment for unknown counterparty.`,
          };
        }
        if (txData.amount > matchedSupp.outstandingBalance) {
          return {
            success: false,
            error: `Payment amount of ${formatINR(txData.amount)} exceeds ${matchedSupp.name}'s outstanding payable of ${formatINR(matchedSupp.outstandingBalance)}. Overpayments cannot be posted to trade payables.`,
          };
        }
      }

      const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const seq = transactions.length + 1;
      const actionKey = txData.idempotencyKey || `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const newTx: Transaction = {
        ...txData,
        id,
        idempotencyKey: actionKey,
        createdAt: new Date().toISOString(),
        invoiceNumber:
          txData.invoiceNumber ||
          `INV-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`,
      };

      // 3. Generate balanced double-entry ledger entries
      const newLedgerEntries = generateLedgerEntriesForTransaction(newTx);

      // Verify double-entry equality
      const totalDebits = newLedgerEntries.reduce((s, e) => s + e.debit, 0);
      const totalCredits = newLedgerEntries.reduce((s, e) => s + e.credit, 0);
      if (totalDebits !== totalCredits) {
        return {
          success: false,
          error: 'Accounting Error: Debits and credits are not equal. Transaction aborted.',
        };
      }

      // 4. Update counterparty customer / supplier state & subledgers
      const updatedCustomers = [...customers];
      const updatedSuppliers = [...suppliers];
      const updatedProfile = { ...profile };
      let profileModified = false;

      if (newTx.type === 'CREDIT_SALE') {
        const existingIdx = updatedCustomers.findIndex(
          c => c.name.toLowerCase().trim() === newTx.counterparty.toLowerCase().trim()
        );
        if (existingIdx >= 0) {
          updatedCustomers[existingIdx] = {
            ...updatedCustomers[existingIdx],
            totalBilled: updatedCustomers[existingIdx].totalBilled + newTx.amount,
            outstandingBalance: updatedCustomers[existingIdx].outstandingBalance + newTx.amount,
          };
        } else {
          updatedCustomers.push({
            id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: newTx.counterparty,
            phone: '+91 98400 00000',
            city: 'Chennai',
            totalBilled: newTx.amount,
            totalPaid: 0,
            outstandingBalance: newTx.amount,
            creditLimit: 50000,
            daysOverdue: 0,
          });
        }
      } else if (newTx.type === 'CUSTOMER_COLLECTION') {
        const existingIdx = updatedCustomers.findIndex(
          c => c.name.toLowerCase().trim() === newTx.counterparty.toLowerCase().trim()
        );
        if (existingIdx >= 0) {
          updatedCustomers[existingIdx] = {
            ...updatedCustomers[existingIdx],
            totalPaid: updatedCustomers[existingIdx].totalPaid + newTx.amount,
            outstandingBalance: Math.max(0, updatedCustomers[existingIdx].outstandingBalance - newTx.amount),
          };
        } else {
          updatedCustomers.push({
            id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: newTx.counterparty,
            phone: '+91 98400 00000',
            city: 'Chennai',
            totalBilled: newTx.amount,
            totalPaid: newTx.amount,
            outstandingBalance: 0,
            creditLimit: 50000,
            daysOverdue: 0,
          });
        }
      } else if (
        (newTx.type === 'PURCHASE' || newTx.type === 'INVENTORY_PURCHASE') &&
        newTx.paymentStatus !== 'PAID'
      ) {
        const existingIdx = updatedSuppliers.findIndex(
          s => s.name.toLowerCase().trim() === newTx.counterparty.toLowerCase().trim()
        );
        const dueWithin = newTx.dueDate
          ? Math.max(0, Math.ceil((new Date(newTx.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 15;
        const isDue7 = dueWithin <= 7;

        if (existingIdx >= 0) {
          const currentSupp = updatedSuppliers[existingIdx];
          updatedSuppliers[existingIdx] = {
            ...currentSupp,
            totalPurchased: currentSupp.totalPurchased + newTx.amount,
            outstandingBalance: currentSupp.outstandingBalance + newTx.amount,
            dueWithinDays: Math.min(currentSupp.dueWithinDays, dueWithin),
            amountDueWithin7Days: (currentSupp.amountDueWithin7Days || 0) + (isDue7 ? newTx.amount : 0),
          };
        } else {
          updatedSuppliers.push({
            id: `supp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: newTx.counterparty,
            phone: '+91 94400 00000',
            city: 'Tamil Nadu',
            totalPurchased: newTx.amount,
            totalPaid: 0,
            outstandingBalance: newTx.amount,
            dueWithinDays: dueWithin,
            nextPaymentDate: newTx.dueDate || new Date(Date.now() + dueWithin * 86400000).toISOString().split('T')[0],
            amountDueWithin7Days: isDue7 ? newTx.amount : 0,
          });
        }
      } else if (newTx.type === 'SUPPLIER_PAYMENT') {
        const existingIdx = updatedSuppliers.findIndex(
          s => s.name.toLowerCase().trim() === newTx.counterparty.toLowerCase().trim()
        );
        if (existingIdx >= 0) {
          const currentSupp = updatedSuppliers[existingIdx];
          const nextOutstanding = Math.max(0, currentSupp.outstandingBalance - newTx.amount);
          const nextDue7 =
            typeof currentSupp.amountDueWithin7Days === 'number'
              ? Math.max(0, Math.min(nextOutstanding, currentSupp.amountDueWithin7Days - newTx.amount))
              : undefined;
          updatedSuppliers[existingIdx] = {
            ...currentSupp,
            totalPaid: currentSupp.totalPaid + newTx.amount,
            outstandingBalance: nextOutstanding,
            ...(nextDue7 !== undefined ? { amountDueWithin7Days: nextDue7 } : {}),
          };
        } else {
          updatedSuppliers.push({
            id: `supp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: newTx.counterparty,
            phone: '+91 94400 00000',
            city: 'Tamil Nadu',
            totalPurchased: newTx.amount,
            totalPaid: newTx.amount,
            outstandingBalance: 0,
            dueWithinDays: 30,
            nextPaymentDate: new Date().toISOString().split('T')[0],
            amountDueWithin7Days: 0,
          });
        }
      } else if (newTx.type === 'LIABILITY_PAYMENT') {
        // Settle accrued operating expenses (Other Current Liabilities)
        if (updatedProfile.sevenDayOperatingObligations && updatedProfile.sevenDayOperatingObligations.length > 0) {
          const oblIdx = updatedProfile.sevenDayOperatingObligations.findIndex(
            o =>
              o.label.toLowerCase().includes(newTx.counterparty.toLowerCase()) ||
              newTx.description.toLowerCase().includes(o.label.toLowerCase()) ||
              newTx.counterparty.toLowerCase().includes('wage') ||
              newTx.counterparty.toLowerCase().includes('rent') ||
              newTx.counterparty.toLowerCase().includes('godown')
          );
          if (oblIdx >= 0) {
            const obl = updatedProfile.sevenDayOperatingObligations[oblIdx];
            const remaining = Math.max(0, obl.amount - newTx.amount);
            if (remaining === 0) {
              updatedProfile.sevenDayOperatingObligations = updatedProfile.sevenDayOperatingObligations.filter((_, i) => i !== oblIdx);
            } else {
              updatedProfile.sevenDayOperatingObligations[oblIdx] = {
                ...obl,
                amount: remaining,
              };
            }
            profileModified = true;
          }
        }
        if (updatedProfile.openingOtherCurrentLiabilities) {
          updatedProfile.openingOtherCurrentLiabilities = Math.max(
            0,
            updatedProfile.openingOtherCurrentLiabilities - newTx.amount
          );
          profileModified = true;
        }
      } else if (newTx.type === 'EXPENSE' && newTx.paymentStatus !== 'PAID') {
        // Accrued operating expense recognized as Other Current Liabilities
        const dueDays = newTx.dueDate
          ? Math.max(0, Math.ceil((new Date(newTx.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 7;
        const newObl = {
          id: `obl-${Date.now()}`,
          label: `${newTx.counterparty} (${newTx.category})`,
          category: 'Other Current Liabilities',
          amount: newTx.amount,
          dueWithinDays: dueDays,
          nextPaymentDate: newTx.dueDate || new Date(Date.now() + dueDays * 86400000).toISOString().split('T')[0],
        };
        updatedProfile.sevenDayOperatingObligations = [
          ...(updatedProfile.sevenDayOperatingObligations || []),
          newObl,
        ];
        profileModified = true;
      }

      if (profileModified) {
        setProfile(updatedProfile);
        StorageService.saveProfile(updatedProfile);
      }

      // 5. Update states & persist
      const updatedTx = [newTx, ...transactions];
      const updatedLedger = [...ledger, ...newLedgerEntries];

      setTransactions(updatedTx);
      setLedger(updatedLedger);
      setCustomers(updatedCustomers);
      setSuppliers(updatedSuppliers);

      StorageService.saveTransactions(updatedTx);
      StorageService.saveLedger(updatedLedger);
      StorageService.saveCustomers(updatedCustomers);
      StorageService.saveSuppliers(updatedSuppliers);

      // Audit log entry
      logAuditEvent({
        action: 'TRANSACTION_POSTED',
        details: `Posted ${newTx.type} of ₹${newTx.amount} for ${newTx.counterparty}. Balanced ledger entries created.`,
        idempotencyKey: newTx.idempotencyKey,
        status: 'SUCCESS',
      });

      return { success: true, transaction: newTx };
    },
    [transactions, ledger, customers, suppliers, logAuditEvent]
  );

  const resetDemoData = useCallback(() => {
    StorageService.resetToDemoData();
    setProfile(StorageService.getProfile());
    setCustomers(StorageService.getCustomers());
    setSuppliers(StorageService.getSuppliers());
    setTransactions(StorageService.getTransactions());
    setLedger(StorageService.getLedger());
    setAuditLogs([]);
    setConversationHistory([]);
  }, []);

  return (
    <FinancialContext.Provider
      value={{
        profile,
        updateProfile,
        customers,
        suppliers,
        transactions,
        ledger,
        metrics,
        alerts,
        recommendedActions,
        auditLogs,
        logAuditEvent,
        conversationHistory,
        updateConversationHistory,
        recordTransaction,
        activeTab,
        setActiveTab,
        twinInitialOffer,
        setTwinInitialOffer,
        negotiationInitialData,
        setNegotiationInitialData,
        resetDemoData,
        showVoiceModal,
        setShowVoiceModal,
        selectedInvoiceTx,
        setSelectedInvoiceTx,
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinancial = () => {
  const context = useContext(FinancialContext);
  if (!context) {
    throw new Error('useFinancial must be used within a FinancialProvider');
  }
  return context;
};
