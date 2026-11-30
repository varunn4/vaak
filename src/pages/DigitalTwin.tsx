import React, { useState, useMemo, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  simulateSupplierStockOffer,
  simulateCustomerCollectionDelay,
  simulateUnexpectedExpense,
} from '../services/twinEngine';
import { TwinScenarioMode } from '../types';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Handshake,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Info,
  Sliders,
  RotateCcw,
  ShieldCheck,
  Building2,
  Calendar,
  Users,
  FileText,
  ShoppingBag,
} from 'lucide-react';
import { formatINR } from '../services/financeEngine';
import { getTranslations } from '../services/i18n';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from 'recharts';

export const DigitalTwin: React.FC = () => {
  const {
    profile,
    updateProfile,
    metrics,
    customers,
    suppliers,
    twinInitialOffer,
    setActiveTab,
    setNegotiationInitialData,
  } = useFinancial();

  const tr = getTranslations(profile.preferredLanguage);

  // Active Simulation Mode
  const [simulationMode, setSimulationMode] = useState<TwinScenarioMode>('supplier_purchase');

  // Supplier Purchase Assumptions
  const [supplierName, setSupplierName] = useState<string>(
    twinInitialOffer?.supplierName || suppliers[0]?.name || 'Kanchipuram Weavers'
  );
  const [itemDescription, setItemDescription] = useState<string>('Cotton Fabric Wholesale Lot');
  const [quoteAmount, setQuoteAmount] = useState<number>(
    twinInitialOffer?.quoteAmount || 20000
  );
  const [discountPercent, setDiscountPercent] = useState<number>(
    twinInitialOffer?.discountPercent || 5
  );
  const [upfrontAmount, setUpfrontAmount] = useState<number>(
    twinInitialOffer?.upfrontAmount || 10000
  );
  const [deferralDays, setDeferralDays] = useState<number>(15);

  // Customer Collection Delay Assumptions
  const [collectionCustomer, setCollectionCustomer] = useState<string>(
    customers[1]?.name || 'Lakshmi Silks'
  );
  const [collectionAmount, setCollectionAmount] = useState<number>(
    customers[1]?.outstandingBalance || 32000
  );
  const [promptDiscount, setPromptDiscount] = useState<number>(3);

  // Unexpected Expense Assumptions
  const [expenseDesc, setExpenseDesc] = useState<string>('Loom Machinery Overhaul & Maintenance');
  const [expenseAmount, setExpenseAmount] = useState<number>(15000);
  const [expenseAdvance, setExpenseAdvance] = useState<number>(5000);

  const languageView = profile.preferredLanguage;
  const setLanguageView = (lang: 'tanglish' | 'ta' | 'en') =>
    updateProfile({ preferredLanguage: lang });

  // Sync state if twinInitialOffer changes dynamically
  useEffect(() => {
    if (twinInitialOffer) {
      if (twinInitialOffer.supplierName) setSupplierName(twinInitialOffer.supplierName);
      if (twinInitialOffer.quoteAmount) setQuoteAmount(twinInitialOffer.quoteAmount);
      if (twinInitialOffer.discountPercent !== undefined) setDiscountPercent(twinInitialOffer.discountPercent);
      if (twinInitialOffer.upfrontAmount !== undefined) setUpfrontAmount(twinInitialOffer.upfrontAmount);
    }
  }, [twinInitialOffer]);

  // Recalculate simulation dynamically based on active mode
  const simulation = useMemo(() => {
    if (simulationMode === 'delayed_collection') {
      return simulateCustomerCollectionDelay({
        baselineMetrics: metrics,
        customerName: collectionCustomer,
        invoiceAmount: collectionAmount,
        daysOverdue: 18,
        promptDiscountPercent: promptDiscount,
      });
    }

    if (simulationMode === 'additional_expense') {
      return simulateUnexpectedExpense({
        baselineMetrics: metrics,
        expenseDescription: expenseDesc,
        expenseAmount,
        staggeredUpfront: expenseAdvance,
      });
    }

    return simulateSupplierStockOffer({
      baselineMetrics: metrics,
      supplierName,
      itemDescription,
      quoteAmount,
      discountPercent,
      negotiatedUpfront: upfrontAmount,
      deferralDays,
    });
  }, [
    simulationMode,
    metrics,
    supplierName,
    itemDescription,
    quoteAmount,
    discountPercent,
    upfrontAmount,
    deferralDays,
    collectionCustomer,
    collectionAmount,
    promptDiscount,
    expenseDesc,
    expenseAmount,
    expenseAdvance,
  ]);

  // Comparative chart dataset across the three alternative futures
  const comparativeChartData = [
    {
      scenario: 'Accept Immediately',
      cashRemaining: simulation.acceptScenario.projectedEndingCash,
      deferredObligation: simulation.acceptScenario.deferredObligation,
      discountEarned: simulation.acceptScenario.discountReceived,
    },
    {
      scenario: 'Decline Offer',
      cashRemaining: simulation.declineScenario.projectedEndingCash,
      deferredObligation: simulation.declineScenario.deferredObligation,
      discountEarned: simulation.declineScenario.discountReceived,
    },
    {
      scenario: 'Negotiate Terms',
      cashRemaining: simulation.negotiateScenario.projectedEndingCash,
      deferredObligation: simulation.negotiateScenario.deferredObligation,
      discountEarned: simulation.negotiateScenario.discountReceived,
    },
  ];

  const handleLaunchNegotiation = () => {
    setNegotiationInitialData({
      supplierName,
      quoteAmount,
      discountPercent,
      proposedUpfront: upfrontAmount,
    });
    setActiveTab('negotiation');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Flagship Hero Header */}
      <div className="bg-gradient-to-r from-indigo-deep via-indigo-royal to-indigo-light rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-lavender-soft/30">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-lavender-soft text-indigo-deep uppercase tracking-wider">
                {tr.twinPageBadge}
              </span>
              <span className="text-xs text-lavender-soft/80">
                {tr.twinPanelSub}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center space-x-2">
              <span>{tr.twinPageTitle}</span>
              <Sparkles className="w-6 h-6 text-lavender-soft animate-spin-slow" />
            </h1>
            <p className="text-xs font-semibold text-lavender-soft mt-0.5">
              {tr.twinPanelSub}
            </p>
            <p className="text-xs sm:text-sm text-lavender-soft/90 mt-1 max-w-2xl">
              {tr.twinPageSubtitle}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-xs sm:text-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-lavender-soft block">
              {tr.twinLiveCashLabel}
            </span>
            <div className="text-2xl font-black font-mono text-emerald-300 mt-0.5">
              {formatINR(metrics.cashBalance)}
            </div>
            <span className="text-[11px] text-lavender-soft/70 block mt-0.5">
              {tr.twinLiveCashSub}
            </span>
          </div>
        </div>

        {/* Hypothetical Sandboxed Notice */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center space-x-2 text-xs text-lavender-soft/80">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Strict Simulation Boundary: Adjusting sliders here will <strong>never alter actual ledger entries</strong> until terms are formally approved.
          </span>
        </div>
      </div>

      {/* Interactive Assumption Controls Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-indigo-royal" />
            <h3 className="font-bold text-sm sm:text-base text-indigo-deep">
              {tr.twinParamsTitle}
            </h3>
          </div>

          {/* Language selector for simulation explanations */}
          <div className="flex items-center space-x-1 p-1 rounded-xl bg-ivory-warm border border-ivory-border text-xs">
            <span className="text-[11px] font-semibold text-indigo-deep/60 px-2">{tr.twinExplanationLabel}</span>
            <button
              onClick={() => setLanguageView('tanglish')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                languageView === 'tanglish' ? 'bg-indigo-deep text-white shadow-sm' : 'text-indigo-deep/70'
              }`}
            >
              Tanglish
            </button>
            <button
              onClick={() => setLanguageView('ta')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                languageView === 'ta' ? 'bg-indigo-deep text-white shadow-sm' : 'text-indigo-deep/70'
              }`}
            >
              தமிழ்
            </button>
            <button
              onClick={() => setLanguageView('en')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                languageView === 'en' ? 'bg-indigo-deep text-white shadow-sm' : 'text-indigo-deep/70'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Scenario Mode Switcher */}
        <div className="flex flex-wrap gap-2 pb-3 mb-4 border-b border-ivory-border">
          <button
            type="button"
            onClick={() => setSimulationMode('supplier_purchase')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              simulationMode === 'supplier_purchase'
                ? 'bg-indigo-deep text-white shadow-sm'
                : 'bg-ivory-warm text-indigo-deep/70 hover:bg-ivory-border/50'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Supplier Stock Purchase (சரக்கு கொள்முதல்)</span>
          </button>
          <button
            type="button"
            onClick={() => setSimulationMode('delayed_collection')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              simulationMode === 'delayed_collection'
                ? 'bg-indigo-deep text-white shadow-sm'
                : 'bg-ivory-warm text-indigo-deep/70 hover:bg-ivory-border/50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Delayed Customer Collection (கடன் வசூல் தாமதம்)</span>
          </button>
          <button
            type="button"
            onClick={() => setSimulationMode('additional_expense')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              simulationMode === 'additional_expense'
                ? 'bg-indigo-deep text-white shadow-sm'
                : 'bg-ivory-warm text-indigo-deep/70 hover:bg-ivory-border/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Unexpected Operating Expense (எதிர்பாராத செலவு)</span>
          </button>
        </div>

        {/* Dynamic Sliders & Inputs Grid */}
        {simulationMode === 'supplier_purchase' ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6 pt-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Supplier Name
              </label>
              <input
                type="text"
                value={supplierName}
                onChange={e => setSupplierName(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60">
                  Stock Quote Amount
                </label>
                <span className="font-mono font-bold text-xs text-indigo-deep">{formatINR(quoteAmount)}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="50000"
                step="1000"
                value={quoteAmount}
                onChange={e => setQuoteAmount(Number(e.target.value))}
                className="w-full accent-indigo-royal cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>₹10,000</span>
                <span>₹20,000 (Default)</span>
                <span>₹50,000</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60">
                  Discount Offered
                </label>
                <span className="font-mono font-bold text-xs text-financial-gain">{discountPercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={discountPercent}
                onChange={e => setDiscountPercent(Number(e.target.value))}
                className="w-full accent-financial-gain cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>0%</span>
                <span>5% (Default)</span>
                <span>15%</span>
              </div>
            </div>

            <div className="bg-lavender-soft/20 p-3 rounded-2xl border border-lavender-soft/40">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-royal">
                  Dynamic Upfront Cash
                </label>
                <span className="font-mono font-bold text-xs text-indigo-royal">{formatINR(upfrontAmount)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={quoteAmount - Math.round((quoteAmount * discountPercent) / 100)}
                step="1000"
                value={upfrontAmount}
                onChange={e => setUpfrontAmount(Number(e.target.value))}
                className="w-full accent-indigo-royal cursor-pointer"
              />
              <div className="flex items-center space-x-1.5 mt-2">
                <span className="text-[10px] font-semibold text-indigo-deep/60">Quick Test:</span>
                <button
                  onClick={() => setUpfrontAmount(10000)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-all ${
                    upfrontAmount === 10000 ? 'bg-indigo-royal text-white' : 'bg-white border text-indigo-deep'
                  }`}
                >
                  ₹10,000
                </button>
                <button
                  onClick={() => setUpfrontAmount(12000)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-all ${
                    upfrontAmount === 12000 ? 'bg-indigo-royal text-white' : 'bg-white border text-indigo-deep'
                  }`}
                >
                  ₹12,000
                </button>
              </div>
            </div>
          </div>
        ) : simulationMode === 'delayed_collection' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Overdue Customer
              </label>
              <input
                type="text"
                value={collectionCustomer}
                onChange={e => setCollectionCustomer(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60">
                  Overdue Invoice Amount
                </label>
                <span className="font-mono font-bold text-xs text-indigo-deep">{formatINR(collectionAmount)}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="60000"
                step="2000"
                value={collectionAmount}
                onChange={e => setCollectionAmount(Number(e.target.value))}
                className="w-full accent-indigo-royal cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>₹10,000</span>
                <span>₹32,000 (Lakshmi Silks)</span>
                <span>₹60,000</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60">
                  Prompt Settlement Incentive Discount
                </label>
                <span className="font-mono font-bold text-xs text-financial-gain">{promptDiscount}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={promptDiscount}
                onChange={e => setPromptDiscount(Number(e.target.value))}
                className="w-full accent-financial-gain cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>1%</span>
                <span>3% (Recommended)</span>
                <span>10%</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Expense Description
              </label>
              <input
                type="text"
                value={expenseDesc}
                onChange={e => setExpenseDesc(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold rounded-xl border border-ivory-border px-3 py-2 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-deep/60">
                  Estimated Outlay Amount
                </label>
                <span className="font-mono font-bold text-xs text-indigo-deep">{formatINR(expenseAmount)}</span>
              </div>
              <input
                type="range"
                min="5000"
                max="40000"
                step="1000"
                value={expenseAmount}
                onChange={e => setExpenseAmount(Number(e.target.value))}
                className="w-full accent-indigo-royal cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>₹5,000</span>
                <span>₹15,000 (Standard)</span>
                <span>₹40,000</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-royal">
                  Immediate Advance Payment
                </label>
                <span className="font-mono font-bold text-xs text-indigo-royal">{formatINR(expenseAdvance)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={expenseAmount}
                step="1000"
                value={expenseAdvance}
                onChange={e => setExpenseAdvance(Number(e.target.value))}
                className="w-full accent-indigo-royal cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-indigo-deep/50 mt-1">
                <span>₹0 (Full Defer)</span>
                <span>₹5,000</span>
                <span>{formatINR(expenseAmount)} (100% Cash)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* The 3-Way Scenario Comparative Cards (Accept vs Decline vs Negotiate) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SCENARIO 1: ACCEPT IMMEDIATELY */}
        <div className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm flex flex-col justify-between relative overflow-hidden ${
          simulation.acceptScenario.cashDeficit ? 'border-red-200' : 'border-emerald-200'
        }`}>
          <div
            className={`absolute top-0 right-0 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider ${
              simulation.acceptScenario.cashDeficit ? 'bg-financial-loss' : 'bg-emerald-600'
            }`}
          >
            {simulation.acceptScenario.cashDeficit ? 'Critical Risk' : 'Acceptable'}
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-2">
              {simulation.acceptScenario.cashDeficit ? (
                <XCircle className="w-5 h-5 text-financial-loss" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              )}
              <h3 className="font-extrabold text-sm sm:text-base text-indigo-deep">
                {simulation.acceptScenario.scenarioName}
              </h3>
            </div>
            <p className="text-xs text-indigo-deep/60 mb-4">
              {simulation.acceptScenario.tagline}
            </p>

            <div className={`space-y-2.5 p-4 rounded-2xl border text-xs mb-4 ${
              simulation.acceptScenario.cashDeficit
                ? 'bg-red-50/50 border-red-100'
                : 'bg-emerald-50/50 border-emerald-100'
            }`}>
              <div className="flex justify-between">
                <span className="text-indigo-deep/70">Total Value:</span>
                <span className="font-mono font-medium">{formatINR(simulation.acceptScenario.cost)}</span>
              </div>
              {simulation.acceptScenario.discountReceived > 0 && (
                <div className="flex justify-between text-financial-gain font-medium">
                  <span>Discount ({discountPercent}%):</span>
                  <span className="font-mono">-{formatINR(simulation.acceptScenario.discountReceived)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold border-t border-ivory-border pt-2 text-indigo-deep">
                <span>Immediate Outflow:</span>
                <span className="font-mono">{formatINR(simulation.acceptScenario.immediateCashOutflow)}</span>
              </div>
              <div className={`flex justify-between font-bold pt-1 border-t border-ivory-border ${
                simulation.acceptScenario.cashDeficit ? 'text-financial-loss' : 'text-emerald-700'
              }`}>
                <span>Projected Buffer Remaining:</span>
                <span className="font-mono text-base">{formatINR(simulation.acceptScenario.projectedEndingCash)}</span>
              </div>
            </div>

            {/* Cash deficit warning */}
            {simulation.acceptScenario.cashDeficit && (
              <div className="p-3 rounded-xl bg-red-100/70 border border-red-300 text-red-900 text-xs flex items-start space-x-2 mb-4">
                <AlertTriangle className="w-4 h-4 text-financial-loss shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Severe Cash Deficit of {formatINR(simulation.acceptScenario.deficitAmount)}!</span>
                  <p className="text-[11px] mt-0.5">
                    Your uncommitted liquid buffer is only {formatINR(metrics.projectedSevenDayCash ?? 15000)}. Outlay exceeds safe reserves and causes payment default on 7-day obligations.
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-indigo-deep/80 italic bg-ivory-warm p-3 rounded-xl border border-ivory-border">
              {languageView === 'ta'
                ? simulation.acceptScenario.summaryTamil
                : languageView === 'tanglish'
                ? simulation.acceptScenario.summaryTanglish
                : simulation.acceptScenario.summaryEnglish}
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-ivory-border text-center">
            <span
              className={`text-[11px] font-bold ${
                simulation.acceptScenario.cashDeficit ? 'text-financial-loss' : 'text-emerald-700'
              }`}
            >
              {simulation.acceptScenario.cashDeficit
                ? 'Not Recommended (Exceeds liquid reserves)'
                : 'Feasible (Within liquid reserves)'}
            </span>
          </div>
        </div>

        {/* SCENARIO 2: DECLINE OFFER */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Info className="w-5 h-5 text-indigo-royal" />
              <h3 className="font-extrabold text-sm sm:text-base text-indigo-deep">
                {simulation.declineScenario.scenarioName}
              </h3>
            </div>
            <p className="text-xs text-indigo-deep/60 mb-4">
              {simulation.declineScenario.tagline}
            </p>

            <div className="space-y-2.5 p-4 rounded-2xl bg-ivory-warm border border-ivory-border text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-indigo-deep/70">Immediate Cash Outflow:</span>
                <span className="font-mono font-medium">₹0</span>
              </div>
              <div className="flex justify-between text-indigo-deep/50">
                <span>Discount / Benefit Missed:</span>
                <span className="font-mono">{formatINR(simulation.acceptScenario.discountReceived)}</span>
              </div>
              <div className="flex justify-between">
                <span>Deferred Balance:</span>
                <span className="font-mono font-medium">{formatINR(simulation.declineScenario.deferredObligation)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-ivory-border pt-2 text-indigo-deep">
                <span>Projected Buffer Remaining:</span>
                <span className="font-mono text-base text-emerald-600">{formatINR(simulation.declineScenario.projectedEndingCash)}</span>
              </div>
            </div>

            <p className="text-xs text-indigo-deep/80 italic bg-ivory-warm p-3 rounded-xl border border-ivory-border">
              {languageView === 'ta'
                ? simulation.declineScenario.summaryTamil
                : languageView === 'tanglish'
                ? simulation.declineScenario.summaryTanglish
                : simulation.declineScenario.summaryEnglish}
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-ivory-border text-center">
            <span className="text-[11px] font-medium text-indigo-deep/60">
              Safe baseline preservation; zero additional liquidity risk
            </span>
          </div>
        </div>

        {/* SCENARIO 3: NEGOTIATE STAGGERED TERMS (OPTIMAL MOVE) */}
        <div className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-xl flex flex-col justify-between relative overflow-hidden bg-gradient-to-b from-white to-lavender-soft/10 ${
          simulation.negotiateScenario.cashDeficit ? 'border-red-300' : 'border-indigo-royal'
        }`}>
          <div
            className={`absolute top-0 right-0 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider ${
              simulation.negotiateScenario.cashDeficit
                ? 'bg-financial-loss'
                : simulation.negotiateScenario.riskRating === 'SAFE'
                ? 'bg-indigo-royal'
                : 'bg-amber-600'
            }`}
          >
            {simulation.negotiateScenario.cashDeficit
              ? 'Deficit Risk'
              : simulation.negotiateScenario.riskRating === 'SAFE'
              ? 'Optimal Move'
              : 'Moderate Buffer'}
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Handshake className="w-5 h-5 text-indigo-royal" />
              <h3 className="font-extrabold text-sm sm:text-base text-indigo-deep">
                {simulation.negotiateScenario.scenarioName}
              </h3>
            </div>
            <p className="text-xs text-indigo-deep/60 mb-4">
              {simulation.negotiateScenario.tagline}
            </p>

            <div className="space-y-2.5 p-4 rounded-2xl bg-lavender-soft/30 border border-lavender-soft text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-indigo-deep/70">Upfront Remittance Now:</span>
                <span className="font-mono font-bold text-indigo-deep">{formatINR(simulation.negotiateScenario.immediateCashOutflow)}</span>
              </div>
              <div className="flex justify-between text-financial-warning font-semibold">
                <span>Deferred Obligation ({deferralDays} days):</span>
                <span className="font-mono">{formatINR(simulation.negotiateScenario.deferredObligation)}</span>
              </div>
              <div className="flex justify-between text-financial-gain font-medium">
                <span>Benefit / Discount:</span>
                <span className="font-mono">+{formatINR(simulation.negotiateScenario.discountReceived)}</span>
              </div>
              <div className={`flex justify-between font-bold border-t border-indigo-royal/20 pt-2 ${
                simulation.negotiateScenario.cashDeficit ? 'text-financial-loss' : 'text-emerald-700'
              }`}>
                <span>Projected Buffer Remaining:</span>
                <span className="font-mono text-base">{formatINR(simulation.negotiateScenario.projectedEndingCash)}</span>
              </div>
            </div>

            <p className="text-xs text-indigo-deep/80 italic bg-white p-3 rounded-xl border border-lavender-soft">
              {languageView === 'ta'
                ? simulation.negotiateScenario.summaryTamil
                : languageView === 'tanglish'
                ? simulation.negotiateScenario.summaryTanglish
                : simulation.negotiateScenario.summaryEnglish}
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-lavender-soft">
            <button
              onClick={handleLaunchNegotiation}
              className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow-md hover:shadow-lg transition-all"
            >
              <span>Draft Supplier Counteroffer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Comparative Recharts Visualisation: Comparing the Three Possible Futures */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-indigo-deep">
              Three-Way Alternative Futures Comparison
            </h3>
            <p className="text-xs text-indigo-deep/60">
              Deterministic projection of Remaining Cash vs Deferred Obligation
            </p>
          </div>
          <div className="flex items-center space-x-3 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span>Cash Remaining</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-amber-500" />
              <span>Deferred Liability</span>
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparativeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4EFEA" />
              <XAxis dataKey="scenario" stroke="#666" fontSize={11} />
              <YAxis stroke="#666" fontSize={11} tickFormatter={val => `₹${val}`} />
              <Tooltip
                formatter={(val: any) => [formatINR(Number(val) || 0)] as [string]}
                contentStyle={{ backgroundColor: '#25234F', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <ReferenceLine y={0} stroke="#EF4444" strokeWidth={1.5} />
              <Bar dataKey="cashRemaining" fill="#10B981" radius={[6, 6, 0, 0]} name="Cash Remaining" />
              <Bar dataKey="deferredObligation" fill="#F59E0B" radius={[6, 6, 0, 0]} name="Deferred Obligation" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
