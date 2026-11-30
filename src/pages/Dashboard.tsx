import React, { useMemo, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Mic,
  Wallet,
  Users,
  CreditCard,
  Package,
  Coins,
  TrendingUp,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Bell,
  Clock,
  Handshake,
  Calendar,
  FileSpreadsheet,
  Info,
} from 'lucide-react';
import { formatINR, formatCompactINR } from '../services/financeEngine';
import { getSupplierDueWithin7Days } from '../services/accountingEngine';
import { getTranslations } from '../services/i18n';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';

type TwinScenarioOption = 'supplier_purchase' | 'delayed_collection' | 'additional_expense';

interface ForecastPoint {
  day: string;
  projectedCash: number;
  outflow: number;
  note?: string;
}

const WisprWaveformMini: React.FC = () => (
  <svg viewBox="0 0 24 20" fill="none" className="w-4 h-4 shrink-0" aria-hidden="true">
    <rect x="2" y="8" width="2.2" height="4" rx="1.1" fill="#5146A5" />
    <rect x="6.2" y="5" width="2.2" height="10" rx="1.1" fill="#5146A5" />
    <rect x="10.4" y="2" width="2.4" height="16" rx="1.2" fill="#25234F" />
    <rect x="14.8" y="5" width="2.2" height="10" rx="1.1" fill="#5146A5" />
    <rect x="19" y="7.5" width="2.2" height="5" rx="1.1" fill="#5146A5" />
  </svg>
);

export const Dashboard: React.FC = () => {
  const {
    profile,
    metrics,
    alerts,
    recommendedActions,
    transactions,
    ledger,
    customers,
    suppliers,
    setActiveTab,
    setTwinInitialOffer,
    setNegotiationInitialData,
    setShowVoiceModal,
    setSelectedInvoiceTx,
  } = useFinancial();

  const tr = getTranslations(profile.preferredLanguage);

  const [chartTab, setChartTab] = useState<'forecast' | 'margins'>('forecast');
  const [obligationsTab, setObligationsTab] = useState<'payables' | 'receivables'>('payables');
  const [selectedTwinScenario, setSelectedTwinScenario] =
    useState<TwinScenarioOption>('supplier_purchase');

  // Active customers & suppliers derived strictly from shared records
  const activeReceivableCustomers = useMemo(
    () =>
      customers
        .filter(c => c.outstandingBalance > 0)
        .sort((a, b) => b.daysOverdue - a.daysOverdue),
    [customers]
  );

  const activePayableSuppliers = useMemo(
    () =>
      suppliers
        .filter(s => s.outstandingBalance > 0)
        .sort((a, b) => a.dueWithinDays - b.dueWithinDays),
    [suppliers]
  );

  // Distinguish total trade payables from supplier tranches due within 7 days
  const payablesDueIn7DaysList = useMemo(
    () => activePayableSuppliers.filter(s => getSupplierDueWithin7Days(s) > 0),
    [activePayableSuppliers]
  );

  const supplierPayablesDueIn7Days = useMemo(
    () =>
      metrics.sevenDaySupplierPayables ??
      payablesDueIn7DaysList.reduce((sum, s) => sum + getSupplierDueWithin7Days(s), 0),
    [metrics.sevenDaySupplierPayables, payablesDueIn7DaysList]
  );

  const operatingObligationsDueIn7DaysList = useMemo(
    () =>
      (profile.sevenDayOperatingObligations ?? [])
        .filter(o => o.dueWithinDays <= 7 && o.amount > 0)
        .sort((a, b) => a.dueWithinDays - b.dueWithinDays),
    [profile.sevenDayOperatingObligations]
  );

  const operatingObligationsDueIn7Days = useMemo(
    () =>
      metrics.sevenDayOperatingObligations ??
      operatingObligationsDueIn7DaysList.reduce((sum, o) => sum + o.amount, 0),
    [metrics.sevenDayOperatingObligations, operatingObligationsDueIn7DaysList]
  );

  const totalSevenDayObligations =
    metrics.sevenDayObligationsTotal ??
    supplierPayablesDueIn7Days + operatingObligationsDueIn7Days;

  const overdueReceivablesTotal = useMemo(
    () =>
      activeReceivableCustomers
        .filter(c => c.daysOverdue > 0)
        .reduce((sum, c) => sum + c.outstandingBalance, 0),
    [activeReceivableCustomers]
  );

  // Deterministic 7-Day Cash Flow Forecast derived exclusively from live cash minus scheduled 7-day obligations (conservative ₹0 expected inflows)
  const hasForecastData =
    ledger.length > 0 || metrics.cashBalance > 0 || totalSevenDayObligations > 0;

  const sevenDayForecast = useMemo<ForecastPoint[]>(() => {
    let runningCash = metrics.cashBalance;
    const points: ForecastPoint[] = [
      {
        day: tr.todayLabel.replace(/:$/, ''),
        projectedCash: runningCash,
        outflow: 0,
        note: tr.liveCashNote,
      },
    ];

    for (let dayNum = 1; dayNum <= 7; dayNum++) {
      const suppDueToday = activePayableSuppliers.filter(
        s => s.dueWithinDays === dayNum && getSupplierDueWithin7Days(s) > 0
      );
      const opDueToday = operatingObligationsDueIn7DaysList.filter(
        o => o.dueWithinDays === dayNum
      );

      const suppOutflow = suppDueToday.reduce(
        (sum, s) => sum + getSupplierDueWithin7Days(s),
        0
      );
      const opOutflow = opDueToday.reduce((sum, o) => sum + o.amount, 0);
      const dayOutflow = suppOutflow + opOutflow;
      runningCash = runningCash - dayOutflow;

      const notes: string[] = [
        ...suppDueToday.map(
          s => `${s.name} (${formatINR(getSupplierDueWithin7Days(s))})`
        ),
        ...opDueToday.map(o => `${o.label} (${formatINR(o.amount)})`),
      ];

      points.push({
        day: `${tr.dayPrefix} ${dayNum}`,
        projectedCash: runningCash,
        outflow: dayOutflow,
        note:
          notes.length > 0
            ? `${tr.duePrefix} ${notes.join(', ')}`
            : tr.noScheduledNote,
      });
    }
    return points;
  }, [metrics.cashBalance, activePayableSuppliers, operatingObligationsDueIn7DaysList, tr]);

  const projectedDay7Cash =
    metrics.projectedSevenDayCash ??
    sevenDayForecast[sevenDayForecast.length - 1]?.projectedCash ??
    metrics.cashBalance;
  const cashCovers7Days = projectedDay7Cash >= 0;

  // Revenue vs Margin Anatomy (derived strictly from recorded ledger accounts)
  const marginComparisonData = useMemo(
    () => [
      { category: 'Sales', amount: metrics.totalRevenue, fill: '#5146A5' },
      ...(metrics.cogsRecorded
        ? [{ category: 'COGS', amount: metrics.cogs, fill: '#8B80E0' }]
        : []),
      { category: 'Expenses', amount: metrics.totalExpenses, fill: '#DC2626' },
      {
        category: metrics.isProfitabilityProvisional ? 'Prov. Profit' : 'Net Profit',
        amount: Math.max(0, metrics.netProfit),
        fill: '#16A34A',
      },
    ],
    [metrics]
  );

  // Priority supplier offer context for launching the supported Digital Twin simulation
  const defaultTwinSupplier =
    suppliers[0]?.name || 'Kanchipuram Weavers';

  const handleRunSupportedSimulation = () => {
    setTwinInitialOffer({
      supplierName: defaultTwinSupplier,
      quoteAmount: 20000,
      discountPercent: 5,
      upfrontAmount: Math.min(10000, Math.max(0, metrics.cashBalance)),
    });
    setActiveTab('twin');
  };

  const handleOpenNegotiation = (supplierName?: string, amount?: number, isRestructure = false) => {
    if (supplierName) {
      setNegotiationInitialData({
        supplierName,
        quoteAmount: amount || 20000,
        discountPercent: 5,
        proposedUpfront: Math.round((amount || 20000) * 0.5),
        isRestructureExisting: isRestructure,
      });
    }
    setActiveTab('negotiation');
  };

  const urgentAlertsCount = alerts.filter(
    a => a.level === 'CRITICAL' || a.level === 'WARNING'
  ).length;

  const voiceExamplePrompt = tr.voicePrompt;

  return (
    <div className="space-y-5 pb-10">
      {/* Prominent Wispr Flow Voice Entry Bar */}
      <button
        type="button"
        onClick={() => setShowVoiceModal(true)}
        className="w-full flex items-center justify-between gap-3 bg-white hover:bg-[#FDFCFE] border border-[#DCD8FA] hover:border-[#5146A5]/60 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-xs hover:shadow-sm transition-all text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6B5CE7] to-[#5146A5] flex items-center justify-center text-white shrink-0 shadow-xs ring-4 ring-[#EDEAFB] group-hover:scale-105 transition-transform">
            <Mic className="w-5 h-5" />
          </div>
          <span className="text-xs sm:text-sm text-[#25234F]/80 font-medium truncate">
            {voiceExamplePrompt}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#EDEAFB] group-hover:bg-[#DCD8FA] text-[#25234F] text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
          <WisprWaveformMini />
          <span>Wispr Flow</span>
        </span>
      </button>

      {/* Main Command Centre Layout: Left/Center Overview + Right Flagship Digital Twin */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT / CENTER WORKSPACE (8 columns on xl) */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Row 1: Five Compact Financial KPI Cards */}
          <section aria-label="Financial overview">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* 1. Available Cash */}
              <div className="rounded-2xl p-3.5 bg-[#EDFBF2] border border-[#CBEFD8] shadow-2xs flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-white/80 flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4 text-[#16A34A]" />
                  </div>
                  <span className="text-xs font-semibold text-[#25234F]/85 truncate">
                    {tr.kpiCash}
                  </span>
                </div>
                <div className="text-lg sm:text-[19px] font-extrabold text-[#25234F] font-mono tabular-nums mt-2 tracking-tight truncate">
                  {formatINR(metrics.cashBalance)}
                </div>
                <div
                  className={`flex items-center gap-1 text-[11px] font-semibold mt-1.5 truncate ${
                    cashCovers7Days ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {cashCovers7Days ? (
                    <>
                      <ArrowUp className="w-3 h-3 shrink-0" />
                      <span className="truncate">{tr.kpiCashCovers}</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span className="truncate">{tr.kpiCashShortfall}</span>
                    </>
                  )}
                </div>
              </div>

              {/* 2. Trade Receivables */}
              <button
                type="button"
                onClick={() => setActiveTab('accounting')}
                className="rounded-2xl p-3.5 bg-white border border-[#E8E2DC] hover:border-[#DCD8FA] shadow-2xs flex flex-col justify-between text-left transition-colors min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#F4F2FD] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-[#5146A5]" />
                  </div>
                  <span className="text-xs font-semibold text-[#25234F]/85 truncate">
                    {tr.kpiReceivables}
                  </span>
                </div>
                <div className="text-lg sm:text-[19px] font-extrabold text-[#25234F] font-mono tabular-nums mt-2 tracking-tight truncate">
                  {formatINR(metrics.accountsReceivable)}
                </div>
                <div className="text-[11px] font-medium text-[#5146A5] mt-1.5 truncate">
                  {activeReceivableCustomers.length}{' '}
                  {activeReceivableCustomers.length === 1 ? tr.customerSingular : tr.customerPlural}
                </div>
              </button>

              {/* 3. Trade Payables (Distinguishing Total Payables vs 7-Day Obligations) */}
              <button
                type="button"
                onClick={() => setActiveTab('accounting')}
                className="rounded-2xl p-3.5 bg-[#FEF2F2] border border-[#FECACA] hover:border-[#DC2626]/50 shadow-2xs flex flex-col justify-between text-left transition-colors min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-white/80 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4 text-[#DC2626]" />
                  </div>
                  <span className="text-xs font-semibold text-[#25234F]/85 truncate">
                    {tr.kpiPayables}
                  </span>
                </div>
                <div className="text-lg sm:text-[19px] font-extrabold text-[#25234F] font-mono tabular-nums mt-2 tracking-tight truncate">
                  {formatINR(metrics.accountsPayable)}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] mt-1.5 truncate">
                  <Calendar className="w-3 h-3 shrink-0" />
                  <span className="truncate font-mono tabular-nums">
                    {supplierPayablesDueIn7Days > 0
                      ? `${formatINR(supplierPayablesDueIn7Days)} ${tr.dueIn7dSuffix}`
                      : tr.zeroDueIn7d}
                  </span>
                </div>
              </button>

              {/* 4. Inventory */}
              <div className="rounded-2xl p-3.5 bg-white border border-[#E8E2DC] shadow-2xs flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#F4F2FD] flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4 text-[#5146A5]" />
                  </div>
                  <span className="text-xs font-semibold text-[#25234F]/85 truncate">
                    {tr.kpiInventory}
                  </span>
                </div>
                <div className="text-lg sm:text-[19px] font-extrabold text-[#25234F] font-mono tabular-nums mt-2 tracking-tight truncate">
                  {formatINR(metrics.inventoryValue)}
                </div>
                <div className="text-[11px] font-medium text-[#25234F]/60 mt-1.5 truncate">
                  {tr.inventorySub}
                </div>
              </div>

              {/* 5. Working Capital */}
              <div className="col-span-2 sm:col-span-1 rounded-2xl p-3.5 bg-[#F4F2FD] border border-[#DCD8FA] shadow-2xs flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-white/85 flex items-center justify-center shrink-0">
                    <Coins className="w-4 h-4 text-[#5146A5]" />
                  </div>
                  <span className="text-xs font-semibold text-[#25234F]/85 truncate">
                    {tr.kpiWorkingCapital}
                  </span>
                </div>
                <div className="text-lg sm:text-[19px] font-extrabold text-[#25234F] font-mono tabular-nums mt-2 tracking-tight truncate">
                  {formatINR(metrics.workingCapital)}
                </div>
                <div className="text-[11px] font-medium text-[#5146A5] mt-1.5 leading-tight truncate">
                  {tr.workingCapitalSub}
                </div>
              </div>
            </div>
          </section>

          {/* Row 2: 7-Day Cash Flow Forecast + Key Financial Insights */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* 7-Day Cash Flow Forecast (with toggle to preserved Revenue & Margin Anatomy) */}
            <div className="md:col-span-7 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <TrendingUp className="w-[18px] h-[18px] text-[#5146A5] shrink-0" />
                  <h2 className="text-[15px] font-bold text-[#25234F] truncate">
                    {chartTab === 'forecast' ? tr.forecastTitle : tr.marginTitle}
                  </h2>
                </div>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#FAF7F5] border border-[#E8E2DC]">
                  <button
                    type="button"
                    onClick={() => setChartTab('forecast')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      chartTab === 'forecast'
                        ? 'bg-white text-[#25234F] shadow-2xs'
                        : 'text-[#25234F]/65 hover:text-[#25234F]'
                    }`}
                  >
                    {tr.tab7DayForecast}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartTab('margins')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      chartTab === 'margins'
                        ? 'bg-white text-[#25234F] shadow-2xs'
                        : 'text-[#25234F]/65 hover:text-[#25234F]'
                    }`}
                  >
                    {tr.tabRevenueMargin}
                  </button>
                </div>
              </div>

              {chartTab === 'forecast' ? (
                hasForecastData ? (
                  <>
                    {/* Callout summary strip matching mockup's Today vs Day 7 highlights */}
                    <div className="flex items-center justify-between gap-3 mb-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[#25234F]/60 font-medium">{tr.todayLabel}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#5146A5] text-white font-mono tabular-nums font-bold">
                          {formatINR(metrics.cashBalance)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#25234F]/60 font-medium">{tr.day7ProjectedLabel}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-white font-mono tabular-nums font-bold ${
                            projectedDay7Cash < 0
                              ? 'bg-[#DC2626]'
                              : projectedDay7Cash < 10000
                              ? 'bg-[#D97706]'
                              : 'bg-[#16A34A]'
                          }`}
                        >
                          {formatINR(projectedDay7Cash)}
                        </span>
                      </div>
                    </div>

                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={sevenDayForecast}
                          margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="vaakCashArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#5146A5" stopOpacity={0.28} />
                              <stop offset="95%" stopColor="#DCD8FA" stopOpacity={0.04} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#EFEAE4"
                          />
                          <XAxis
                            dataKey="day"
                            stroke="#6B688A"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis
                            stroke="#6B688A"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={val => formatCompactINR(Number(val))}
                          />
                          <Tooltip
                            content={({ active, payload, label }) => {
                              if (!active || !payload || !payload.length) return null;
                              const point = payload[0].payload as ForecastPoint;
                              return (
                                <div className="bg-[#25234F] text-white rounded-xl px-3 py-2 text-xs shadow-lg border border-white/10">
                                  <div className="font-semibold text-[#DCD8FA]">{label}</div>
                                  <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
                                    {formatINR(point.projectedCash)}
                                  </div>
                                  {point.note && (
                                    <div className="text-[11px] text-[#DCD8FA]/80 mt-0.5 max-w-[200px]">
                                      {point.note}
                                    </div>
                                  )}
                                </div>
                              );
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="projectedCash"
                            stroke="#5146A5"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#vaakCashArea)"
                            dot={{ r: 4, fill: '#5146A5', stroke: '#FFFFFF', strokeWidth: 2 }}
                            activeDot={{ r: 6, fill: '#5146A5', stroke: '#DCD8FA', strokeWidth: 3 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <p className="text-[11px] text-[#25234F]/55 mt-2">
                      {tr.forecastFootnotePrefix} {formatINR(totalSevenDayObligations)} {tr.forecastFootnoteObligations} ({formatINR(supplierPayablesDueIn7Days)} {tr.forecastFootnoteSuppliers}
                      {operatingObligationsDueIn7Days > 0 ? ` + ${formatINR(operatingObligationsDueIn7Days)} ${tr.forecastFootnoteWages}` : ''}). {tr.forecastFootnoteInflows}
                    </p>
                  </>
                ) : (
                  <div className="h-52 flex flex-col items-center justify-center text-center p-4 bg-[#FAF7F5] rounded-xl">
                    <Info className="w-5 h-5 text-[#5146A5] mb-1.5" />
                    <p className="text-xs font-semibold text-[#25234F]">
                      {tr.insufficientForecastTitle}
                    </p>
                    <p className="text-[11px] text-[#25234F]/65 mt-0.5 max-w-xs">
                      {tr.insufficientForecastDesc}
                    </p>
                  </div>
                )
              ) : metrics.totalRevenue > 0 || metrics.totalExpenses > 0 ? (
                <>
                  {metrics.isProfitabilityProvisional && (
                    <div className="mb-2.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                      <span className="font-bold">{tr.provisionalBannerTitle}</span> {tr.provisionalBannerDesc}
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                    <div className="p-2 rounded-lg bg-[#FAF7F5]">
                      <div className="text-[10.5px] text-[#25234F]/60">
                        {metrics.isProfitabilityProvisional ? tr.cogsStatusLabel : tr.grossMarginLabel}
                      </div>
                      <div className="font-mono tabular-nums font-bold text-[#5146A5]">
                        {metrics.isProfitabilityProvisional
                          ? tr.missingLabel
                          : `${metrics.grossMarginPercent}%`}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#FAF7F5]">
                      <div className="text-[10.5px] text-[#25234F]/60">
                        {metrics.isProfitabilityProvisional ? tr.provisionalProfitLabel : tr.netProfitLabel}
                      </div>
                      <div className="font-mono tabular-nums font-bold text-[#16A34A]">
                        {formatINR(metrics.netProfit)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#FAF7F5]">
                      <div className="text-[10.5px] text-[#25234F]/60">{tr.recordedSalesLabel}</div>
                      <div className="font-mono tabular-nums font-bold text-[#25234F]">
                        {formatINR(metrics.totalRevenue)}
                      </div>
                    </div>
                  </div>

                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={marginComparisonData}
                        margin={{ top: 6, right: 8, left: -12, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFEAE4" />
                        <XAxis
                          dataKey="category"
                          stroke="#6B688A"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          stroke="#6B688A"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={val => formatCompactINR(Number(val))}
                        />
                        <Tooltip
                          formatter={(val: unknown) => [formatINR(Number(val) || 0), 'Amount']}
                          contentStyle={{
                            backgroundColor: '#25234F',
                            borderRadius: '10px',
                            border: 'none',
                            color: '#FFFFFF',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={44}>
                          {marginComparisonData.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <div className="h-52 flex flex-col items-center justify-center text-center p-4 bg-[#FAF7F5] rounded-xl">
                  <Info className="w-5 h-5 text-[#5146A5] mb-1.5" />
                  <p className="text-xs font-semibold text-[#25234F]">
                    {tr.noPeriodPnlTitle}
                  </p>
                  <p className="text-[11px] text-[#25234F]/65 mt-0.5 max-w-xs">
                    {tr.noPeriodPnlDesc}
                  </p>
                </div>
              )}
            </div>

            {/* Key Financial Insights */}
            <div className="md:col-span-5 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col">
              <div className="flex items-center gap-2 mb-3.5">
                <Lightbulb className="w-[18px] h-[18px] text-[#5146A5] shrink-0" />
                <h2 className="text-[15px] font-bold text-[#25234F]">{tr.keyInsightsTitle}</h2>
              </div>

              <ul className="space-y-3 text-[13px] text-[#25234F] flex-1">
                <li className="flex items-start gap-2.5">
                  {cashCovers7Days ? (
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  )}
                  <span className="leading-snug">
                    {cashCovers7Days ? (
                      <>
                        {tr.insightBufferPrefix}{' '}
                        <strong className="font-mono tabular-nums">
                          {formatINR(projectedDay7Cash)}
                        </strong>{' '}
                        {tr.insightBufferSuffix}
                      </>
                    ) : (
                      <>
                        {tr.insightShortfallPrefix}{' '}
                        <strong className="font-mono tabular-nums text-[#DC2626]">
                          {formatINR(Math.abs(projectedDay7Cash))}
                        </strong>{' '}
                        {tr.insightShortfallSuffix}
                      </>
                    )}
                  </span>
                </li>

                <li className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    <strong className="font-mono tabular-nums">
                      {formatINR(totalSevenDayObligations)}
                    </strong>{' '}
                    {tr.insightObligationsSuffix} ({formatINR(supplierPayablesDueIn7Days)} {tr.insightSupplierWord}
                    {operatingObligationsDueIn7Days > 0
                      ? ` + ${formatINR(operatingObligationsDueIn7Days)} ${tr.insightWagesWord}`
                      : ''}
                    ; {formatINR(metrics.accountsPayable)} {tr.insightTotalPayables})
                  </span>
                </li>

                <li className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#5146A5] shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {tr.insightReceivablesPrefix}{' '}
                    <strong className="font-mono tabular-nums">
                      {formatINR(metrics.accountsReceivable)}
                    </strong>{' '}
                    ({activeReceivableCustomers.length}{' '}
                    {activeReceivableCustomers.length === 1 ? tr.customerSingular : tr.customerPlural}
                    {overdueReceivablesTotal > 0
                      ? `, ${formatINR(overdueReceivablesTotal)} ${tr.insightOverdueSuffix}`
                      : ''}
                    )
                  </span>
                </li>

                <li className="flex items-start gap-2.5">
                  <Package className="w-4 h-4 text-[#5146A5] shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {tr.insightInventoryLabel}{' '}
                    <strong className="font-mono tabular-nums">
                      {formatINR(metrics.inventoryValue)}
                    </strong>{' '}
                    · {tr.insightWorkingCapitalLabel}{' '}
                    <strong className="font-mono tabular-nums">
                      {formatINR(metrics.workingCapital)}
                    </strong>
                  </span>
                </li>

                <li className="flex items-start gap-2.5">
                  <Coins className="w-4 h-4 text-[#5146A5] shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {metrics.totalRevenue > 0 ? (
                      metrics.isProfitabilityProvisional ? (
                        <>
                          {tr.insightPeriodSales}{' '}
                          <strong className="font-mono tabular-nums">
                            {formatINR(metrics.totalRevenue)}
                          </strong>{' '}
                          · {tr.insightProvProfit}{' '}
                          <strong className="font-mono tabular-nums text-[#D97706]">
                            {formatINR(metrics.netProfit)}
                          </strong>{' '}
                          {tr.insightCogsMissing}
                        </>
                      ) : (
                        <>
                          {tr.insightNetProfit}{' '}
                          <strong className="font-mono tabular-nums text-[#16A34A]">
                            {formatINR(metrics.netProfit)}
                          </strong>{' '}
                          ({metrics.netMarginPercent}% {tr.insightMarginOn}{' '}
                          <span className="font-mono tabular-nums">
                            {formatINR(metrics.totalRevenue)}
                          </span>{' '}
                          {tr.insightSalesWord}
                        </>
                      )
                    ) : (
                      tr.insightNoPeriodPnl
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* Row 3: Recent Transactions + Proactive Risk Alerts */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Recent Transactions */}
            <div className="md:col-span-6 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-[18px] h-[18px] text-[#5146A5] shrink-0" />
                  <h2 className="text-[15px] font-bold text-[#25234F] truncate">
                    {tr.recentTxTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('transactions')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F2FD] hover:bg-[#DCD8FA]/70 text-xs font-semibold text-[#5146A5] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{tr.viewAll}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {transactions.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-xs font-semibold text-[#25234F]">{tr.noTxRecorded}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('transactions')}
                    className="mt-2 text-xs font-semibold text-[#5146A5] hover:underline"
                  >
                    {tr.recordFirstTx}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#EFEAE4]">
                  {transactions.slice(0, 4).map(tx => {
                    const isInflow =
                      tx.type === 'CASH_SALE' ||
                      tx.type === 'CREDIT_SALE' ||
                      tx.type === 'CUSTOMER_COLLECTION';
                    const isPurchase =
                      tx.type === 'PURCHASE' || tx.type === 'INVENTORY_PURCHASE';

                    const typeLabel = tx.type
                      .replace(/_/g, ' ')
                      .toLowerCase()
                      .replace(/\b\w/g, ch => ch.toUpperCase());

                    return (
                      <div
                        key={tx.id}
                        className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                              isInflow
                                ? 'bg-[#EDFBF2] text-[#16A34A]'
                                : isPurchase
                                ? 'bg-[#F4F2FD] text-[#5146A5]'
                                : 'bg-[#FEF2F2] text-[#DC2626]'
                            }`}
                          >
                            {isInflow ? (
                              <ArrowUp className="w-4 h-4" />
                            ) : isPurchase ? (
                              <Package className="w-4 h-4" />
                            ) : (
                              <ArrowDown className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-[#25234F] truncate">
                              {typeLabel} – {tx.counterparty}
                            </div>
                            <div className="text-xs text-[#25234F]/65 truncate mt-0.5">
                              <span className="font-mono tabular-nums font-semibold text-[#25234F]/85">
                                {formatINR(tx.amount)}
                              </span>{' '}
                              · {tx.paymentStatus === 'PAID' ? tr.settledLabel : tr.pendingLabel}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <span className="text-[11px] text-[#25234F]/55 font-mono tabular-nums">
                            {tx.date}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceTx(tx)}
                            className="text-[11px] font-semibold text-[#5146A5] hover:underline"
                          >
                            {tr.invoiceLabel}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Proactive Risk Alerts */}
            <div
              id="risk-alerts-section"
              className="md:col-span-6 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Bell className="w-[18px] h-[18px] text-[#25234F] shrink-0" />
                  <h2 className="text-[15px] font-bold text-[#25234F] truncate">
                    {tr.riskAlertsTitle}
                  </h2>
                </div>
                <span
                  className={`text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                    urgentAlertsCount > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                  }`}
                >
                  {urgentAlertsCount > 0
                    ? `${urgentAlertsCount} ${tr.activeSuffix}`
                    : `${alerts.length} ${tr.statusSuffix}`}
                </span>
              </div>

              {alerts.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
                  <CheckCircle2 className="w-6 h-6 text-[#16A34A] mb-1.5" />
                  <p className="text-xs font-semibold text-[#25234F]">{tr.noRiskAlertsTitle}</p>
                  <p className="text-[11px] text-[#25234F]/60 mt-0.5">
                    {tr.noRiskAlertsDesc}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#EFEAE4]">
                  {alerts.map(alert => {
                    const isCritical = alert.level === 'CRITICAL';
                    const isWarning = alert.level === 'WARNING';

                    return (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          if (alert.actionType === 'TWIN_SIMULATION') setActiveTab('twin');
                          else if (
                            alert.actionType === 'VIEW_RECEIVABLES' ||
                            alert.actionType === 'VIEW_PAYABLES'
                          )
                            setActiveTab('accounting');
                          else if (alert.actionType === 'NEGOTIATE')
                            handleOpenNegotiation('Kanchipuram Weavers', 25000, true);
                          else setActiveTab('alerts');
                        }}
                        className="w-full py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F5] -mx-2 px-2 rounded-xl transition-colors group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              isCritical
                                ? 'bg-[#FEF2F2] text-[#DC2626]'
                                : isWarning
                                ? 'bg-amber-50 text-[#D97706]'
                                : 'bg-[#EDFBF2] text-[#16A34A]'
                            }`}
                          >
                            {isCritical || isWarning ? (
                              <AlertTriangle className="w-4 h-4" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-[#25234F] leading-snug">
                              {alert.title}
                            </div>
                            <div className="text-xs text-[#25234F]/65 mt-0.5 line-clamp-2 leading-snug">
                              {alert.message}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#25234F]/40 group-hover:text-[#5146A5] shrink-0 transition-colors" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Row 4: Upcoming Financial Obligations + Prioritized Next Best Actions */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Upcoming Financial Obligations (with Overdue Receivables toggle to preserve both registers) */}
            <div className="md:col-span-6 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Clock className="w-[18px] h-[18px] text-[#D97706] shrink-0" />
                  <h2 className="text-[15px] font-bold text-[#25234F] truncate">
                    {tr.upcomingObligationsTitle}
                  </h2>
                </div>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#FAF7F5] border border-[#E8E2DC]">
                  <button
                    type="button"
                    onClick={() => setObligationsTab('payables')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      obligationsTab === 'payables'
                        ? 'bg-white text-[#25234F] shadow-2xs'
                        : 'text-[#25234F]/65 hover:text-[#25234F]'
                    }`}
                  >
                    {tr.payablesTab} ({activePayableSuppliers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setObligationsTab('receivables')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      obligationsTab === 'receivables'
                        ? 'bg-white text-[#25234F] shadow-2xs'
                        : 'text-[#25234F]/65 hover:text-[#25234F]'
                    }`}
                  >
                    {tr.receivablesTab} ({activeReceivableCustomers.length})
                  </button>
                </div>
              </div>

              {obligationsTab === 'payables' ? (
                activePayableSuppliers.length === 0 && operatingObligationsDueIn7DaysList.length === 0 ? (
                  <p className="text-xs text-[#25234F]/65 py-6 text-center">
                    {tr.noObligationsMsg}
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFEAE4]">
                    {activePayableSuppliers.map(supp => {
                      const due7 = getSupplierDueWithin7Days(supp);
                      const isUrgent = due7 > 0;
                      return (
                        <div
                          key={supp.id}
                          className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-[#25234F] truncate">
                              {supp.name}
                            </div>
                            <div className="text-xs mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span
                                className={
                                  isUrgent
                                    ? 'text-[#DC2626] font-semibold'
                                    : 'text-[#25234F]/65 font-medium'
                                }
                              >
                                {isUrgent
                                  ? `${formatINR(due7)} · ${tr.dueInDaysPrefix} ${supp.dueWithinDays} ${tr.daysWord}`
                                  : `${tr.dueInDaysPrefix} ${supp.dueWithinDays} ${tr.daysWord}`}
                              </span>
                              <span className="text-[#25234F]/35">·</span>
                              <span className="text-[#25234F]/60 font-mono tabular-nums text-[11px]">
                                {tr.totalLabel} {formatINR(supp.outstandingBalance)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[13px] font-mono tabular-nums font-bold text-[#25234F]">
                              {formatINR(isUrgent ? due7 : supp.outstandingBalance)}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenNegotiation(supp.name, isUrgent ? due7 : supp.outstandingBalance, true)
                              }
                              className="text-[11px] font-semibold text-[#5146A5] hover:underline mt-0.5"
                            >
                              {tr.staggerNegotiate}
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {operatingObligationsDueIn7DaysList.map(obl => (
                      <div
                        key={obl.id}
                        className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#25234F] truncate">
                            {obl.label}
                          </div>
                          <div className="text-xs mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[#DC2626] font-semibold">
                              {tr.dueInDaysPrefix} {obl.dueWithinDays} {tr.daysWord}
                            </span>
                            <span className="text-[#25234F]/35">·</span>
                            <span className="text-[#25234F]/60 text-[11px]">
                              {obl.category}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[13px] font-mono tabular-nums font-bold text-[#25234F]">
                            {formatINR(obl.amount)}
                          </div>
                          <span className="text-[11px] font-medium text-[#25234F]/55">
                            {tr.sevenDayObligationTag}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : activeReceivableCustomers.length === 0 ? (
                <p className="text-xs text-[#25234F]/65 py-6 text-center">
                  {tr.allReceivablesSettled}
                </p>
              ) : (
                <div className="divide-y divide-[#EFEAE4]">
                  {activeReceivableCustomers.map(cust => (
                    <div
                      key={cust.id}
                      className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#25234F] truncate">
                          {cust.name}
                        </div>
                        <div className="text-xs mt-0.5 flex items-center gap-1.5">
                          <span className="text-[#25234F]/60 truncate">{cust.city}</span>
                          <span className="text-[#25234F]/35">·</span>
                          <span
                            className={
                              cust.daysOverdue > 15
                                ? 'text-[#DC2626] font-semibold'
                                : cust.daysOverdue > 0
                                ? 'text-[#D97706] font-medium'
                                : 'text-[#16A34A] font-medium'
                            }
                          >
                            {cust.daysOverdue > 0
                              ? `${cust.daysOverdue} ${tr.daysWord} ${tr.overdueSuffix}`
                              : tr.currentLabel}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13px] font-mono tabular-nums font-bold text-[#25234F]">
                          {formatINR(cust.outstandingBalance)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('accounting')}
                          className="text-[11px] font-semibold text-[#16A34A] hover:underline mt-0.5"
                        >
                          {tr.collectPayment}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Prioritized Next Best Actions */}
            <div className="md:col-span-6 bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileSpreadsheet className="w-[18px] h-[18px] text-[#5146A5] shrink-0" />
                  <h2 className="text-[15px] font-bold text-[#25234F] truncate">
                    {tr.nextBestActionsTitle}
                  </h2>
                </div>
              </div>

              {recommendedActions.length === 0 ? (
                <p className="text-xs text-[#25234F]/65 py-6 text-center">
                  {tr.noUrgentActions}
                </p>
              ) : (
                <div className="divide-y divide-[#EFEAE4]">
                  {recommendedActions.map(action => (
                    <div
                      key={action.id}
                      className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                          <span
                            className={
                              action.priority === 'HIGH'
                                ? 'text-[#DC2626]'
                                : 'text-[#D97706]'
                            }
                          >
                            {action.priority === 'HIGH' ? tr.highPriority : tr.mediumPriority}
                          </span>
                        </div>
                        <div className="text-[13px] font-bold text-[#25234F] mt-0.5 leading-snug">
                          {action.title}
                        </div>
                        <div className="text-xs text-[#25234F]/65 mt-0.5 leading-snug">
                          {action.impact}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (action.targetView === 'twin' && action.contextData) {
                            setTwinInitialOffer({
                              supplierName: String(
                                action.contextData.supplierName || defaultTwinSupplier
                              ),
                              quoteAmount: Number(action.contextData.quote || 20000),
                              discountPercent: Number(action.contextData.discount || 5),
                              upfrontAmount: Math.min(10000, Math.max(0, metrics.cashBalance)),
                            });
                          }
                          setActiveTab(action.targetView);
                        }}
                        className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#F4F2FD] hover:bg-[#5146A5] text-[#5146A5] hover:text-white text-[11px] font-semibold transition-colors whitespace-nowrap mt-1"
                      >
                        {action.actionLabel}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT-HAND FLAGSHIP PANEL: Explore Your Next Move — Financial Digital Twin (4 columns on xl) */}
        <aside className="xl:col-span-4 space-y-4 xl:sticky xl:top-5">
          <div className="bg-white rounded-2xl border border-[#E8E2DC] shadow-sm overflow-hidden">
            {/* Dark Deep Indigo Header */}
            <div className="bg-gradient-to-br from-[#25234F] to-[#3A3282] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-[#DCD8FA]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[17px] font-extrabold tracking-tight leading-tight text-white">
                    {tr.twinPanelTitle}
                  </h2>
                  <p className="text-xs text-[#DCD8FA]/85 font-medium mt-0.5">
                    {tr.twinPanelSub}
                  </p>
                </div>
              </div>
            </div>

            {/* Panel Body */}
            <div className="p-5 space-y-3.5">
              <p className="text-[13px] text-[#25234F]/80 leading-relaxed font-medium">
                {tr.twinPanelDesc}
              </p>

              {/* Scenario Entry Cards */}
              <div className="space-y-2.5">
                {/* 1. Supplier Purchase — Supported */}
                <button
                  type="button"
                  onClick={() => setSelectedTwinScenario('supplier_purchase')}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5] ${
                    selectedTwinScenario === 'supplier_purchase'
                      ? 'bg-[#F4F2FD] border-[#5146A5] shadow-2xs'
                      : 'bg-white border-[#E8E2DC] hover:border-[#DCD8FA] hover:bg-[#FAF7F5]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white border border-[#DCD8FA] flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-[#5146A5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-[#25234F] leading-tight">
                        {tr.twinCardSupplierTitle}
                      </div>
                      <div className="text-xs text-[#25234F]/65 mt-0.5 truncate">
                        {tr.twinCardSupplierSub}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      selectedTwinScenario === 'supplier_purchase'
                        ? 'bg-[#5146A5] text-white'
                        : 'text-[#25234F]/45'
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>

                {/* 2. Delayed Collection — Planned / Unsupported (clearly distinguished) */}
                <button
                  type="button"
                  onClick={() => setSelectedTwinScenario('delayed_collection')}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5] ${
                    selectedTwinScenario === 'delayed_collection'
                      ? 'bg-[#FAF7F5] border-[#5146A5]/60'
                      : 'bg-white border-[#E8E2DC] hover:border-[#DCD8FA] hover:bg-[#FAF7F5]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#FAF7F5] border border-[#E8E2DC] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-[#25234F]/70" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-bold text-[#25234F] leading-tight">
                          {tr.twinCardDelayTitle}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#25234F]/50">
                          {tr.comingSoonTag}
                        </span>
                      </div>
                      <div className="text-xs text-[#25234F]/65 mt-0.5 truncate">
                        {tr.twinCardDelaySub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#25234F]/40 shrink-0" />
                </button>

                {/* 3. Additional Expense — Planned / Unsupported (clearly distinguished) */}
                <button
                  type="button"
                  onClick={() => setSelectedTwinScenario('additional_expense')}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5] ${
                    selectedTwinScenario === 'additional_expense'
                      ? 'bg-[#FAF7F5] border-[#5146A5]/60'
                      : 'bg-white border-[#E8E2DC] hover:border-[#DCD8FA] hover:bg-[#FAF7F5]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#FAF7F5] border border-[#E8E2DC] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-[#25234F]/70" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-bold text-[#25234F] leading-tight">
                          {tr.twinCardExpenseTitle}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#25234F]/50">
                          {tr.comingSoonTag}
                        </span>
                      </div>
                      <div className="text-xs text-[#25234F]/65 mt-0.5 truncate">
                        {tr.twinCardExpenseSub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#25234F]/40 shrink-0" />
                </button>
              </div>

              {/* Contextual Scenario Info (Honest distinction between supported vs planned scenarios) */}
              {selectedTwinScenario === 'supplier_purchase' ? (
                <div className="p-3 rounded-xl bg-[#FAF7F5] border border-[#E8E2DC] text-xs text-[#25234F]/75 space-y-1">
                  <div className="font-semibold text-[#25234F]">
                    {tr.supportedComparisonTitle}
                  </div>
                  <p className="leading-snug">
                    {tr.supportedComparisonPrefix}{' '}
                    <span className="font-mono tabular-nums font-bold text-[#25234F]">
                      {formatINR(metrics.cashBalance)}
                    </span>{' '}
                    {tr.supportedComparisonSuffix}
                  </p>
                </div>
              ) : selectedTwinScenario === 'delayed_collection' ? (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-[#25234F]/80 space-y-1.5">
                  <div className="font-semibold text-[#25234F]">
                    {tr.plannedScenarioTitle}
                  </div>
                  <p className="leading-snug">
                    {tr.delayedPlannedPrefix}{' '}
                    <span className="font-mono tabular-nums font-bold">
                      {formatINR(overdueReceivablesTotal)}
                    </span>{' '}
                    {tr.delayedPlannedSuffix}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('accounting')}
                    className="text-xs font-semibold text-[#5146A5] hover:underline"
                  >
                    {tr.reviewReceivablesCta}
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-[#25234F]/80 space-y-1.5">
                  <div className="font-semibold text-[#25234F]">
                    {tr.plannedScenarioTitle}
                  </div>
                  <p className="leading-snug">
                    {tr.expensePlannedDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('transactions')}
                    className="text-xs font-semibold text-[#5146A5] hover:underline"
                  >
                    {tr.goToRecordTxCta}
                  </button>
                </div>
              )}

              {/* Primary Run Simulation CTA */}
              <button
                type="button"
                onClick={handleRunSupportedSimulation}
                className="w-full py-3 px-4 rounded-xl bg-[#5146A5] hover:bg-[#3F358C] text-white font-bold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25234F]"
              >
                <span>
                  {selectedTwinScenario === 'supplier_purchase'
                    ? tr.runSimulationCta
                    : tr.runSupplierSimCta}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Supplier Negotiation Shortcut Card */}
          <button
            type="button"
            onClick={() => handleOpenNegotiation()}
            className="w-full p-4 rounded-2xl bg-[#EDEAFB] hover:bg-[#E2DDF8] border border-[#DCD8FA] flex items-center justify-between gap-3 text-left shadow-2xs transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center shrink-0">
                <Handshake className="w-5 h-5 text-[#5146A5]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#25234F] leading-tight">
                  {tr.supplierNegCardTitle}
                </div>
                <div className="text-xs text-[#25234F]/70 mt-0.5 truncate">
                  {tr.supplierNegCardSub}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#5146A5] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </aside>
      </div>
    </div>
  );
};
