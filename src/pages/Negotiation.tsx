import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { GeminiService } from '../services/gemini';
import {
  Handshake,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Building2,
  Calendar,
  Send,
  Sliders,
} from 'lucide-react';
import { formatINR } from '../services/financeEngine';

export const Negotiation: React.FC = () => {
  const {
    profile,
    updateProfile,
    suppliers,
    metrics,
    negotiationInitialData,
    recordTransaction,
    logAuditEvent,
  } = useFinancial();

  // Form states
  const [selectedSupplierName, setSelectedSupplierName] = useState<string>(
    negotiationInitialData?.supplierName || suppliers[0]?.name || 'Kanchipuram Weavers'
  );
  const [stockDescription, setStockDescription] = useState<string>('Cotton Fabric Wholesale Lot');
  const [quoteAmount, setQuoteAmount] = useState<number>(
    negotiationInitialData?.quoteAmount || 20000
  );
  const [discountPercent, setDiscountPercent] = useState<number>(
    negotiationInitialData?.discountPercent || 5
  );
  const [proposedUpfront, setProposedUpfront] = useState<number>(
    negotiationInitialData?.proposedUpfront || 10000
  );
  const [deferralDays, setDeferralDays] = useState<number>(15);
  const language = profile.preferredLanguage;
  const setLanguage = (lang: 'tanglish' | 'ta' | 'en') =>
    updateProfile({ preferredLanguage: lang });

  // Generated counteroffer proposal message
  const [generatedMessage, setGeneratedMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isTermsApproved, setIsTermsApproved] = useState<boolean>(false);
  const [isExecuted, setIsExecuted] = useState<boolean>(false);
  const [postTransactionNote, setPostTransactionNote] = useState<string | null>(null);

  // Sync states if negotiationInitialData changes dynamically from Digital Twin or Voice
  useEffect(() => {
    if (negotiationInitialData) {
      if (negotiationInitialData.supplierName) setSelectedSupplierName(negotiationInitialData.supplierName);
      if (negotiationInitialData.quoteAmount) setQuoteAmount(negotiationInitialData.quoteAmount);
      if (negotiationInitialData.discountPercent !== undefined) setDiscountPercent(negotiationInitialData.discountPercent);
      if (negotiationInitialData.proposedUpfront !== undefined) setProposedUpfront(negotiationInitialData.proposedUpfront);
    }
  }, [negotiationInitialData]);

  // Derived financials with safe clamping
  const discountAmount = Math.round((quoteAmount * discountPercent) / 100);
  const discountedTotal = Math.max(0, quoteAmount - discountAmount);
  const effectiveUpfront = Math.min(discountedTotal, Math.max(0, proposedUpfront));
  const proposedDeferred = Math.max(0, discountedTotal - effectiveUpfront);
  const isRestructureExisting = !!negotiationInitialData?.isRestructureExisting;

  // Update generated counteroffer message dynamically
  useEffect(() => {
    const msg = GeminiService.generateCounterofferMessage({
      supplierName: selectedSupplierName,
      itemDescription: stockDescription,
      originalQuote: quoteAmount,
      discountPercent,
      discountedTotal,
      proposedUpfront: effectiveUpfront,
      proposedDeferred,
      deferralDays,
      language,
      businessName: profile.name,
      city: profile.city,
    });
    setGeneratedMessage(msg);
  }, [
    selectedSupplierName,
    stockDescription,
    quoteAmount,
    discountPercent,
    discountedTotal,
    effectiveUpfront,
    proposedDeferred,
    deferralDays,
    language,
    profile.name,
    profile.city,
  ]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Step 1: Ratify & approve terms without mutating ledger records (Approval != Execution)
  const handleApproveTerms = () => {
    setIsTermsApproved(true);
    logAuditEvent({
      action: 'NEGOTIATION_TERMS_APPROVED',
      details: `Approved deal proposal with ${selectedSupplierName}: Upfront ${formatINR(effectiveUpfront)}, Deferred AP ${formatINR(proposedDeferred)} due in ${deferralDays} days. Zero ledger mutations posted yet.`,
      status: 'SUCCESS',
    });
    setPostTransactionNote(
      `Terms ratified & approved with ${selectedSupplierName}! Deal structure: Upfront payment of ${formatINR(
        effectiveUpfront
      )} and deferred AP balance of ${formatINR(
        proposedDeferred
      )} due in ${deferralDays} days. No purchases or payments have been posted to your books yet.`
    );
  };

  // Step 2: Explicit execution posting when payment is actually remitted and goods received
  const handleExecuteTransactions = () => {
    if (isRestructureExisting) {
      if (effectiveUpfront > 0) {
        recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'SUPPLIER_PAYMENT',
          amount: effectiveUpfront,
          counterparty: selectedSupplierName,
          description: `Negotiated upfront settlement to ${selectedSupplierName} (${deferralDays}-day deferral on balance)`,
          category: 'Accounts Payable',
          paymentStatus: 'PAID',
        });
      }
    } else {
      if (effectiveUpfront > 0) {
        recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'PURCHASE',
          amount: effectiveUpfront,
          counterparty: selectedSupplierName,
          description: `Advance upfront payment for ${stockDescription} (${discountPercent}% negotiated terms)`,
          category: 'Textile Inventory',
          paymentStatus: 'PAID',
        });
      }

      if (proposedDeferred > 0) {
        recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'PURCHASE',
          amount: proposedDeferred,
          counterparty: selectedSupplierName,
          description: `Deferred supplier credit balance for ${stockDescription}`,
          category: 'Textile Inventory',
          paymentStatus: 'PENDING',
          dueDate: new Date(Date.now() + deferralDays * 86400000).toISOString().split('T')[0],
        });
      }
    }

    setIsExecuted(true);
    logAuditEvent({
      action: 'NEGOTIATION_DEAL_EXECUTED',
      details: `Executed transactions for ${selectedSupplierName}: Posted upfront ${formatINR(effectiveUpfront)} and deferred balance ${formatINR(proposedDeferred)}.`,
      status: 'SUCCESS',
    });
    setPostTransactionNote(
      `Deal executed! Formally posted upfront payment of ${formatINR(
        effectiveUpfront
      )} and deferred AP balance of ${formatINR(
        proposedDeferred
      )} due in ${deferralDays} days to the General Ledger.`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-deep via-indigo-royal to-indigo-light rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/20 text-lavender-soft">
                Core Module 6
              </span>
              <span className="text-xs text-lavender-soft/80">
                சப்ளையர் பேரம் & விதிமுறைகள்
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center space-x-2">
              <span>Supplier Staggered Terms Negotiation</span>
              <Handshake className="w-6 h-6 text-lavender-soft" />
            </h1>
            <p className="text-xs sm:text-sm text-lavender-soft/90 mt-1 max-w-2xl">
              Turn Digital Twin simulations into real negotiated deals. Draft culturally respectful, persuasive counteroffers in Tamil, Tanglish, or English proposing upfront advances with deferred terms while retaining supplier discounts.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-xs sm:text-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-lavender-soft block">
              Available Liquid Cash
            </span>
            <div className="text-2xl font-black font-mono text-emerald-300 mt-0.5">
              {formatINR(metrics.cashBalance)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Deal Terms Setup */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm space-y-4">
            <h3 className="font-bold text-sm sm:text-base text-indigo-deep flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-royal" />
              <span>Deal Proposal Variables</span>
            </h3>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Select Supplier
              </label>
              <select
                value={selectedSupplierName}
                onChange={e => setSelectedSupplierName(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Stock Description
              </label>
              <input
                type="text"
                value={stockDescription}
                onChange={e => setStockDescription(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Supplier Quote
                </label>
                <input
                  type="number"
                  value={quoteAmount}
                  onChange={e => setQuoteAmount(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                  Discount Offered
                </label>
                <input
                  type="number"
                  value={discountPercent}
                  onChange={e => setDiscountPercent(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-royal block mb-1">
                  Proposed Upfront
                </label>
                <input
                  type="number"
                  value={proposedUpfront}
                  onChange={e => setProposedUpfront(Math.min(discountedTotal, Math.max(0, Number(e.target.value))))}
                  className="w-full text-xs font-mono font-bold rounded-xl border-2 border-indigo-royal/40 px-3 py-2 bg-lavender-soft/20 text-indigo-deep"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-financial-warning block mb-1">
                  Deferral Period (Days)
                </label>
                <input
                  type="number"
                  value={deferralDays}
                  onChange={e => setDeferralDays(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm"
                />
              </div>
            </div>

            {/* Financial Breakdown pill */}
            <div className="p-4 rounded-2xl bg-ivory-warm border border-ivory-border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-indigo-deep/70">Original Quote:</span>
                <span className="font-mono">{formatINR(quoteAmount)}</span>
              </div>
              <div className="flex justify-between text-financial-gain font-medium">
                <span>Discount ({discountPercent}%):</span>
                <span className="font-mono">-{formatINR(discountAmount)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-ivory-border pt-1.5 text-indigo-deep">
                <span>Net Purchase Value:</span>
                <span className="font-mono">{formatINR(discountedTotal)}</span>
              </div>
              <div className="flex justify-between text-indigo-royal font-bold">
                <span>Immediate Cash Advance:</span>
                <span className="font-mono">{formatINR(proposedUpfront)}</span>
              </div>
              <div className="flex justify-between text-financial-warning font-bold">
                <span>Deferred Balance ({deferralDays}d):</span>
                <span className="font-mono">{formatINR(proposedDeferred)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Multilingual Counteroffer Message Generator */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm flex flex-col justify-between h-full">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-indigo-royal" />
                  <h3 className="font-bold text-sm sm:text-base text-indigo-deep">
                    Editable Supplier Counteroffer Draft
                  </h3>
                </div>

                {/* Language Switcher */}
                <div className="flex items-center space-x-1 p-1 rounded-xl bg-ivory-warm border border-ivory-border text-xs">
                  <button
                    onClick={() => setLanguage('tanglish')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      language === 'tanglish' ? 'bg-indigo-deep text-white' : 'text-indigo-deep/70'
                    }`}
                  >
                    Tanglish
                  </button>
                  <button
                    onClick={() => setLanguage('ta')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      language === 'ta' ? 'bg-indigo-deep text-white' : 'text-indigo-deep/70'
                    }`}
                  >
                    தமிழ்
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      language === 'en' ? 'bg-indigo-deep text-white' : 'text-indigo-deep/70'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <p className="text-xs text-indigo-deep/60 mb-3">
                Generated with AI assistance. Review and modify text freely before sending to supplier via WhatsApp or SMS.
              </p>

              <textarea
                rows={9}
                value={generatedMessage}
                onChange={e => setGeneratedMessage(e.target.value)}
                className="w-full resize-none rounded-2xl border border-ivory-border p-4 text-xs sm:text-sm font-sans text-indigo-deep bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40 leading-relaxed"
              />

              <div className="flex items-center justify-between mt-3">
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Counteroffer Message'}</span>
                </button>

                <span className="text-[11px] text-indigo-deep/50 italic">
                  Ready to send via WhatsApp / SMS
                </span>
              </div>
            </div>

            {/* Ratification & Confirmation Safety Gate (Approval vs Execution Separation) */}
            <div className="mt-6 pt-4 border-t border-ivory-border">
              <div className="flex items-start space-x-2 text-xs text-indigo-deep/70 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Strict Financial Trust Rule:</strong> Generating or ratifying terms does not post unverified transactions. Approval records the agreement; execution posts only when payments or goods occur.
                </span>
              </div>

              {!isTermsApproved ? (
                <button
                  onClick={handleApproveTerms}
                  className="w-full py-3 rounded-2xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Ratify & Approve Terms (Draft Agreement)</span>
                </button>
              ) : !isExecuted ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-3">
                  <div className="font-bold flex items-center space-x-1.5 text-amber-800">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Terms Formally Approved (Awaiting Execution)</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-900/80">{postTransactionNote}</p>
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-amber-200">
                    <button
                      onClick={handleExecuteTransactions}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Execute & Post to Ledger Now</span>
                    </button>
                    <button
                      onClick={() => {}}
                      className="py-2.5 px-4 rounded-xl bg-white border border-amber-300 text-amber-900 font-semibold text-xs"
                    >
                      Keep as Ratified Deal Proposal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                  <div className="font-bold flex items-center space-x-1.5 mb-1">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Deal Successfully Executed & Posted in Ledger</span>
                  </div>
                  <p>{postTransactionNote}</p>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
