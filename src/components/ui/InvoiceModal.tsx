import React from 'react';
import { useFinancial } from '../../context/FinancialContext';
import { Printer, X } from 'lucide-react';
import { formatINR } from '../../services/financeEngine';

export const InvoiceModal: React.FC = () => {
  const { profile, customers, suppliers, selectedInvoiceTx, setSelectedInvoiceTx } = useFinancial();

  if (!selectedInvoiceTx) return null;

  const matchedCustomer = customers.find(
    c => c.name.toLowerCase().trim() === selectedInvoiceTx.counterparty.toLowerCase().trim()
  );
  const matchedSupplier = suppliers.find(
    s => s.name.toLowerCase().trim() === selectedInvoiceTx.counterparty.toLowerCase().trim()
  );
  const counterpartyLocation =
    matchedCustomer?.city || matchedSupplier?.city || `${profile.city}, ${profile.state}`;

  const handlePrint = () => {
    window.print();
  };

  const invoiceAmount = selectedInvoiceTx.amount;
  const isSale = selectedInvoiceTx.type === 'CASH_SALE' || selectedInvoiceTx.type === 'CREDIT_SALE';
  const isPurchase = selectedInvoiceTx.type === 'PURCHASE' || selectedInvoiceTx.type === 'INVENTORY_PURCHASE';
  const isTaxableGood = isSale || isPurchase;
  const isCollection = selectedInvoiceTx.type === 'CUSTOMER_COLLECTION';
  const isSupplierPayment = selectedInvoiceTx.type === 'SUPPLIER_PAYMENT';
  const isLiabilityPayment = selectedInvoiceTx.type === 'LIABILITY_PAYMENT';
  const isExpense = selectedInvoiceTx.type === 'EXPENSE';

  // Subtotal and 5% GST breakdown for taxable textile supplies only
  const subtotal = isTaxableGood ? Math.round(invoiceAmount / 1.05) : invoiceAmount;
  const totalTax = isTaxableGood ? invoiceAmount - subtotal : 0;
  const cgst = isTaxableGood ? Math.round(totalTax / 2) : 0;
  const sgst = isTaxableGood ? totalTax - cgst : 0;

  const docTitle = isSale
    ? 'TAX INVOICE'
    : isPurchase
    ? 'PURCHASE VOUCHER'
    : isCollection
    ? 'PAYMENT RECEIPT'
    : isSupplierPayment
    ? 'PAYMENT VOUCHER'
    : isLiabilityPayment
    ? 'LIABILITY SETTLEMENT'
    : isExpense
    ? 'EXPENSE VOUCHER'
    : 'PAYMENT VOUCHER';

  const docSubtitle = isSale
    ? 'வரி விலைப்பட்டியல்'
    : isPurchase
    ? 'கொள்முதல் வவுச்சர்'
    : isCollection
    ? 'கடன் வசூல் ரசீது'
    : isSupplierPayment
    ? 'சப்ளையர் பட்டுவாடா'
    : isLiabilityPayment
    ? 'பொறுப்பு தீர்வு வவுச்சர்'
    : 'செலவு வவுச்சர்';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-indigo-deep/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-ivory-border w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Actions bar (hidden in print) */}
        <div className="px-5 py-3.5 bg-indigo-deep text-white flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm">Tax Invoice Preview</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-royal text-lavender-soft font-mono">
              {selectedInvoiceTx.invoiceNumber || 'INV-2026-001'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-royal hover:bg-indigo-light text-white text-xs font-semibold shadow transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={() => setSelectedInvoiceTx(null)}
              className="p-1 rounded-lg text-lavender-soft hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-indigo-deep print:p-0">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b border-ivory-border pb-6">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-extrabold text-indigo-deep">{profile.name}</span>
              </div>
              <p className="text-xs text-indigo-deep/75 mt-0.5 font-medium">{profile.tradeName}</p>
              <p className="text-xs text-indigo-deep/70 mt-1">{profile.address}, {profile.city}, {profile.state}</p>
              <p className="text-xs font-mono font-semibold text-indigo-royal mt-1">GSTIN: {profile.gstin}</p>
            </div>
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-black text-indigo-deep tracking-wider block">{docTitle}</span>
              <span className="text-[11px] font-semibold text-indigo-royal block">{docSubtitle}</span>
              <p className="text-xs font-mono text-indigo-deep/80 mt-1">
                No: <span className="font-bold">{selectedInvoiceTx.invoiceNumber || 'INV-2026-001'}</span>
              </p>
              <p className="text-xs text-indigo-deep/80">Date: <span className="font-semibold">{selectedInvoiceTx.date}</span></p>
              <div className="mt-2 inline-block">
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    selectedInvoiceTx.paymentStatus === 'PAID'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {selectedInvoiceTx.paymentStatus === 'PAID' ? 'PAID / SETTLED (ரொக்கம் / தீர்வு)' : 'CREDIT DUE (கடன் பாக்கி)'}
                </span>
              </div>
            </div>
          </div>

          {/* Billed To / Counterparty */}
          <div className="grid grid-cols-2 gap-6 my-6 p-4 rounded-xl bg-ivory-warm border border-ivory-border text-xs">
            <div>
              <span className="font-bold text-[10px] uppercase text-indigo-deep/50 block mb-1">
                {isCollection || isSupplierPayment ? 'Party / Ledger Account:' : 'Counterparty (கணக்குதாரர்):'}
              </span>
              <p className="font-bold text-sm text-indigo-deep">{selectedInvoiceTx.counterparty}</p>
              <p className="text-indigo-deep/70 mt-0.5">
                {matchedSupplier ? 'Trade Supplier' : matchedCustomer ? 'Trade Customer' : selectedInvoiceTx.category}
              </p>
              <p className="text-indigo-deep/70">{counterpartyLocation}</p>
            </div>
            <div>
              <span className="font-bold text-[10px] uppercase text-indigo-deep/50 block mb-1">Document Details:</span>
              <p><span className="text-indigo-deep/60">Category:</span> <span className="font-semibold">{selectedInvoiceTx.category}</span></p>
              <p><span className="text-indigo-deep/60">Transaction Mode:</span> <span className="font-semibold">{selectedInvoiceTx.type.replace('_', ' ')}</span></p>
              {selectedInvoiceTx.dueDate && (
                <p><span className="text-indigo-deep/60">Due Date:</span> <span className="font-semibold text-financial-loss">{selectedInvoiceTx.dueDate}</span></p>
              )}
            </div>
          </div>

          {/* Line items table */}
          <table className="w-full text-xs text-left mb-6 border-collapse">
            <thead>
              <tr className="bg-indigo-subtle/10 border-b border-ivory-border text-indigo-deep font-bold">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">{isTaxableGood ? 'Description of Goods' : 'Particulars / Account Description'}</th>
                {isTaxableGood && <th className="py-2.5 px-3">HSN/SAC</th>}
                <th className="py-2.5 px-3 text-right">{isTaxableGood ? 'Taxable Amount' : 'Amount'}</th>
                {isTaxableGood && <th className="py-2.5 px-3 text-right">Rate</th>}
                <th className="py-2.5 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-ivory-border">
                <td className="py-3 px-3">1</td>
                <td className="py-3 px-3 font-medium">
                  {selectedInvoiceTx.description ||
                    (isTaxableGood
                      ? `${selectedInvoiceTx.category} Wholesale Lot`
                      : `${selectedInvoiceTx.type.replace('_', ' ')} - ${selectedInvoiceTx.counterparty}`)}
                </td>
                {isTaxableGood && <td className="py-3 px-3 font-mono text-indigo-deep/70">5208</td>}
                <td className="py-3 px-3 text-right font-mono">{formatINR(subtotal)}</td>
                {isTaxableGood && <td className="py-3 px-3 text-right">5%</td>}
                <td className="py-3 px-3 text-right font-mono font-bold">{formatINR(selectedInvoiceTx.amount)}</td>
              </tr>
            </tbody>
          </table>

          {/* Totals Breakdown */}
          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-1.5 text-xs">
              {isTaxableGood ? (
                <>
                  <div className="flex justify-between text-indigo-deep/80">
                    <span>Taxable Value:</span>
                    <span className="font-mono font-medium">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-indigo-deep/80">
                    <span>CGST (2.5%):</span>
                    <span className="font-mono font-medium">{formatINR(cgst)}</span>
                  </div>
                  <div className="flex justify-between text-indigo-deep/80">
                    <span>SGST (2.5%):</span>
                    <span className="font-mono font-medium">{formatINR(sgst)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-indigo-deep/80">
                  <span>Gross Remittance:</span>
                  <span className="font-mono font-medium">{formatINR(selectedInvoiceTx.amount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-indigo-deep/20 pt-2 text-sm font-bold text-indigo-deep">
                <span>{isTaxableGood ? 'Total Invoice Value:' : 'Total Amount Paid / Received:'}</span>
                <span className="font-mono text-base text-indigo-royal">{formatINR(selectedInvoiceTx.amount)}</span>
              </div>
            </div>
          </div>

          {/* Footer & Declaration */}
          <div className="border-t border-ivory-border pt-4 text-[11px] text-indigo-deep/60 flex justify-between items-end">
            <div>
              <p className="font-semibold text-indigo-deep/80">Declaration:</p>
              <p>We declare that this invoice shows the actual price of goods described.</p>
              <p className="mt-1 font-mono text-[10px]">Generated electronically by VAAK Financial Engine</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-indigo-deep">For {profile.name}</p>
              <div className="h-10"></div>
              <p className="border-t border-indigo-deep/30 pt-1 text-[10px]">Authorized Signatory</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
