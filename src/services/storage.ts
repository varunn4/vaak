import {
  BusinessProfile,
  Customer,
  Supplier,
  Transaction,
  LedgerEntry,
  NegotiationDraft,
} from '../types';
import {
  INITIAL_BUSINESS_PROFILE,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSACTIONS,
  INITIAL_LEDGER_ENTRIES,
} from '../data/initialData';

const STORAGE_KEYS = {
  PROFILE: 'vaak_business_profile_v1',
  CUSTOMERS: 'vaak_customers_v1',
  SUPPLIERS: 'vaak_suppliers_v1',
  TRANSACTIONS: 'vaak_transactions_v1',
  LEDGER: 'vaak_ledger_v1',
  NEGOTIATIONS: 'vaak_negotiations_v1',
  AUDIT_LOGS: 'vaak_audit_logs_v1',
  CONVERSATION: 'vaak_conversation_v1',
};

export class StorageService {
  private static isObject(item: unknown): item is Record<string, any> {
    return typeof item === 'object' && item !== null && !Array.isArray(item);
  }

  static getProfile(): BusinessProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (!data) return INITIAL_BUSINESS_PROFILE;
      const parsed = JSON.parse(data);
      if (
        this.isObject(parsed) &&
        typeof parsed.name === 'string' &&
        typeof parsed.tradeName === 'string' &&
        typeof parsed.openingCashBalance === 'number' &&
        !isNaN(parsed.openingCashBalance)
      ) {
        return {
          ...INITIAL_BUSINESS_PROFILE,
          ...parsed,
          sevenDayOperatingObligations: Array.isArray(parsed.sevenDayOperatingObligations)
            ? parsed.sevenDayOperatingObligations
            : INITIAL_BUSINESS_PROFILE.sevenDayOperatingObligations,
          openingOtherCurrentLiabilities: typeof parsed.openingOtherCurrentLiabilities === 'number'
            ? parsed.openingOtherCurrentLiabilities
            : INITIAL_BUSINESS_PROFILE.openingOtherCurrentLiabilities,
        };
      }
      return INITIAL_BUSINESS_PROFILE;
    } catch {
      return INITIAL_BUSINESS_PROFILE;
    }
  }

  static saveProfile(profile: BusinessProfile): void {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }

  static getCustomers(): Customer[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      if (!data) return INITIAL_CUSTOMERS;
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          c =>
            this.isObject(c) &&
            typeof c.id === 'string' &&
            typeof c.name === 'string' &&
            typeof c.outstandingBalance === 'number' &&
            !isNaN(c.outstandingBalance)
        );
        return valid.length > 0 ? (valid as Customer[]) : INITIAL_CUSTOMERS;
      }
      return INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  }

  static saveCustomers(customers: Customer[]): void {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }

  static getSuppliers(): Supplier[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
      if (!data) return INITIAL_SUPPLIERS;
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          s =>
            this.isObject(s) &&
            typeof s.id === 'string' &&
            typeof s.name === 'string' &&
            typeof s.outstandingPayable === 'number' &&
            !isNaN(s.outstandingPayable)
        );
        return valid.length > 0 ? (valid as Supplier[]) : INITIAL_SUPPLIERS;
      }
      return INITIAL_SUPPLIERS;
    } catch {
      return INITIAL_SUPPLIERS;
    }
  }

  static saveSuppliers(suppliers: Supplier[]): void {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }

  static getTransactions(): Transaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (!data) return INITIAL_TRANSACTIONS;
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          t =>
            this.isObject(t) &&
            typeof t.id === 'string' &&
            typeof t.type === 'string' &&
            typeof t.amount === 'number' &&
            !isNaN(t.amount)
        );
        return valid.length > 0 ? (valid as Transaction[]) : INITIAL_TRANSACTIONS;
      }
      return INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  }

  static saveTransactions(transactions: Transaction[]): void {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }

  static getLedger(): LedgerEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LEDGER);
      if (!data) return INITIAL_LEDGER_ENTRIES;
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          l =>
            this.isObject(l) &&
            typeof l.id === 'string' &&
            typeof l.debitAccount === 'string' &&
            typeof l.creditAccount === 'string' &&
            typeof l.amount === 'number' &&
            !isNaN(l.amount)
        );
        return valid.length > 0 ? (valid as LedgerEntry[]) : INITIAL_LEDGER_ENTRIES;
      }
      return INITIAL_LEDGER_ENTRIES;
    } catch {
      return INITIAL_LEDGER_ENTRIES;
    }
  }

  static saveLedger(ledger: LedgerEntry[]): void {
    localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(ledger));
  }

  static getNegotiations(): NegotiationDraft[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NEGOTIATIONS);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static saveNegotiations(drafts: NegotiationDraft[]): void {
    localStorage.setItem(STORAGE_KEYS.NEGOTIATIONS, JSON.stringify(drafts));
  }

  static getAuditLogs(): any[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static saveAuditLogs(logs: any[]): void {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
  }

  static getConversation(): any[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONVERSATION);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static saveConversation(history: any[]): void {
    localStorage.setItem(STORAGE_KEYS.CONVERSATION, JSON.stringify(history));
  }

  static resetToDemoData(): void {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(INITIAL_BUSINESS_PROFILE));
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(INITIAL_SUPPLIERS));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(INITIAL_LEDGER_ENTRIES));
    localStorage.removeItem(STORAGE_KEYS.NEGOTIATIONS);
    localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
    localStorage.removeItem(STORAGE_KEYS.CONVERSATION);
  }
}
