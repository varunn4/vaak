import React, { useState, useRef, useEffect } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  Menu,
  Bell,
  Mic,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  Store,
  SlidersHorizontal,
} from 'lucide-react';
import { formatINR } from '../../services/financeEngine';
import { getTranslations, getLocalizedGreeting } from '../../services/i18n';

interface NavbarProps {
  onOpenSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSidebar }) => {
  const {
    profile,
    updateProfile,
    metrics,
    alerts,
    activeTab,
    setActiveTab,
    setShowVoiceModal,
    resetDemoData,
  } = useFinancial();

  const [showAlertsPopover, setShowAlertsPopover] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const alertsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setShowAlertsPopover(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
        setConfirmReset(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tr = getTranslations(profile.preferredLanguage);

  const urgentAlerts = alerts.filter(
    a => a.level === 'CRITICAL' || a.level === 'WARNING'
  );

  const businessInitial = (profile.name || 'V').trim().charAt(0).toUpperCase();
  const isDashboard = activeTab === 'dashboard';
  const moduleMeta = tr.moduleTitles[activeTab];

  const languages: { id: 'en' | 'ta' | 'tanglish'; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'ta', label: 'தமிழ்' },
    { id: 'tanglish', label: 'Tanglish' },
  ];

  const handleAlertAction = (actionType?: string) => {
    setShowAlertsPopover(false);
    if (actionType === 'TWIN_SIMULATION') setActiveTab('twin');
    else if (actionType === 'VIEW_RECEIVABLES' || actionType === 'VIEW_PAYABLES') setActiveTab('accounting');
    else if (actionType === 'NEGOTIATE') setActiveTab('negotiation');
    else setActiveTab('alerts');
  };

  return (
    <header className="w-full pt-4 pb-3 px-4 sm:px-6 lg:px-7 print:hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Mobile Menu Button + Personalized Business Greeting */}
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden mt-0.5 p-2 rounded-xl bg-white border border-[#E8E2DC] text-[#25234F] hover:bg-[#F3EEEA] transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            {isDashboard ? (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#25234F] leading-tight truncate">
                  {getLocalizedGreeting(profile.preferredLanguage)}, {profile.name}
                </h1>
                <p className="text-[13px] sm:text-sm text-[#25234F]/70 mt-0.5 leading-snug">
                  {tr.dashboardSubtitle}
                </p>
              </>
            ) : (
              <>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#25234F] leading-tight truncate">
                  {moduleMeta?.title || 'VAAK Workspace'}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#25234F]/65 mt-0.5 truncate">
                  {moduleMeta?.subtitle}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Right Controls: Language Selector, Wispr quick trigger (on subpages), Notifications, Business Profile */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
          {/* Quick Wispr Flow trigger on non-dashboard views so voice companion is always 1 click away */}
          {!isDashboard && (
            <button
              type="button"
              onClick={() => setShowVoiceModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#5146A5] hover:bg-[#3E3588] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
              title="Open Wispr Flow Voice Companion"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Wispr Flow</span>
            </button>
          )}

          {/* English / தமிழ் / Tanglish Language Selector */}
          <div
            className="inline-flex items-center p-1 rounded-full bg-white border border-[#E8E2DC] shadow-2xs"
            role="group"
            aria-label="Preferred language"
          >
            {languages.map(lang => {
              const selected = profile.preferredLanguage === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateProfile({ preferredLanguage: lang.id })}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5] ${
                    selected
                      ? 'bg-[#5146A5] text-white shadow-2xs'
                      : 'text-[#25234F]/75 hover:text-[#25234F] hover:bg-[#F4F2FD]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Notification Indicator */}
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                onClick={() => {
                  setShowAlertsPopover(prev => !prev);
                  setShowProfileMenu(false);
                }}
                className="relative w-10 h-10 rounded-full bg-white border border-[#E8E2DC] hover:border-[#DCD8FA] hover:bg-[#F4F2FD] flex items-center justify-center text-[#25234F] transition-colors shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5]"
                aria-label={`Notifications (${urgentAlerts.length} active alerts)`}
                aria-expanded={showAlertsPopover}
              >
                <Bell className="w-[18px] h-[18px]" />
                {urgentAlerts.length > 0 && (
                  <span className="absolute top-1.5 right-2 w-2.5 h-2.5 rounded-full bg-[#DC2626] ring-2 ring-white" />
                )}
              </button>

              {showAlertsPopover && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#E8E2DC] z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E8E2DC] flex items-center justify-between bg-[#FAF7F5]">
                    <span className="text-xs font-bold text-[#25234F]">
                      {tr.proactiveAlertsTitle} ({alerts.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAlertsPopover(false);
                        setActiveTab('alerts');
                      }}
                      className="text-xs font-semibold text-[#5146A5] hover:underline"
                    >
                      {tr.viewAll}
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E8E2DC]">
                    {alerts.length === 0 ? (
                      <div className="p-4 text-xs text-[#25234F]/65 text-center">
                        {tr.noActiveAlertsShort}
                      </div>
                    ) : (
                      alerts.map(alert => (
                        <button
                          key={alert.id}
                          type="button"
                          onClick={() => handleAlertAction(alert.actionType)}
                          className="w-full p-3.5 text-left hover:bg-[#FAF7F5] transition-colors flex items-start gap-3"
                        >
                          <div className="mt-0.5 shrink-0">
                            {alert.level === 'CRITICAL' ? (
                              <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                            ) : alert.level === 'WARNING' ? (
                              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#25234F]">{alert.title}</div>
                            <div className="text-[11px] text-[#25234F]/70 mt-0.5 leading-snug">
                              {alert.message}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#25234F]/40 shrink-0 mt-0.5" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Business Profile Control */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(prev => !prev);
                  setShowAlertsPopover(false);
                  setConfirmReset(false);
                }}
                className="w-10 h-10 rounded-full bg-[#25234F] hover:bg-[#5146A5] text-white font-bold text-sm flex items-center justify-center shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5146A5]"
                aria-label="Business profile menu"
                aria-expanded={showProfileMenu}
                title={`${profile.name} — ${tr.navSettings}`}
              >
                {businessInitial}
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E8E2DC] z-40 overflow-hidden">
                  <div className="px-4 py-3 bg-[#FAF7F5] border-b border-[#E8E2DC]">
                    <div className="text-xs font-bold text-[#25234F] truncate">{profile.name}</div>
                    <div className="text-[11px] text-[#25234F]/65 truncate">
                      {profile.ownerName} · {profile.city}
                    </div>
                    <div className="text-[11px] text-[#5146A5] font-mono tabular-nums font-semibold mt-1">
                      {tr.cashLabel}: {formatINR(metrics.cashBalance)}
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setActiveTab('settings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#25234F] hover:bg-[#F4F2FD] transition-colors text-left"
                    >
                      <Store className="w-4 h-4 text-[#5146A5]" />
                      <span>{tr.navSettings}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowVoiceModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#25234F] hover:bg-[#F4F2FD] transition-colors text-left"
                    >
                      <Mic className="w-4 h-4 text-[#5146A5]" />
                      <span>{tr.wisprAssistant}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setActiveTab('accounting');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#25234F] hover:bg-[#F4F2FD] transition-colors text-left"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#5146A5]" />
                      <span>{tr.navAccounting}</span>
                    </button>

                    <div className="my-1 border-t border-[#E8E2DC]" />

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#D97706] hover:bg-amber-50 transition-colors text-left"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{tr.resetDemoBaseline}</span>
                      </button>
                    ) : (
                      <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                        <p className="text-[11px] font-medium text-[#25234F]">
                          {tr.restoreBaselineConfirm}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              resetDemoData();
                              setConfirmReset(false);
                              setShowProfileMenu(false);
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-[#D97706] text-white text-[11px] font-semibold hover:bg-amber-700 transition-colors"
                          >
                            {tr.confirmReset}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E8E2DC] text-[11px] font-medium text-[#25234F]"
                          >
                            {tr.cancel}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
