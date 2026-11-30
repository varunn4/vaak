import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Printer,
  AlertCircle,
} from 'lucide-react';
import { formatINR } from '../services/financeEngine';
import { getTranslations } from '../services/i18n';
import { TransactionType, PaymentStatus } from '../types';

export const Transactions: React.FC = () => {
  const { profile, transactions, recordTransaction, setSelectedInvoiceTx } = useFinancial();
  const tr = getTranslations(profile.preferredLanguage);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Transaction Form State
  const [type, setType] = useState<TransactionType>('CREDIT_SALE');
  const [amount, setAmount] = useState<number>(0);
  const [costOfGoodsSold, setCostOfGoodsSold] = useState<string>('');
  const [counterparty, setCounterparty] = useState('');
  const [category] = useState('Textiles');
  const [description, setDescription] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('PENDING');
  const [formError, setFormError] = useState<string | null>(null);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (
      nextType === 'CASH_SALE' ||
      nextType === 'CUSTOMER_COLLECTION' ||
      nextType === 'SUPPLIER_PAYMENT' ||
      nextType === 'LIABILITY_PAYMENT' ||
      nextType === 'EXPENSE'
    ) {
      setPaymentStatus('PAID');
    } else {
      setPaymentStatus('PENDING');
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch =
      tx.counterparty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.invoiceNumber && tx.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter = filterType === 'ALL' || tx.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (amount <= 0) {
      setFormError('Please enter a valid financial amount greater than ₹0.');
      return;
    }
    if (!counterparty.trim()) {
      setFormError('Please enter customer or supplier counterparty name.');
      return;
    }

    const parsedCogs = costOfGoodsSold.trim() ? Number(costOfGoodsSold) : undefined;
    if (parsedCogs !== undefined && (isNaN(parsedCogs) || parsedCogs < 0)) {
      setFormError('Cost of Goods Sold must be a valid non-negative number.');
      return;
    }

    const resolvedStatus: PaymentStatus =
      type === 'CASH_SALE' || type === 'CUSTOMER_COLLECTION' || type === 'SUPPLIER_PAYMENT' || type === 'LIABILITY_PAYMENT'
        ? 'PAID'
        : type === 'CREDIT_SALE'
        ? 'PENDING'
        : paymentStatus;

    const res = recordTransaction({
      date: new Date().toISOString().split('T')[0],
      type,
      amount,
      counterparty: counterparty.trim(),
      category,
      description: description || `${type.replace('_', ' ')} with ${counterparty.trim()}`,
      paymentStatus: resolvedStatus,
      dueDate:
        resolvedStatus === 'PENDING'
          ? new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
          : undefined,
      ...(parsedCogs && parsedCogs > 0 && (type === 'CASH_SALE' || type === 'CREDIT_SALE')
        ? { costOfGoodsSold: parsedCogs }
        : {}),
    });

    if (res.success) {
      setShowAddModal(false);
      setAmount(0);
      setCostOfGoodsSold('');
      setCounterparty('');
      setDescription('');
    } else {
      setFormError(res.error || 'Failed to post transaction');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-ivory-border shadow-sm">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <Receipt className="w-5 h-5 text-indigo-royal" />
            <h1 className="text-xl sm:text-2xl font-black text-indigo-deep">
              {tr.txPageTitle}
            </h1>
          </div>
          <p className="text-xs text-indigo-deep/60">
            {tr.txPageSubtitle}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{tr.addNewTxBtn}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-ivory-border shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-indigo-deep/40" />
          <input
            type="text"
            placeholder="Search party, invoice, note..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full text-xs rounded-xl border border-ivory-border pl-9 pr-3 py-2 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-indigo-deep/50 shrink-0" />
          {[
            { id: 'ALL', label: 'All' },
            { id: 'CREDIT_SALE', label: 'Credit Sales' },
            { id: 'CASH_SALE', label: 'Cash Sales' },
            { id: 'PURCHASE', label: 'Purchases' },
            { id: 'CUSTOMER_COLLECTION', label: 'Collections' },
            { id: 'EXPENSE', label: 'Expenses' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`text-xs px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                filterType === f.id
                  ? 'bg-indigo-deep text-white font-bold'
                  : 'bg-ivory-warm text-indigo-deep/70 hover:bg-ivory-muted'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-ivory-border text-indigo-deep/60 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Invoice #</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Counterparty</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 px-3 text-center text-indigo-deep/65">
                    No period transactions recorded yet. Opening balances are reconciled in the General Ledger — click &ldquo;Record New Transaction&rdquo; or use Wispr Flow to post your first entry.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-ivory-warm/60 transition-colors">
                    <td className="py-3 px-3 font-mono tabular-nums text-indigo-deep/80">{tx.date}</td>
                    <td className="py-3 px-3 font-mono text-[11px] font-semibold text-indigo-royal">
                      {tx.invoiceNumber || '—'}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-lavender-soft/40 text-indigo-deep">
                        {tx.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-indigo-deep">{tx.counterparty}</td>
                    <td className="py-3 px-3 text-indigo-deep/75">{tx.description}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-indigo-deep">
                      {formatINR(tx.amount)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          tx.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {tx.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setSelectedInvoiceTx(tx)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-indigo-royal/10 hover:bg-indigo-royal hover:text-white text-indigo-royal text-[11px] font-semibold transition-all"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-deep/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl border border-ivory-border w-full max-w-lg p-6 animate-slideUp">
            <h3 className="font-extrabold text-base text-indigo-deep mb-4">
              Record New Financial Transaction
            </h3>

            {formError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTransaction} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Transaction Type
                </label>
                <select
                  value={type}
                  onChange={e => handleTypeChange(e.target.value as TransactionType)}
                  className="w-full font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                >
                  <option value="CREDIT_SALE">Credit Sale (கடன் விற்பனை)</option>
                  <option value="CASH_SALE">Cash Sale (ரொக்க விற்பனை)</option>
                  <option value="PURCHASE">Supplier Purchase (சரக்கு கொள்முதல்)</option>
                  <option value="EXPENSE">Operating Expense (செலவு)</option>
                  <option value="CUSTOMER_COLLECTION">Customer Collection (கடன் வசூல்)</option>
                  <option value="SUPPLIER_PAYMENT">Supplier Payment (சப்ளையர் பட்டுவாடா)</option>
                  <option value="LIABILITY_PAYMENT">Settle Accrued Liability (நிலுவை பொறுப்பு தீர்வு)</option>
                </select>
              </div>

              {(type === 'PURCHASE' || type === 'EXPENSE') && (
                <div>
                  <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                    Payment Settlement
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={e => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                  >
                    <option value="PAID">Paid in Cash / Bank (Reduces Cash)</option>
                    <option value="PENDING">
                      {type === 'PURCHASE'
                        ? 'On Credit (Increases Trade Payables)'
                        : 'Accrued / Unpaid (Increases Other Current Liabilities)'}
                    </option>
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Counterparty (Customer / Supplier / Vendor)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kumar, Lakshmi Silks, Kanchipuram Weavers"
                  value={counterparty}
                  onChange={e => setCounterparty(e.target.value)}
                  className="w-full font-medium rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Amount (₹ INR)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 15000"
                  value={amount || ''}
                  onChange={e => setAmount(Number(e.target.value))}
                  className="w-full font-mono font-bold text-sm rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              {(type === 'CASH_SALE' || type === 'CREDIT_SALE') && (
                <div>
                  <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                    Cost of Goods Sold — Optional (₹ INR)
                  </label>
                  <input
                    type="number"
                    placeholder="Leave blank if unknown (P&L marked provisional)"
                    value={costOfGoodsSold}
                    onChange={e => setCostOfGoodsSold(e.target.value)}
                    className="w-full font-mono font-medium rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                  />
                </div>
              )}

              <div>
                <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Description / Item Details
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cotton & Silk wholesale lot"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full font-medium rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ivory-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-ivory-border text-indigo-deep/70 hover:bg-ivory-muted font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold shadow-md"
                >
                  Validate & Post to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
