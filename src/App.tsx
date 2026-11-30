import React, { useState } from 'react';
import { FinancialProvider, useFinancial } from './context/FinancialContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { DigitalTwin } from './pages/DigitalTwin';
import { Accounting } from './pages/Accounting';
import { Transactions } from './pages/Transactions';
import { Negotiation } from './pages/Negotiation';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { RiskAlertsView } from './components/dashboard/RiskAlertsView';
import { VoiceCompanionModal } from './components/voice/VoiceCompanionModal';
import { InvoiceModal } from './components/ui/InvoiceModal';

const MainContent: React.FC = () => {
  const { activeTab } = useFinancial();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderCurrentView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'twin':
        return <DigitalTwin />;
      case 'accounting':
        return <Accounting />;
      case 'transactions':
        return <Transactions />;
      case 'negotiation':
        return <Negotiation />;
      case 'reports':
        return <Reports />;
      case 'alerts':
        return <RiskAlertsView />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F5] text-[#25234F]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-7 pt-1 pb-6 min-w-0">
          {renderCurrentView()}
        </main>
      </div>

      {/* Global Modals */}
      <VoiceCompanionModal />
      <InvoiceModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <FinancialProvider>
      <MainContent />
    </FinancialProvider>
  );
};

export default App;
