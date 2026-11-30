import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  BookOpen,
  Users,
  Building2,
  FileText,
  DollarSign,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Scale,
  ArrowRight,
} from 'lucide-react';
import { formatINR } from '../services/financeEngine';
import { getSupplierDueWithin7Days } from '../services/accountingEngine';
import { getTranslations } from '../services/i18n';

export const Accounting: React.FC = () => {
  const {
    profile,
    ledger,
    customers,
    suppliers,
    metrics,
    recordTransaction,
    auditLogs,
  } = useFinancial();

  const tr = getTranslations(profile.preferredLanguage);

  const [activeSubTab, setActiveSubTab] = useState<
    'ledger' | 'customers' | 'suppliers' | 'balancesheet' | 'pnl' | 'audit'
  >('ledger');

  // Customer collection form state
  const [collectionCustomer, setCollectionCustomer] = useState(customers[0]?.name || '');
  const [collectionAmount, setCollectionAmount] = useState<number>(0);
  const [collectionStatus, setCollectionStatus] = useState<string | null>(null);

  // Supplier payment form state
  const [paymentSupplier, setPaymentSupplier] = useState(suppliers[0]?.name || '');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  // Calculate total debits & credits to verify double-entry balance
  const totalDebits = ledger.reduce((sum, e) => sum + e.debit, 0);
  const totalCredits = ledger.reduce((sum, e) => sum + e.credit, 0);
  const isBalanced = totalDebits === totalCredits;

  const handleRecordCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (collectionAmount <= 0) return;

    const res = recordTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'CUSTOMER_COLLECTION',
      amount: collectionAmount,
      counterparty: collectionCustomer,
      description: `Settlement received from ${collectionCustomer}`,
      category: 'Receivable Collection',
      paymentStatus: 'PAID',
    });

    if (res.success) {
      setCollectionStatus(`Success: Collected ${formatINR(collectionAmount)} from ${collectionCustomer}.`);
      setCollectionAmount(0);
      setTimeout(() => setCollectionStatus(null), 4000);
    } else {
      setCollectionStatus(res.error || 'Failed to record collection');
    }
  };

  const handleRecordSupplierPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentAmount <= 0) return;

    const res = recordTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'SUPPLIER_PAYMENT',
      amount: paymentAmount,
      counterparty: paymentSupplier,
      description: `Payment settled to supplier ${paymentSupplier}`,
      category: 'Supplier Settlement',
      paymentStatus: 'PAID',
    });

    if (res.success) {
      setPaymentStatus(`Success: Paid ${formatINR(paymentAmount)} to ${paymentSupplier}.`);
      setPaymentAmount(0);
      setTimeout(() => setPaymentStatus(null), 4000);
    } else {
      setPaymentStatus(res.error || 'Failed to record payment');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header with double-entry balance badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-ivory-border shadow-sm">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <BookOpen className="w-5 h-5 text-indigo-royal" />
            <h1 className="text-xl sm:text-2xl font-black text-indigo-deep">
              {tr.accPageTitle}
            </h1>
          </div>
          <p className="text-xs text-indigo-deep/60">
            {tr.accPageSubtitle}
          </p>
        </div>

        {/* Audit Verification Badge */}
        <div
          className={`flex items-center space-x-2.5 px-4 py-2 rounded-2xl border ${
            isBalanced
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <Scale className={`w-5 h-5 ${isBalanced ? 'text-financial-gain' : 'text-financial-loss'}`} />
          <div className="text-xs">
            <div className={`font-bold flex items-center space-x-1 ${isBalanced ? 'text-emerald-900' : 'text-red-900'}`}>
              <span>{isBalanced ? tr.balancedBadge : tr.imbalanceBadge}</span>
              {isBalanced ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-financial-gain inline" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-financial-loss inline" />
              )}
            </div>
            <div className={`text-[10px] font-mono tabular-nums ${isBalanced ? 'text-emerald-700' : 'text-red-700'}`}>
              Debits: {formatINR(totalDebits)} = Credits: {formatINR(totalCredits)}
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex space-x-2 border-b border-ivory-border pb-2 overflow-x-auto">
        {[
          {
            id: 'ledger',
            label:
              profile.preferredLanguage === 'ta'
                ? 'பொது பேரேடு (General Ledger)'
                : 'General Ledger',
          },
          {
            id: 'customers',
            label:
              profile.preferredLanguage === 'ta'
                ? 'வாடிக்கையாளர் வரவு பேரேடு (AR)'
                : 'Customer Receivables Ledger',
          },
          {
            id: 'suppliers',
            label:
              profile.preferredLanguage === 'ta'
                ? 'சப்ளையர் பற்று பேரேடு (AP)'
                : 'Supplier Payables Ledger',
          },
          {
            id: 'balancesheet',
            label:
              profile.preferredLanguage === 'ta'
                ? 'இருப்புநிலைக் குறிப்பு (Balance Sheet)'
                : 'Balance Sheet',
          },
          {
            id: 'pnl',
            label:
              profile.preferredLanguage === 'ta'
                ? 'லாப நஷ்டக் கணக்கு (P&L)'
                : 'Profit & Loss (P&L)',
          },
          {
            id: 'audit',
            label:
              profile.preferredLanguage === 'ta'
                ? 'தணிக்கைப் பதிவு (Audit Trail)'
                : 'Audit Trail & Event Log',
          },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === tab.id
                ? 'bg-indigo-deep text-white shadow-sm'
                : 'bg-white text-indigo-deep/70 hover:bg-ivory-muted'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* VIEW 1: GENERAL LEDGER */}
      {activeSubTab === 'ledger' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-indigo-deep">Double-Entry General Ledger</h3>
              <p className="text-xs text-indigo-deep/60">Chronological journal entries</p>
            </div>
            <span className="text-xs font-mono font-semibold text-indigo-royal bg-lavender-soft/40 px-3 py-1 rounded-lg">
              {ledger.length} Posted Entries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-ivory-border text-indigo-deep/60 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Account Title</th>
                  <th className="py-2.5 px-3">Journal Description</th>
                  <th className="py-2.5 px-3 text-right">Debit (Dr)</th>
                  <th className="py-2.5 px-3 text-right">Credit (Cr)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border font-mono">
                {ledger.map((entry, idx) => (
                  <tr key={entry.id || idx} className="hover:bg-ivory-warm/60">
                    <td className="py-2.5 px-3 text-indigo-deep/70 font-sans">{entry.date}</td>
                    <td className="py-2.5 px-3 font-sans font-bold text-indigo-deep">{entry.account}</td>
                    <td className="py-2.5 px-3 font-sans text-indigo-deep/80">{entry.description}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-financial-gain">
                      {entry.debit > 0 ? formatINR(entry.debit) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-indigo-royal">
                      {entry.credit > 0 ? formatINR(entry.credit) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-indigo-deep font-bold font-mono text-xs">
                  <td colSpan={3} className="py-3 px-3 text-right uppercase text-indigo-deep font-sans">
                    Total Balanced Sum:
                  </td>
                  <td className="py-3 px-3 text-right text-financial-gain">{formatINR(totalDebits)}</td>
                  <td className="py-3 px-3 text-right text-indigo-royal">{formatINR(totalCredits)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: CUSTOMER LEDGER & COLLECTIONS */}
      {activeSubTab === 'customers' && (
        <div className="space-y-6">
          {/* Quick Collection Entry Form */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
            <h3 className="font-bold text-sm text-indigo-deep mb-2 flex items-center space-x-2">
              <PlusCircle className="w-4 h-4 text-financial-gain" />
              <span>Record Customer Cash Collection (கடன் வசூல்)</span>
            </h3>
            
            <form onSubmit={handleRecordCollection} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-indigo-deep/60 block mb-1">Customer</label>
                <select
                  value={collectionCustomer}
                  onChange={e => setCollectionCustomer(e.target.value)}
                  className="w-full text-xs font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.name}>
                      {c.name} (Due: {formatINR(c.outstandingBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-indigo-deep/60 block mb-1">Amount Collected</label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={collectionAmount || ''}
                  onChange={e => setCollectionAmount(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-9 rounded-xl bg-financial-gain hover:bg-emerald-600 text-white font-bold text-xs shadow transition-all"
                >
                  Record & Settle Receivable
                </button>
              </div>
            </form>

            {collectionStatus && (
              <p className="mt-2 text-xs font-medium text-emerald-700">{collectionStatus}</p>
            )}
          </div>

          {/* Customers Table */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
            <h3 className="font-bold text-sm sm:text-base text-indigo-deep mb-3">Customer Receivables Register</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-ivory-border text-indigo-deep/60 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">City / Area</th>
                    <th className="py-2.5 px-3 text-right">Total Billed</th>
                    <th className="py-2.5 px-3 text-right">Total Collected</th>
                    <th className="py-2.5 px-3 text-right">Outstanding Due</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border">
                  {customers.map(c => (
                    <tr key={c.id} className="hover:bg-ivory-warm/60">
                      <td className="py-3 px-3 font-bold text-indigo-deep">{c.name}</td>
                      <td className="py-3 px-3 text-indigo-deep/70">{c.city}</td>
                      <td className="py-3 px-3 text-right font-mono font-medium">{formatINR(c.totalBilled)}</td>
                      <td className="py-3 px-3 text-right font-mono font-medium text-emerald-600">{formatINR(c.totalPaid)}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-indigo-deep">
                        {formatINR(c.outstandingBalance)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            c.outstandingBalance === 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {c.outstandingBalance === 0 ? 'Settled' : `${c.daysOverdue}d Overdue`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SUPPLIERS LEDGER & PAYMENTS */}
      {activeSubTab === 'suppliers' && (
        <div className="space-y-6">
          {/* Quick Supplier Payment Form */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
            <h3 className="font-bold text-sm text-indigo-deep mb-2 flex items-center space-x-2">
              <PlusCircle className="w-4 h-4 text-indigo-royal" />
              <span>Record Supplier Payment (சப்ளையர் பட்டுவாடா)</span>
            </h3>

            <form onSubmit={handleRecordSupplierPayment} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-indigo-deep/60 block mb-1">Supplier</label>
                <select
                  value={paymentSupplier}
                  onChange={e => setPaymentSupplier(e.target.value)}
                  className="w-full text-xs font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} (Due: {formatINR(s.outstandingBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-indigo-deep/60 block mb-1">Amount Paid</label>
                <input
                  type="number"
                  placeholder="e.g. 3000"
                  value={paymentAmount || ''}
                  onChange={e => setPaymentAmount(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-9 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow transition-all"
                >
                  Post Payment & Debit AP
                </button>
              </div>
            </form>

            {paymentStatus && (
              <p className="mt-2 text-xs font-medium text-emerald-700">{paymentStatus}</p>
            )}
          </div>

          {/* Suppliers Table */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
            <h3 className="font-bold text-sm sm:text-base text-indigo-deep mb-3">Supplier Accounts Payable Register</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-ivory-border text-indigo-deep/60 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Supplier</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3 text-right">Total Purchased</th>
                    <th className="py-2.5 px-3 text-right">Total Settled</th>
                    <th className="py-2.5 px-3 text-right">Due Within 7 Days</th>
                    <th className="py-2.5 px-3 text-right">Total Payable</th>
                    <th className="py-2.5 px-3 text-center">Next Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border">
                  {suppliers.map(s => {
                    const due7 = getSupplierDueWithin7Days(s);
                    return (
                      <tr key={s.id} className="hover:bg-ivory-warm/60">
                        <td className="py-3 px-3 font-bold text-indigo-deep">{s.name}</td>
                        <td className="py-3 px-3 text-indigo-deep/70">{s.city}</td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-medium">{formatINR(s.totalPurchased)}</td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-indigo-royal">{formatINR(s.totalPaid)}</td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-financial-loss">
                          {due7 > 0 ? formatINR(due7) : '₹0'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-financial-warning">
                          {formatINR(s.outstandingBalance)}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-indigo-deep/80">
                          {s.outstandingBalance > 0 ? `${s.dueWithinDays} days` : 'Cleared'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: BALANCE SHEET (Derived strictly from live shared records) */}
      {activeSubTab === 'balancesheet' && (() => {
        const otherCurrentLiabilities = metrics.otherCurrentLiabilities ?? 0;
        const totalAssets =
          metrics.totalCurrentAssets ??
          metrics.cashBalance + metrics.accountsReceivable + metrics.inventoryValue;
        const totalCurrentLiabilities =
          metrics.totalCurrentLiabilities ??
          metrics.accountsPayable + otherCurrentLiabilities;
        const openingOwnerEquity =
          metrics.ownerEquity ??
          totalAssets - totalCurrentLiabilities - metrics.netProfit;
        const totalEquity = openingOwnerEquity + metrics.netProfit;
        const totalLiabilitiesAndEquity = totalCurrentLiabilities + totalEquity;

        return (
          <div className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm max-w-4xl mx-auto">
            <div className="text-center border-b border-ivory-border pb-4 mb-6">
              <h2 className="text-xl font-black text-indigo-deep">
                {metrics.isProfitabilityProvisional ? 'Provisional Balance Sheet' : 'Balance Sheet'}
              </h2>
              <p className="text-xs text-indigo-deep/60">
                {profile.name}, {profile.city} • Derived from double-entry ledger • All figures in INR (₹)
              </p>
            </div>

            {metrics.isProfitabilityProvisional && (
              <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Provisional equity notice:</strong> Current period profit includes sales without recorded Cost of Goods Sold (COGS). Inventory and equity will adjust once COGS is posted.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Current Assets */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-royal border-b border-ivory-border pb-2">
                  Assets (சொத்துகள்)
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1">
                    <span>Cash &amp; Bank Balances:</span>
                    <span className="font-mono tabular-nums font-bold">{formatINR(metrics.cashBalance)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Trade Receivables (Customer dues):</span>
                    <span className="font-mono tabular-nums font-bold">
                      {formatINR(metrics.accountsReceivable)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Inventory (Cotton, Silk &amp; Garments):</span>
                    <span className="font-mono tabular-nums font-bold">{formatINR(metrics.inventoryValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-t-2 border-indigo-deep font-bold text-sm text-financial-gain">
                    <span>Total Assets:</span>
                    <span className="font-mono tabular-nums">{formatINR(totalAssets)}</span>
                  </div>
                </div>
              </div>

              {/* Liabilities & Equity */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-royal border-b border-ivory-border pb-2">
                  Liabilities &amp; Equity (பொறுப்புகள்)
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1">
                    <span>Trade Payables (Suppliers):</span>
                    <span className="font-mono tabular-nums font-bold text-financial-warning">
                      {formatINR(metrics.accountsPayable)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Other Current Liabilities:</span>
                    <span className="font-mono tabular-nums font-bold text-financial-warning">
                      {formatINR(otherCurrentLiabilities)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-t border-ivory-border pt-1.5 font-semibold">
                    <span>Total Current Liabilities:</span>
                    <span className="font-mono tabular-nums">{formatINR(totalCurrentLiabilities)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Owner&apos;s Equity (Opening Capital):</span>
                    <span className="font-mono tabular-nums font-bold text-indigo-deep">
                      {formatINR(openingOwnerEquity)}
                    </span>
                  </div>
                  {metrics.netProfit !== 0 && (
                    <div className="flex justify-between py-1">
                      <span>
                        Current Period Net Profit{metrics.isProfitabilityProvisional ? ' (Provisional)' : ''}:
                      </span>
                      <span className="font-mono tabular-nums font-bold text-financial-gain">
                        {formatINR(metrics.netProfit)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 border-t-2 border-indigo-deep font-bold text-sm text-indigo-deep">
                    <span>Total Liabilities &amp; Equity:</span>
                    <span className="font-mono tabular-nums">{formatINR(totalLiabilitiesAndEquity)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-ivory-border flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-deep/75">
              <span>
                Working Capital (Current Assets − Current Liabilities):{' '}
                <strong className="font-mono tabular-nums text-indigo-deep">
                  {formatINR(metrics.workingCapital)}
                </strong>
              </span>
              <span className="font-semibold text-financial-gain">
                {totalAssets === totalLiabilitiesAndEquity ? 'Balanced (Assets = Liabilities + Equity)' : 'Check Ledger'}
              </span>
            </div>
          </div>
        );
      })()}

      {/* VIEW 5: P&L STATEMENT (Derived strictly from live shared records; never fabricates COGS or history) */}
      {activeSubTab === 'pnl' && (
        <div className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm max-w-3xl mx-auto">
          <div className="text-center border-b border-ivory-border pb-4 mb-6">
            <h2 className="text-xl font-black text-indigo-deep">
              {metrics.isProfitabilityProvisional
                ? 'Provisional Statement of Profit & Loss'
                : 'Statement of Profit & Loss'}
            </h2>
            <p className="text-xs text-indigo-deep/60">
              {profile.name} • Derived strictly from posted period ledger entries
            </p>
          </div>

          {metrics.totalRevenue === 0 && metrics.totalExpenses === 0 ? (
            <div className="p-6 rounded-2xl bg-ivory-warm border border-ivory-border text-center space-y-1.5">
              <p className="text-sm font-bold text-indigo-deep">
                No period revenue or expenses posted yet
              </p>
              <p className="text-xs text-indigo-deep/65 max-w-md mx-auto">
                Your opening balance sheet is reconciled ({formatINR(metrics.totalCurrentAssets ?? 362000)} total assets). Record sales, COGS, or expenses to populate this Profit &amp; Loss statement without fabricated history.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {metrics.isProfitabilityProvisional && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                  <strong>Provisional Profitability Notice:</strong> Cost of Goods Sold (COGS) has not been recorded for posted sales. Missing inventory costs are not assumed to be ₹0; actual gross and net profit will be lower once COGS is recorded.
                </div>
              )}

              <div className="flex justify-between py-1.5 border-b border-ivory-border">
                <span className="font-semibold text-indigo-deep">Sales &amp; Operating Revenue:</span>
                <span className="font-mono tabular-nums font-bold">{formatINR(metrics.totalRevenue)}</span>
              </div>
              <div className="flex justify-between py-1.5 text-indigo-deep/70">
                <span>Less: Cost of Goods Sold (COGS):</span>
                {metrics.cogsRecorded ? (
                  <span className="font-mono tabular-nums text-financial-loss">
                    -{formatINR(metrics.cogs)}
                  </span>
                ) : (
                  <span className="font-semibold text-amber-700">
                    Not recorded (Provisional — not assumed ₹0)
                  </span>
                )}
              </div>
              <div className="flex justify-between py-2 font-bold bg-lavender-soft/30 px-3 rounded-xl text-indigo-deep">
                <span>
                  {metrics.isProfitabilityProvisional
                    ? 'Provisional Gross Profit (தற்காலிக மொத்த லாபம்):'
                    : 'Gross Profit (மொத்த லாபம்):'}
                </span>
                <span className="font-mono tabular-nums text-financial-gain">
                  {formatINR(metrics.grossProfit)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 text-indigo-deep/70">
                <span>Less: Recorded Operating Expenses:</span>
                <span className="font-mono tabular-nums text-financial-loss">
                  {metrics.totalExpenses > 0 ? `-${formatINR(metrics.totalExpenses)}` : '₹0'}
                </span>
              </div>
              <div className="flex justify-between py-2.5 border-t-2 border-indigo-deep font-black text-sm text-indigo-deep bg-ivory-warm px-3 rounded-xl mt-4">
                <span>
                  {metrics.isProfitabilityProvisional
                    ? 'Provisional Net Profit (தற்காலிக நிகர லாபம்):'
                    : 'Net Profit (நிகர லாபம்):'}
                </span>
                <span className="font-mono tabular-nums text-base text-financial-gain">
                  {formatINR(metrics.netProfit)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 6: AUDIT TRAIL & IMMUTABLE EVENT LOG */}
      {activeSubTab === 'audit' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-indigo-deep">
                {profile.preferredLanguage === 'ta'
                  ? 'கணக்கு தணிக்கை பதிவு & நிகழ்வு வரலாறு'
                  : 'Immutable Audit Trail & Event Logs'}
              </h3>
              <p className="text-xs text-indigo-deep/60">
                {profile.preferredLanguage === 'ta'
                  ? 'பதிவு செய்யப்பட்ட அனைத்து நிதி பரிவர்த்தனைகள், ரத்து செய்யப்பட்டவை மற்றும் தடுக்கப்பட்ட நகல்கள்'
                  : 'Tamper-evident record of posted transactions, rapid double-click debounces, and cancelled actions'}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-indigo-royal bg-lavender-soft/40 px-3 py-1 rounded-lg">
              {auditLogs.length} Logged Events
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-ivory-border text-indigo-deep/60 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Action Event</th>
                  <th className="py-2.5 px-3">Details & Description</th>
                  <th className="py-2.5 px-3">Idempotency Key</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-indigo-deep/50">
                      No audit events recorded yet. Post a transaction or cancel a voice action to see audit logs.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-ivory-warm/50 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-indigo-deep/70 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-indigo-deep">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-subtle/15 text-[10.5px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-indigo-deep/80 max-w-xs truncate">
                        {log.details}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[10.5px] text-indigo-deep/60 max-w-xs truncate">
                        {log.idempotencyKey || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.status === 'BLOCKED_DUPLICATE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
