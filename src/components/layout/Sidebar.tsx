import React from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  Home,
  PlusCircle,
  BookOpen,
  BarChart3,
  TrendingUp,
  Handshake,
  Bell,
  Store,
  ChevronRight,
  X,
} from 'lucide-react';
import { getTranslations } from '../../services/i18n';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: React.ElementType;
  alertCount?: number;
  group: 'primary' | 'secondary';
}

export const VaakWaveformLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="17" width="3.2" height="6" rx="1.6" fill="#9E94EE" />
    <rect x="10" y="12" width="3.2" height="16" rx="1.6" fill="#DCD8FA" />
    <rect x="16" y="6" width="3.6" height="28" rx="1.8" fill="#FFFFFF" />
    <rect x="22.4" y="10" width="3.4" height="20" rx="1.7" fill="#B7AFF6" />
    <rect x="28.4" y="14" width="3.2" height="12" rx="1.6" fill="#8D82E8" />
    <rect x="34" y="17.5" width="2.8" height="5" rx="1.4" fill="#6F63CE" />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab, profile, alerts } = useFinancial();
  const tr = getTranslations(profile.preferredLanguage);

  const urgentAlertCount = alerts.filter(
    a => a.level === 'CRITICAL' || a.level === 'WARNING'
  ).length;

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: tr.navDashboard,
      icon: Home,
      group: 'primary',
    },
    {
      id: 'transactions',
      label: tr.navTransactions,
      icon: PlusCircle,
      group: 'primary',
    },
    {
      id: 'accounting',
      label: tr.navAccounting,
      icon: BookOpen,
      group: 'primary',
    },
    {
      id: 'reports',
      label: tr.navReports,
      icon: BarChart3,
      group: 'primary',
    },
    {
      id: 'twin',
      label: tr.navTwin,
      sublabel: tr.navTwinSub,
      icon: TrendingUp,
      group: 'primary',
    },
    {
      id: 'negotiation',
      label: tr.navNegotiation,
      icon: Handshake,
      group: 'primary',
    },
    {
      id: 'alerts',
      label: tr.navAlerts,
      icon: Bell,
      alertCount: urgentAlertCount,
      group: 'primary',
    },
    {
      id: 'settings',
      label: tr.navSettings,
      icon: Store,
      group: 'secondary',
    },
  ];

  const primaryItems = navItems.filter(i => i.group === 'primary');
  const secondaryItems = navItems.filter(i => i.group === 'secondary');

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    onClose();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#25234F] text-white select-none">
      {/* Brand Header: Waveform VAAK Logo & Tagline */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DCD8FA] rounded-xl"
        >
          <VaakWaveformLogo className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <div className="text-[22px] font-extrabold tracking-tight leading-none text-white">
              VAAK
            </div>
            <div className="text-[11px] font-medium text-[#DCD8FA]/80 mt-1 tracking-wide">
              {tr.tagline}
            </div>
          </div>
        </button>

        {/* Close button for mobile/tablet drawer */}
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-2 rounded-lg text-[#DCD8FA]/80 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {primaryItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DCD8FA] ${
                isActive
                  ? 'bg-[#5146A5] text-white font-semibold shadow-sm'
                  : 'text-[#DCD8FA]/85 hover:bg-white/8 hover:text-white font-medium'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      isActive ? 'text-white' : 'text-[#DCD8FA]/80'
                    }`}
                  />
                  {item.alertCount !== undefined && item.alertCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center leading-none tabular-nums">
                      {item.alertCount}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="truncate leading-snug">{item.label}</div>
                  {item.sublabel && (
                    <div
                      className={`text-[10.5px] truncate leading-tight mt-0.5 ${
                        isActive ? 'text-[#DCD8FA]/90' : 'text-[#DCD8FA]/55'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {/* Divider */}
        <div className="my-3 border-t border-white/12 mx-2" />

        {secondaryItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DCD8FA] ${
                isActive
                  ? 'bg-[#5146A5] text-white font-semibold shadow-sm'
                  : 'text-[#DCD8FA]/85 hover:bg-white/8 hover:text-white font-medium'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-white' : 'text-[#DCD8FA]/80'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Active Business Card */}
      <div className="p-3.5 mt-auto">
        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          className="w-full flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/12 transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DCD8FA]"
          title="Open Business Profile"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#5146A5]/70 border border-[#DCD8FA]/25 flex items-center justify-center shrink-0">
              <Store className="w-4 h-4 text-[#DCD8FA]" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-white truncate">
                {profile.name}
              </div>
              <div className="text-[11px] text-[#DCD8FA]/70 truncate">
                {profile.city}, {profile.state}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#DCD8FA]/60 shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 sticky top-0 h-screen print:hidden">
        {sidebarContent}
      </aside>

      {/* Tablet & Mobile Collapsible Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#25234F]/50 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <aside className="relative w-[272px] max-w-[82vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
