import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  FileBarChart,
  Printer,
} from 'lucide-react';
import { formatINR } from '../services/financeEngine';
import { getSupplierDueWithin7Days } from '../services/accountingEngine';
import { getTranslations } from '../services/i18n';

export const Reports: React.FC = () => {
  const { profile, metrics, customers, suppliers } = useFinancial();
  const tr = getTranslations(profile.preferredLanguage);

  const [reportType, setReportType] = useState<
    'pnl' | 'balancesheet' | 'cashflow' | 'receivables_ageing' | 'payables_ageing'
  >('pnl');

  const handlePrint = () => {
    window.print();
  };

  // Receivables Ageing Calculation
  const currentReceivables = customers.filter(c => c.daysOverdue <= 15);
  const overdue16to30 = customers.filter(c => c.daysOverdue > 15 && c.daysOverdue <= 30);
  const overdue31Plus = customers.filter(c => c.daysOverdue > 30);

  const totalCurrent = currentReceivables.reduce((s, c) => s + c.outstandingBalance, 0);
  const total16to30 = overdue16to30.reduce((s, c) => s + c.outstandingBalance, 0);
  const total31Plus = overdue31Plus.reduce((s, c) => s + c.outstandingBalance, 0);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header with Print Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-ivory-border shadow-sm print:hidden">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <FileBarChart className="w-5 h-5 text-indigo-royal" />
            <h1 className="text-xl sm:text-2xl font-black text-indigo-deep">
              {tr.reportsPageTitle}
            </h1>
          </div>
          <p className="text-xs text-indigo-deep/60">
            {tr.reportsPageSubtitle}
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>{tr.printExportBtn}</span>
        </button>
      </div>

      {/* Report Selection Tabs (hidden when printing) */}
      <div className="flex space-x-2 border-b border-ivory-border pb-2 overflow-x-auto print:hidden">
        {[
          { id: 'pnl', label: tr.reportTabPnl },
          { id: 'balancesheet', label: tr.reportTabBalanceSheet },
          { id: 'cashflow', label: tr.reportTabCashFlow },
          { id: 'receivables_ageing', label: tr.reportTabRecAgeing },
          { id: 'payables_ageing', label: tr.reportTabPayAgeing },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setReportType(t.id as typeof reportType)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              reportType === t.id
                ? 'bg-indigo-deep text-white shadow-sm'
                : 'bg-white text-indigo-deep/70 hover:bg-ivory-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* REPORT CONTENT CONTAINER */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm print:border-none print:shadow-none max-w-4xl mx-auto">
        
        {/* Printable Business Header */}
        <div className="border-b border-ivory-border pb-4 mb-6 text-center">
          <h2 className="text-xl font-extrabold text-indigo-deep">{profile.name}</h2>
          <p className="text-xs text-indigo-deep/70">{profile.tradeName} • {profile.address}, {profile.city}</p>
          <p className="text-[11px] font-mono font-semibold text-indigo-royal mt-0.5">GSTIN: {profile.gstin}</p>
        </div>

        {/* 1. PROFIT & LOSS */}
        {reportType === 'pnl' && (
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-indigo-deep border-b pb-2">
              {metrics.isProfitabilityProvisional
                ? 'Provisional Statement of Profit & Loss (P&L)'
                : 'Statement of Profit & Loss (P&L)'}
            </h3>

            {metrics.totalRevenue === 0 && metrics.totalExpenses === 0 ? (
              <div className="p-6 rounded-2xl bg-ivory-warm border border-ivory-border text-center space-y-1">
                <p className="text-sm font-bold text-indigo-deep">
                  No period revenue or expenses recorded yet
                </p>
                <p className="text-xs text-indigo-deep/65">
                  Reconciled opening balances only. Record sales, inventory costs, or expenses to generate period P&amp;L figures without fabricated history.
                </p>
              </div>
            ) : (
              <>
                {metrics.isProfitabilityProvisional && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Provisional Statement:</strong> Cost of Goods Sold (COGS) is missing for recorded sales. Missing inventory cost is not assumed to be ₹0; actual gross and net profit will be lower once COGS is posted.
                  </div>
                )}

                <table className="w-full text-xs">
                  <tbody className="divide-y divide-ivory-border">
                    <tr className="font-bold bg-ivory-warm">
                      <td className="py-2.5 px-3">A. Recorded Operating Revenue</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(metrics.totalRevenue)}</td>
                    </tr>
                    <tr className="font-bold bg-ivory-warm">
                      <td className="py-2.5 px-3">B. Cost of Goods Sold (COGS)</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {metrics.cogsRecorded ? (
                          <span className="text-financial-loss">-{formatINR(metrics.cogs)}</span>
                        ) : (
                          <span className="font-sans text-amber-700 font-semibold">Not recorded (Provisional)</span>
                        )}
                      </td>
                    </tr>
                    <tr className="font-extrabold bg-lavender-soft/30 text-indigo-deep">
                      <td className="py-3 px-3">
                        {metrics.isProfitabilityProvisional ? 'PROVISIONAL GROSS PROFIT' : 'GROSS PROFIT (A - B)'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-financial-gain">
                        {formatINR(metrics.grossProfit)}
                      </td>
                    </tr>
                    <tr className="font-bold bg-ivory-warm">
                      <td className="py-2.5 px-3">C. Recorded Operating Expenses</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-financial-loss">
                        {metrics.totalExpenses > 0 ? `-${formatINR(metrics.totalExpenses)}` : '₹0'}
                      </td>
                    </tr>
                    <tr className="font-black bg-indigo-deep text-white text-sm">
                      <td className="py-3 px-3">
                        {metrics.isProfitabilityProvisional
                          ? 'PROVISIONAL NET PROFIT BEFORE TAX (தற்காலிக நிகர லாபம்)'
                          : 'NET PROFIT BEFORE TAX (நிகர லாபம்)'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-300">
                        {formatINR(metrics.netProfit)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {/* 2. BALANCE SHEET */}
        {reportType === 'balancesheet' && (() => {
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
          const totalLiabilitiesAndEquity =
            totalCurrentLiabilities + openingOwnerEquity + metrics.netProfit;

          return (
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-indigo-deep border-b pb-2">
                {metrics.isProfitabilityProvisional
                  ? 'Provisional Balance Sheet Position'
                  : 'Balance Sheet Position'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-indigo-royal mb-2">Assets</h4>
                  <div className="space-y-2 border border-ivory-border p-4 rounded-xl">
                    <div className="flex justify-between">
                      <span>Cash &amp; Bank Balances:</span>
                      <span className="font-mono tabular-nums font-bold">{formatINR(metrics.cashBalance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trade Receivables:</span>
                      <span className="font-mono tabular-nums font-bold">{formatINR(metrics.accountsReceivable)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Inventory:</span>
                      <span className="font-mono tabular-nums font-bold">{formatINR(metrics.inventoryValue)}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-ivory-border pt-2 text-financial-gain text-sm">
                      <span>Total Assets:</span>
                      <span className="font-mono tabular-nums">{formatINR(totalAssets)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold uppercase tracking-wider text-indigo-royal mb-2">Liabilities &amp; Equity</h4>
                  <div className="space-y-2 border border-ivory-border p-4 rounded-xl">
                    <div className="flex justify-between">
                      <span>Trade Payables (Suppliers):</span>
                      <span className="font-mono tabular-nums font-bold text-financial-warning">
                        {formatINR(metrics.accountsPayable)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Other Current Liabilities:</span>
                      <span className="font-mono tabular-nums font-bold text-financial-warning">
                        {formatINR(otherCurrentLiabilities)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Owner&apos;s Equity (Opening Capital):</span>
                      <span className="font-mono tabular-nums font-bold">{formatINR(openingOwnerEquity)}</span>
                    </div>
                    {metrics.netProfit !== 0 && (
                      <div className="flex justify-between">
                        <span>
                          Current Period Profit{metrics.isProfitabilityProvisional ? ' (Provisional)' : ''}:
                        </span>
                        <span className="font-mono tabular-nums font-bold text-financial-gain">
                          {formatINR(metrics.netProfit)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold border-t border-ivory-border pt-2 text-indigo-deep text-sm">
                      <span>Total Liabilities &amp; Equity:</span>
                      <span className="font-mono tabular-nums">{formatINR(totalLiabilitiesAndEquity)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* 3. CASH FLOW SUMMARY */}
        {reportType === 'cashflow' && (
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-indigo-deep border-b pb-2">
              Cash Flow Summary &amp; 7-Day Buffer
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-ivory-warm">
                <span className="font-semibold text-indigo-deep">Opening Cash &amp; Bank Balance:</span>
                <span className="font-mono tabular-nums font-bold text-indigo-deep">
                  {formatINR(metrics.openingCashBalance ?? metrics.cashBalance)}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-ivory-warm">
                <span className="font-semibold text-indigo-deep">Recorded Period Cash Inflows:</span>
                <span className="font-mono tabular-nums font-bold text-financial-gain">
                  +{formatINR(metrics.recentCashInflow)}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-ivory-warm">
                <span className="font-semibold text-indigo-deep">Recorded Period Cash Outflows:</span>
                <span className="font-mono tabular-nums font-bold text-financial-loss">
                  -{formatINR(metrics.recentCashOutflow)}
                </span>
              </div>
              <div className="flex justify-between p-4 rounded-xl bg-indigo-deep text-white font-bold text-sm">
                <span>Current Cash &amp; Bank Balance:</span>
                <span className="font-mono tabular-nums text-emerald-300">{formatINR(metrics.cashBalance)}</span>
              </div>

              <div className="pt-2 space-y-2">
                <h4 className="font-bold uppercase tracking-wider text-indigo-royal text-[11px]">
                  7-Day Conservative Liquidity Projection
                </h4>
                <div className="flex justify-between p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <span className="font-medium text-indigo-deep">
                    Scheduled 7-Day Obligations ({formatINR(metrics.sevenDaySupplierPayables ?? 0)} suppliers + {formatINR(metrics.sevenDayOperatingObligations ?? 0)} wages &amp; rent):
                  </span>
                  <span className="font-mono tabular-nums font-bold text-financial-loss">
                    -{formatINR(metrics.sevenDayObligationsTotal ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-ivory-warm">
                  <span className="font-medium text-indigo-deep">Conservative Expected Inflows (7 Days):</span>
                  <span className="font-mono tabular-nums font-bold">
                    {formatINR(metrics.conservativeExpectedInflows ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-indigo-deep">
                  <span>Projected 7-Day Cash Buffer:</span>
                  <span className="font-mono tabular-nums text-financial-gain">
                    {formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. RECEIVABLES AGEING */}
        {reportType === 'receivables_ageing' && (
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-indigo-deep border-b pb-2">
              Accounts Receivable Ageing Analysis
            </h3>
            
            <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="font-bold text-emerald-900 block">0 - 15 Days (Current)</span>
                <span className="text-base font-mono font-bold text-emerald-700">{formatINR(totalCurrent)}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="font-bold text-amber-900 block">16 - 30 Days (Due)</span>
                <span className="text-base font-mono font-bold text-amber-700">{formatINR(total16to30)}</span>
              </div>
              <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                <span className="font-bold text-red-900 block">31+ Days (Overdue)</span>
                <span className="text-base font-mono font-bold text-red-700">{formatINR(total31Plus)}</span>
              </div>
            </div>

            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b text-indigo-deep/60 font-bold uppercase text-[10px]">
                  <th className="py-2 px-3">Customer</th>
                  <th className="py-2 px-3">Area</th>
                  <th className="py-2 px-3 text-right">Outstanding</th>
                  <th className="py-2 px-3 text-right">Days Overdue</th>
                  <th className="py-2 px-3 text-center">Risk Bucket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {customers.map(c => (
                  <tr key={c.id}>
                    <td className="py-2.5 px-3 font-bold text-indigo-deep">{c.name}</td>
                    <td className="py-2.5 px-3 text-indigo-deep/70">{c.city}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">{formatINR(c.outstandingBalance)}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{c.daysOverdue} days</td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.daysOverdue > 30
                            ? 'bg-red-100 text-red-800'
                            : c.daysOverdue > 15
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {c.daysOverdue > 30 ? 'High Risk' : c.daysOverdue > 15 ? 'Attention' : 'Normal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. PAYABLES AGEING */}
        {reportType === 'payables_ageing' && (
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-indigo-deep border-b pb-2">
              Supplier Accounts Payable &amp; 7-Day Obligations Schedule
            </h3>

            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b text-indigo-deep/60 font-bold uppercase text-[10px]">
                  <th className="py-2 px-3">Obligation / Supplier</th>
                  <th className="py-2 px-3">Category / Location</th>
                  <th className="py-2 px-3 text-right">Due Within 7 Days</th>
                  <th className="py-2 px-3 text-right">Total Outstanding</th>
                  <th className="py-2 px-3 text-center">Next Due Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {suppliers.map(s => {
                  const due7 = getSupplierDueWithin7Days(s);
                  return (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-bold text-indigo-deep">{s.name}</td>
                      <td className="py-2.5 px-3 text-indigo-deep/70">{s.city}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-financial-loss">
                        {due7 > 0 ? formatINR(due7) : '₹0'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-financial-warning">
                        {formatINR(s.outstandingBalance)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums">
                        {s.outstandingBalance > 0 ? `Within ${s.dueWithinDays} days` : 'Zero balance'}
                      </td>
                    </tr>
                  );
                })}
                {(profile.sevenDayOperatingObligations ?? []).map(obl => (
                  <tr key={obl.id} className="bg-ivory-warm/50">
                    <td className="py-2.5 px-3 font-bold text-indigo-deep">{obl.label}</td>
                    <td className="py-2.5 px-3 text-indigo-deep/70">{obl.category}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-financial-loss">
                      {formatINR(obl.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-indigo-deep">
                      {formatINR(obl.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums">
                      Within {obl.dueWithinDays} days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
};
