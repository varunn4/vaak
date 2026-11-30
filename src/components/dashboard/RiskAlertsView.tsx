import React from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  ArrowRight,
  Bell,
} from 'lucide-react';
import { formatINR } from '../../services/financeEngine';
import { getSupplierDueWithin7Days } from '../../services/accountingEngine';
import { getTranslations } from '../../services/i18n';

export const RiskAlertsView: React.FC = () => {
  const {
    profile,
    alerts,
    suppliers,
    customers,
    recommendedActions,
    setActiveTab,
    setTwinInitialOffer,
    setNegotiationInitialData,
  } = useFinancial();

  const tr = getTranslations(profile.preferredLanguage);

  const dueWithin7Suppliers = suppliers
    .filter(s => getSupplierDueWithin7Days(s) > 0)
    .sort((a, b) => a.dueWithinDays - b.dueWithinDays);

  const operatingObligationsDue7 = (profile.sevenDayOperatingObligations ?? [])
    .filter(o => o.dueWithinDays <= 7 && o.amount > 0)
    .sort((a, b) => a.dueWithinDays - b.dueWithinDays);

  const overdueCustomers = customers
    .filter(c => c.outstandingBalance > 0 && c.daysOverdue > 0)
    .sort((a, b) => b.daysOverdue - a.daysOverdue);

  const handleAlertNavigate = (actionType?: string) => {
    if (actionType === 'TWIN_SIMULATION') setActiveTab('twin');
    else if (actionType === 'VIEW_RECEIVABLES' || actionType === 'VIEW_PAYABLES') setActiveTab('accounting');
    else if (actionType === 'NEGOTIATE') setActiveTab('negotiation');
    else setActiveTab('dashboard');
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Active Proactive Alerts */}
      <section className="bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#5146A5]" />
            <h2 className="text-base font-bold text-[#25234F]">{tr.activeRiskAlertsHeading}</h2>
          </div>
          <span className="text-xs font-semibold text-[#DC2626] tabular-nums">
            {alerts.filter(a => a.level === 'CRITICAL' || a.level === 'WARNING').length} {tr.attentionRequiredSuffix}
          </span>
        </div>

        {alerts.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#FAF7F5] text-center text-sm text-[#25234F]/70">
            {tr.noActiveAlertsShort}
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(alert => {
              const isCritical = alert.level === 'CRITICAL';
              const isWarning = alert.level === 'WARNING';

              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCritical
                      ? 'bg-[#FEF2F2] border-red-200'
                      : isWarning
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-emerald-50/70 border-emerald-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {isCritical ? (
                        <AlertTriangle className="w-5 h-5 text-[#DC2626]" />
                      ) : isWarning ? (
                        <AlertTriangle className="w-5 h-5 text-[#D97706]" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#25234F]">{alert.title}</h3>
                        {alert.metric && alert.value && (
                          <span className="text-xs font-mono tabular-nums font-semibold text-[#25234F]/75">
                            · {alert.metric}: {alert.value}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#25234F]/80 mt-1">{alert.message}</p>
                      <p className="text-xs text-[#25234F]/70 mt-1">
                        <span className="font-semibold text-[#25234F]">{tr.nextStepLabel}</span> {alert.recommendation}
                      </p>
                    </div>
                  </div>

                  {alert.actionText && (
                    <button
                      type="button"
                      onClick={() => handleAlertNavigate(alert.actionType)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E8E2DC] hover:border-[#5146A5] text-xs font-semibold text-[#25234F] transition-colors self-start sm:self-center"
                    >
                      <span>{alert.actionText}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5146A5]" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Urgent 7-Day Obligations & Overdue Receivables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D97706]" />
              <h2 className="text-sm font-bold text-[#25234F]">{tr.obligations7dHeading}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('accounting')}
              className="text-xs font-semibold text-[#5146A5] hover:underline"
            >
              {tr.payablesLedgerLink}
            </button>
          </div>

          {dueWithin7Suppliers.length === 0 && operatingObligationsDue7.length === 0 ? (
            <p className="text-xs text-[#25234F]/65 py-4">
              {tr.no7dObligationsDesc}
            </p>
          ) : (
            <div className="divide-y divide-[#E8E2DC]">
              {dueWithin7Suppliers.map(supp => {
                const dueNow = getSupplierDueWithin7Days(supp);
                return (
                  <div key={supp.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#25234F]">{supp.name}</div>
                      <div className="text-xs text-[#DC2626] font-medium mt-0.5">
                        {tr.dueInDaysPrefix} {supp.dueWithinDays} {tr.daysWord} · {tr.totalLabel} {formatINR(supp.outstandingBalance)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono tabular-nums font-bold text-[#25234F]">
                        {formatINR(dueNow)}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNegotiationInitialData({
                            supplierId: supp.id,
                            supplierName: supp.name,
                            quoteAmount: dueNow,
                          });
                          setActiveTab('negotiation');
                        }}
                        className="text-xs font-semibold text-[#5146A5] hover:underline mt-0.5"
                      >
                        {tr.negotiateTermsCta}
                      </button>
                    </div>
                  </div>
                );
              })}

              {operatingObligationsDue7.map(obl => (
                <div key={obl.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#25234F]">{obl.label}</div>
                    <div className="text-xs text-[#DC2626] font-medium mt-0.5">
                      {tr.dueInDaysPrefix} {obl.dueWithinDays} {tr.daysWord} · {obl.category}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono tabular-nums font-bold text-[#25234F]">
                      {formatINR(obl.amount)}
                    </div>
                    <span className="text-[11px] text-[#25234F]/60">{tr.scheduledOutflowLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#5146A5]" />
              <h2 className="text-sm font-bold text-[#25234F]">{tr.overdueReceivablesHeading}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('accounting')}
              className="text-xs font-semibold text-[#5146A5] hover:underline"
            >
              {tr.receivablesLedgerLink}
            </button>
          </div>

          {overdueCustomers.length === 0 ? (
            <p className="text-xs text-[#25234F]/65 py-4">
              {tr.noOverdueBalancesDesc}
            </p>
          ) : (
            <div className="divide-y divide-[#E8E2DC]">
              {overdueCustomers.map(cust => (
                <div key={cust.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#25234F]">{cust.name}</div>
                    <div className="text-xs text-[#25234F]/65 mt-0.5">
                      {cust.city} ·{' '}
                      <span className={cust.daysOverdue > 15 ? 'text-[#DC2626] font-semibold' : 'text-[#D97706] font-medium'}>
                        {cust.daysOverdue} {tr.daysWord} {tr.overdueSuffix}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono tabular-nums font-bold text-[#25234F]">
                      {formatINR(cust.outstandingBalance)}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('accounting')}
                      className="text-xs font-semibold text-[#16A34A] hover:underline mt-0.5"
                    >
                      {tr.recordCollectionCta}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Prioritized Next Best Actions */}
      <section className="bg-white rounded-2xl border border-[#E8E2DC] p-5 shadow-2xs">
        <h2 className="text-sm font-bold text-[#25234F] mb-3">{tr.nextBestActionsTitle}</h2>
        <div className="divide-y divide-[#E8E2DC]">
          {recommendedActions.map(action => (
            <div
              key={action.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#25234F]/60">
                  <span
                    className={`font-bold ${
                      action.priority === 'HIGH' ? 'text-[#DC2626]' : 'text-[#D97706]'
                    }`}
                  >
                    {action.priority === 'HIGH' ? tr.highPriority : tr.mediumPriority}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#25234F] mt-0.5">{action.title}</div>
                <div className="text-xs text-[#25234F]/70 mt-0.5">{action.impact}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (action.targetView === 'twin' && action.contextData) {
                    setTwinInitialOffer({
                      supplierName: String(action.contextData.supplierName || suppliers[0]?.name || 'Kanchipuram Weavers'),
                      quoteAmount: Number(action.contextData.quote || 20000),
                      discountPercent: Number(action.contextData.discount || 5),
                      upfrontAmount: 10000,
                    });
                  }
                  setActiveTab(action.targetView);
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F2FD] hover:bg-[#DCD8FA]/70 text-xs font-semibold text-[#5146A5] transition-colors self-start sm:self-center"
              >
                <span>{action.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
