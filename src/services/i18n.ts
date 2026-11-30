export type AppLanguage = 'en' | 'ta' | 'tanglish';

export interface Translations {
  // Brand & Sidebar
  tagline: string;
  navDashboard: string;
  navTransactions: string;
  navAccounting: string;
  navReports: string;
  navTwin: string;
  navTwinSub: string;
  navNegotiation: string;
  navAlerts: string;
  navSettings: string;

  // Navbar / Header
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  dashboardSubtitle: string;
  proactiveAlertsTitle: string;
  viewAll: string;
  noActiveAlertsShort: string;
  cashLabel: string;
  wisprAssistant: string;
  resetDemoBaseline: string;
  restoreBaselineConfirm: string;
  confirmReset: string;
  cancel: string;
  moduleTitles: Record<string, { title: string; subtitle: string }>;

  // Dashboard Voice Bar & KPIs
  voicePrompt: string;
  kpiCash: string;
  kpiCashCovers: string;
  kpiCashShortfall: string;
  kpiReceivables: string;
  customerSingular: string;
  customerPlural: string;
  kpiPayables: string;
  dueIn7dSuffix: string;
  zeroDueIn7d: string;
  kpiInventory: string;
  inventorySub: string;
  kpiWorkingCapital: string;
  workingCapitalSub: string;

  // Dashboard Forecast & Margin Chart
  forecastTitle: string;
  marginTitle: string;
  tab7DayForecast: string;
  tabRevenueMargin: string;
  todayLabel: string;
  day7ProjectedLabel: string;
  dayPrefix: string;
  liveCashNote: string;
  duePrefix: string;
  noScheduledNote: string;
  forecastFootnotePrefix: string;
  forecastFootnoteObligations: string;
  forecastFootnoteSuppliers: string;
  forecastFootnoteWages: string;
  forecastFootnoteInflows: string;
  insufficientForecastTitle: string;
  insufficientForecastDesc: string;
  provisionalBannerTitle: string;
  provisionalBannerDesc: string;
  cogsStatusLabel: string;
  grossMarginLabel: string;
  missingLabel: string;
  provisionalProfitLabel: string;
  netProfitLabel: string;
  recordedSalesLabel: string;
  noPeriodPnlTitle: string;
  noPeriodPnlDesc: string;

  // Dashboard Insights
  keyInsightsTitle: string;
  insightBufferPrefix: string;
  insightBufferSuffix: string;
  insightShortfallPrefix: string;
  insightShortfallSuffix: string;
  insightObligationsSuffix: string;
  insightSupplierWord: string;
  insightWagesWord: string;
  insightTotalPayables: string;
  insightReceivablesPrefix: string;
  insightOverdueSuffix: string;
  insightInventoryLabel: string;
  insightWorkingCapitalLabel: string;
  insightPeriodSales: string;
  insightProvProfit: string;
  insightCogsMissing: string;
  insightNetProfit: string;
  insightMarginOn: string;
  insightSalesWord: string;
  insightNoPeriodPnl: string;

  // Recent Transactions
  recentTxTitle: string;
  noTxRecorded: string;
  recordFirstTx: string;
  settledLabel: string;
  pendingLabel: string;
  invoiceLabel: string;

  // Proactive Risk Alerts Card
  riskAlertsTitle: string;
  activeSuffix: string;
  statusSuffix: string;
  noRiskAlertsTitle: string;
  noRiskAlertsDesc: string;

  // Upcoming Obligations & Next Best Actions
  upcomingObligationsTitle: string;
  payablesTab: string;
  receivablesTab: string;
  noObligationsMsg: string;
  totalLabel: string;
  dueInDaysPrefix: string;
  daysWord: string;
  staggerNegotiate: string;
  sevenDayObligationTag: string;
  allReceivablesSettled: string;
  overdueSuffix: string;
  currentLabel: string;
  collectPayment: string;
  nextBestActionsTitle: string;
  noUrgentActions: string;
  highPriority: string;
  mediumPriority: string;

  // Right-Hand Digital Twin Panel
  twinPanelTitle: string;
  twinPanelSub: string;
  twinPanelDesc: string;
  twinCardSupplierTitle: string;
  twinCardSupplierSub: string;
  twinCardDelayTitle: string;
  twinCardDelaySub: string;
  twinCardExpenseTitle: string;
  twinCardExpenseSub: string;
  comingSoonTag: string;
  supportedComparisonTitle: string;
  supportedComparisonPrefix: string;
  supportedComparisonSuffix: string;
  plannedScenarioTitle: string;
  delayedPlannedPrefix: string;
  delayedPlannedSuffix: string;
  reviewReceivablesCta: string;
  expensePlannedDesc: string;
  goToRecordTxCta: string;
  runSimulationCta: string;
  runSupplierSimCta: string;
  supplierNegCardTitle: string;
  supplierNegCardSub: string;

  // Risk Alerts Full View
  activeRiskAlertsHeading: string;
  attentionRequiredSuffix: string;
  nextStepLabel: string;
  obligations7dHeading: string;
  payablesLedgerLink: string;
  no7dObligationsDesc: string;
  negotiateTermsCta: string;
  scheduledOutflowLabel: string;
  overdueReceivablesHeading: string;
  receivablesLedgerLink: string;
  noOverdueBalancesDesc: string;
  recordCollectionCta: string;

  // Subpage Headers & Tabs
  txPageTitle: string;
  txPageSubtitle: string;
  addNewTxBtn: string;
  accPageTitle: string;
  accPageSubtitle: string;
  balancedBadge: string;
  imbalanceBadge: string;
  reportsPageTitle: string;
  reportsPageSubtitle: string;
  printExportBtn: string;
  reportTabPnl: string;
  reportTabBalanceSheet: string;
  reportTabCashFlow: string;
  reportTabRecAgeing: string;
  reportTabPayAgeing: string;
  twinPageBadge: string;
  twinPageTitle: string;
  twinPageSubtitle: string;
  twinLiveCashLabel: string;
  twinLiveCashSub: string;
  twinParamsTitle: string;
  twinExplanationLabel: string;
  negPageTitle: string;
  negPageSubtitle: string;
  settingsPageTitle: string;
  settingsPageSubtitle: string;
  resetDemoDataBtn: string;
  confirmResetMeenaBtn: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    tagline: 'Voice to Value',
    navDashboard: 'Dashboard',
    navTransactions: 'Record Transaction',
    navAccounting: 'Accounting & Ledgers',
    navReports: 'Financial Reports & Analysis',
    navTwin: 'VAAK Foresight',
    navTwinSub: 'Financial Digital Twin',
    navNegotiation: 'Supplier Negotiation',
    navAlerts: 'Risk Alerts',
    navSettings: 'Business Profile',

    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    dashboardSubtitle: "Here's your business overview and next best moves.",
    proactiveAlertsTitle: 'Proactive Alerts',
    viewAll: 'View All',
    noActiveAlertsShort: 'No active financial risk alerts right now.',
    cashLabel: 'Cash',
    wisprAssistant: 'Wispr Flow Assistant',
    resetDemoBaseline: 'Reset Demo Baseline',
    restoreBaselineConfirm: 'Restore initial Chennai textile baseline?',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    moduleTitles: {
      transactions: {
        title: 'Record Transaction',
        subtitle: 'Manage sales, purchases, expenses, and GST invoices.',
      },
      accounting: {
        title: 'Accounting & Ledgers',
        subtitle: 'Double-entry general ledger, receivables, payables, and statements.',
      },
      reports: {
        title: 'Financial Reports & Analysis',
        subtitle: 'Print-ready P&L, balance sheet, cash flow, and ageing reports.',
      },
      twin: {
        title: 'VAAK Foresight',
        subtitle: 'Financial Digital Twin — simulate decisions before committing funds.',
      },
      negotiation: {
        title: 'Supplier Negotiation',
        subtitle: 'Draft multilingual counteroffers and staggered payment terms.',
      },
      alerts: {
        title: 'Risk Alerts',
        subtitle: 'Proactive liquidity, payables, and overdue receivable monitoring.',
      },
      settings: {
        title: 'Business Profile',
        subtitle: 'Manage your enterprise identity, GSTIN, and language preferences.',
      },
    },

    voicePrompt: 'Speak your business update... (e.g., “Record ₹15,000 credit sale to Kumar”)',
    kpiCash: 'Available Cash',
    kpiCashCovers: 'Covers 7-day dues',
    kpiCashShortfall: '7-day shortfall',
    kpiReceivables: 'Trade Receivables',
    customerSingular: 'customer',
    customerPlural: 'customers',
    kpiPayables: 'Trade Payables',
    dueIn7dSuffix: 'due in 7d',
    zeroDueIn7d: '₹0 due in 7d',
    kpiInventory: 'Inventory',
    inventorySub: 'Cotton, Silk & Garments',
    kpiWorkingCapital: 'Working Capital',
    workingCapitalSub: 'Current Assets − Liabilities',

    forecastTitle: '7-Day Cash Flow Forecast',
    marginTitle: 'Revenue & Margin Anatomy',
    tab7DayForecast: '7-Day Forecast',
    tabRevenueMargin: 'Revenue & Margin',
    todayLabel: 'Today:',
    day7ProjectedLabel: 'Day 7 Projected:',
    dayPrefix: 'Day',
    liveCashNote: 'Live cash & bank balance',
    duePrefix: 'Due:',
    noScheduledNote: 'No scheduled obligations (₹0 conservative inflows)',
    forecastFootnotePrefix: 'Live cash minus',
    forecastFootnoteObligations: '7-day obligations',
    forecastFootnoteSuppliers: 'suppliers',
    forecastFootnoteWages: 'wages & rent',
    forecastFootnoteInflows: 'Conservative expected inflows: ₹0.',
    insufficientForecastTitle: 'Insufficient cash flow data',
    insufficientForecastDesc: 'Record sales, expenses, or supplier obligations to generate a deterministic 7-day forecast.',
    provisionalBannerTitle: 'Provisional profitability:',
    provisionalBannerDesc: 'Cost of Goods Sold (COGS) is not recorded for current sales and is not assumed to be ₹0.',
    cogsStatusLabel: 'COGS Status',
    grossMarginLabel: 'Gross Margin',
    missingLabel: 'Missing',
    provisionalProfitLabel: 'Provisional Profit',
    netProfitLabel: 'Net Profit',
    recordedSalesLabel: 'Recorded Sales',
    noPeriodPnlTitle: 'No period revenue or expenses recorded yet',
    noPeriodPnlDesc: 'Opening balances are reconciled with zero fabricated historical P&L. Record sales or expenses to view period margins.',

    keyInsightsTitle: 'Key Financial Insights',
    insightBufferPrefix: 'Projected 7-day cash buffer is',
    insightBufferSuffix: '(assuming ₹0 conservative inflows)',
    insightShortfallPrefix: 'Cash shortfall of',
    insightShortfallSuffix: 'projected within 7 days',
    insightObligationsSuffix: 'obligations due in 7 days',
    insightSupplierWord: 'supplier',
    insightWagesWord: 'wages & rent',
    insightTotalPayables: 'total payables',
    insightReceivablesPrefix: 'Receivables at',
    insightOverdueSuffix: 'overdue',
    insightInventoryLabel: 'Inventory',
    insightWorkingCapitalLabel: 'Working capital',
    insightPeriodSales: 'Period sales',
    insightProvProfit: 'Provisional profit',
    insightCogsMissing: '(COGS missing)',
    insightNetProfit: 'Net profit',
    insightMarginOn: 'margin) on',
    insightSalesWord: 'sales',
    insightNoPeriodPnl: 'No period revenue or expenses posted yet (opening balances only)',

    recentTxTitle: 'Recent Transactions',
    noTxRecorded: 'No transactions recorded yet',
    recordFirstTx: 'Record first transaction',
    settledLabel: 'Settled',
    pendingLabel: 'Pending',
    invoiceLabel: 'Invoice',

    riskAlertsTitle: 'Proactive Risk Alerts',
    activeSuffix: 'Active',
    statusSuffix: 'Status',
    noRiskAlertsTitle: 'No active risk alerts',
    noRiskAlertsDesc: 'Liquidity and overdue balances are within safe limits.',

    upcomingObligationsTitle: 'Upcoming Obligations',
    payablesTab: 'Payables',
    receivablesTab: 'Receivables',
    noObligationsMsg: 'No outstanding financial obligations right now.',
    totalLabel: 'Total',
    dueInDaysPrefix: 'Due in',
    daysWord: 'days',
    staggerNegotiate: 'Stagger / Negotiate',
    sevenDayObligationTag: '7-day obligation',
    allReceivablesSettled: 'All customer receivables are settled.',
    overdueSuffix: 'overdue',
    currentLabel: 'Current',
    collectPayment: 'Collect Payment',
    nextBestActionsTitle: 'Prioritized Next Best Actions',
    noUrgentActions: 'No urgent actions recommended at this time.',
    highPriority: 'High Priority',
    mediumPriority: 'Medium Priority',

    twinPanelTitle: 'VAAK Foresight',
    twinPanelSub: 'Financial Digital Twin',
    twinPanelDesc: 'Simulate a business decision and see the financial impact before you act.',
    twinCardSupplierTitle: 'Supplier Purchase',
    twinCardSupplierSub: 'Can I afford this offer?',
    twinCardDelayTitle: 'Delayed Collection',
    twinCardDelaySub: 'What if a customer pays late?',
    twinCardExpenseTitle: 'Additional Expense',
    twinCardExpenseSub: 'Can I afford an unexpected expense?',
    comingSoonTag: '· Coming soon',
    supportedComparisonTitle: 'Supported 3-Way Comparison Ready',
    supportedComparisonPrefix: 'Compare Accept Upfront, Decline, and Negotiate Staggered Terms against your live',
    supportedComparisonSuffix: 'cash balance without altering ledger books.',
    plannedScenarioTitle: 'Scenario Planned (Not Yet Available)',
    delayedPlannedPrefix: 'Delayed collection stress-testing is not yet supported in the Digital Twin engine. You currently have',
    delayedPlannedSuffix: 'in overdue customer receivables.',
    reviewReceivablesCta: 'Review Customer Receivables →',
    expensePlannedDesc: 'Unexpected expense stress-testing is planned for a future simulation phase. To log an actual operating expense, use Record Transaction.',
    goToRecordTxCta: 'Go to Record Transaction →',
    runSimulationCta: 'Run Simulation',
    runSupplierSimCta: 'Run Supplier Purchase Simulation',
    supplierNegCardTitle: 'Supplier Negotiation',
    supplierNegCardSub: 'Get a smarter counteroffer with AI',

    activeRiskAlertsHeading: 'Active Financial Risk Alerts',
    attentionRequiredSuffix: 'Attention Required',
    nextStepLabel: 'Next step:',
    obligations7dHeading: 'Obligations Due Within 7 Days',
    payablesLedgerLink: 'Payables Ledger',
    no7dObligationsDesc: 'No supplier payments or operating obligations are scheduled within the next 7 days.',
    negotiateTermsCta: 'Negotiate Terms',
    scheduledOutflowLabel: 'Scheduled outflow',
    overdueReceivablesHeading: 'Overdue Customer Receivables',
    receivablesLedgerLink: 'Receivables Ledger',
    noOverdueBalancesDesc: 'No overdue customer balances at this time.',
    recordCollectionCta: 'Record Collection',

    txPageTitle: 'Financial Transactions Registry',
    txPageSubtitle: 'Record sales, purchases, expenses, collections, and GST invoices.',
    addNewTxBtn: 'Record New Transaction',
    accPageTitle: 'Financial Accounting & Ledgers',
    accPageSubtitle: 'Automated double-entry bookkeeping. Every sale, purchase, and payment strictly maintains balanced debits and credits.',
    balancedBadge: 'Double-Entry Balanced',
    imbalanceBadge: 'Trial Balance Imbalance',
    reportsPageTitle: 'Financial Intelligence Reports & Statements',
    reportsPageSubtitle: 'Print-friendly P&L, Balance Sheet, Cash Flow, and Ageing schedules.',
    printExportBtn: 'Print / Export PDF',
    reportTabPnl: 'Profit & Loss Statement',
    reportTabBalanceSheet: 'Balance Sheet',
    reportTabCashFlow: 'Cash Flow Summary',
    reportTabRecAgeing: 'Receivables Ageing Schedule',
    reportTabPayAgeing: 'Payables Ageing Schedule',
    twinPageBadge: 'Flagship Differentiator',
    twinPageTitle: 'VAAK Foresight',
    twinPageSubtitle: 'Anticipate cash flow bottlenecks before committing money. Test alternative supplier deals against your live liquid cash without modifying real ledger records.',
    twinLiveCashLabel: 'Current Live Baseline Cash',
    twinLiveCashSub: 'Available liquid funds in shop',
    twinParamsTitle: 'Hypothetical Supplier Deal Parameters',
    twinExplanationLabel: 'Twin Explanation:',
    negPageTitle: 'Supplier Negotiation Copilot',
    negPageSubtitle: 'Draft respectful, cash-safe counteroffers in Tamil, Tanglish, or English.',
    settingsPageTitle: 'Business Profile & Onboarding Settings',
    settingsPageSubtitle: 'Personalise your enterprise profile, preferred dialect, and operational baselines.',
    resetDemoDataBtn: 'Reset Demo Data',
    confirmResetMeenaBtn: 'Confirm Reset to Srinivas Textiles',
  },

  ta: {
    tagline: 'குரலில் இருந்து மதிப்பு',
    navDashboard: 'முகப்புப் பலகை',
    navTransactions: 'பரிவர்த்தனை பதிவு',
    navAccounting: 'கணக்கியல் & பேரேடுகள்',
    navReports: 'நிதி அறிக்கைகள் & பகுப்பாய்வு',
    navTwin: 'VAAK Foresight',
    navTwinSub: 'Financial Digital Twin',
    navNegotiation: 'சப்ளையர் பேச்சுவார்த்தை',
    navAlerts: 'அபாய எச்சரிக்கைகள்',
    navSettings: 'வணிக விவரம்',

    greetingMorning: 'காலை வணக்கம்',
    greetingAfternoon: 'மதிய வணக்கம்',
    greetingEvening: 'மாலை வணக்கம்',
    dashboardSubtitle: 'உங்கள் வணிகத்தின் நிதி நிலையும் அடுத்த சிறந்த நடவடிக்கைகளும் இதோ.',
    proactiveAlertsTitle: 'முன்கூட்டிய எச்சரிக்கைகள்',
    viewAll: 'அனைத்தையும் பார்',
    noActiveAlertsShort: 'தற்போது செயல்பாட்டில் உள்ள நிதி எச்சரிக்கைகள் இல்லை.',
    cashLabel: 'கையிருப்பு பணம்',
    wisprAssistant: 'Wispr Flow குரல் உதவியாளர்',
    resetDemoBaseline: 'மாதிரி தரவை மீட்டமை',
    restoreBaselineConfirm: 'ஆரம்ப சென்னை ஜவுளி தரவை மீட்டமைக்கவா?',
    confirmReset: 'மீட்டமைப்பை உறுதி செய்',
    cancel: 'ரத்து செய்',
    moduleTitles: {
      transactions: {
        title: 'பரிவர்த்தனை பதிவு',
        subtitle: 'விற்பனை, கொள்முதல், செலவுகள் மற்றும் GST ரசீதுகளை நிர்வகிக்கவும்.',
      },
      accounting: {
        title: 'கணக்கியல் & பேரேடுகள்',
        subtitle: 'இரட்டைப் பதிவு பொதுப் பேரேடு, வரவுகள், பாக்கிகள் மற்றும் நிதி அறிக்கைகள்.',
      },
      reports: {
        title: 'நிதி அறிக்கைகள் & பகுப்பாய்வு',
        subtitle: 'அச்சிடத் தயாரான லாப-நஷ்டம், இருப்புநிலை, பணப்புழக்கம் மற்றும் கால அட்டவணைகள்.',
      },
      twin: {
        title: 'VAAK Foresight',
        subtitle: 'Financial Digital Twin — பணம் செலவழிக்கும் முன் முடிவுகளை ஒப்பிட்டுப் பாருங்கள்.',
      },
      negotiation: {
        title: 'சப்ளையர் பேச்சுவார்த்தை',
        subtitle: 'பன்மொழி எதிர்-சலுகை மற்றும் தவணை கட்டண விதிமுறைகளை உருவாக்குங்கள்.',
      },
      alerts: {
        title: 'அபாய எச்சரிக்கைகள்',
        subtitle: 'பணப்புழக்கம், சப்ளையர் பாக்கிகள் மற்றும் தாமத வரவுகளின் முன்கூட்டிய கண்காணிப்பு.',
      },
      settings: {
        title: 'வணிக விவரம்',
        subtitle: 'உங்கள் நிறுவன விவரம், GSTIN மற்றும் விருப்ப மொழியை நிர்வகிக்கவும்.',
      },
    },

    voicePrompt: 'உங்கள் வணிக தகவலைப் பேசுங்கள்... (எ.கா., “குமாருக்கு ₹15,000 கடன் விற்பனை”)',
    kpiCash: 'கையிருப்பு பணம்',
    kpiCashCovers: '7 நாள் பாக்கிக்கு போதும்',
    kpiCashShortfall: '7 நாள் பணப்பற்றாக்குறை',
    kpiReceivables: 'வாடிக்கையாளர் வரவுகள்',
    customerSingular: 'வாடிக்கையாளர்',
    customerPlural: 'வாடிக்கையாளர்கள்',
    kpiPayables: 'சப்ளையர் பாக்கிகள்',
    dueIn7dSuffix: '7 நாளில் செலுத்த வேண்டியது',
    zeroDueIn7d: '7 நாளில் ₹0 பாக்கி',
    kpiInventory: 'சரக்கு இருப்பு',
    inventorySub: 'பருத்தி, பட்டு & ஆடைகள்',
    kpiWorkingCapital: 'செயல்பாட்டு மூலதனம்',
    workingCapitalSub: 'நடப்பு சொத்துக்கள் − பொறுப்புகள்',

    forecastTitle: '7-நாள் பணப்புழக்க முன்னறிவிப்பு',
    marginTitle: 'வருவாய் & லாப அமைப்பு',
    tab7DayForecast: '7-நாள் முன்னறிவிப்பு',
    tabRevenueMargin: 'வருவாய் & லாபம்',
    todayLabel: 'இன்று:',
    day7ProjectedLabel: '7-ஆம் நாள் கணிப்பு:',
    dayPrefix: 'நாள்',
    liveCashNote: 'தற்போதைய கையிருப்பு & வங்கி இருப்பு',
    duePrefix: 'செலுத்த வேண்டியது:',
    noScheduledNote: 'திட்டமிட்ட செலவு இல்லை (₹0 வரவு அனுமானம்)',
    forecastFootnotePrefix: 'கையிருப்பு பணம் கழித்தல்',
    forecastFootnoteObligations: '7-நாள் பொறுப்புகள்',
    forecastFootnoteSuppliers: 'சப்ளையர்கள்',
    forecastFootnoteWages: 'சம்பளம் & வாடகை',
    forecastFootnoteInflows: 'பாதுகாப்பான எதிர்பார்க்கப்படும் வரவு: ₹0.',
    insufficientForecastTitle: 'பணப்புழக்க தரவு போதுமானதாக இல்லை',
    insufficientForecastDesc: '7-நாள் முன்னறிவிப்பைப் பெற விற்பனை, செலவு அல்லது பாக்கிகளைப் பதிவு செய்யவும்.',
    provisionalBannerTitle: 'தற்காலிக லாபக் கணக்கு:',
    provisionalBannerDesc: 'தற்போதைய விற்பனைக்கான சரக்கு அடக்க விலை (COGS) பதிவு செய்யப்படவில்லை; அது ₹0 எனக் கருதப்படவில்லை.',
    cogsStatusLabel: 'COGS நிலை',
    grossMarginLabel: 'மொத்த லாப விகிதம்',
    missingLabel: 'பதிவு இல்லை',
    provisionalProfitLabel: 'தற்காலிக லாபம்',
    netProfitLabel: 'நிகர லாபம்',
    recordedSalesLabel: 'பதிவான விற்பனை',
    noPeriodPnlTitle: 'இந்தக் காலத்திற்கான விற்பனை அல்லது செலவு இன்னும் பதிவாகவில்லை',
    noPeriodPnlDesc: 'ஆரம்ப இருப்புகள் மட்டுமே ஒத்திசைக்கப்பட்டுள்ளன. லாப விகிதத்தைப் பார்க்க விற்பனை அல்லது செலவைப் பதிவு செய்யவும்.',

    keyInsightsTitle: 'முக்கிய நிதி நுண்ணறிவுகள்',
    insightBufferPrefix: '7-நாள் கணிப்புப் பண இருப்பு',
    insightBufferSuffix: '(₹0 பாதுகாப்பான வரவு அனுமானத்துடன்)',
    insightShortfallPrefix: '7 நாட்களில் பணப் பற்றாக்குறை',
    insightShortfallSuffix: 'ஏற்பட வாய்ப்புள்ளது',
    insightObligationsSuffix: '7 நாட்களில் செலுத்த வேண்டிய பொறுப்புகள்',
    insightSupplierWord: 'சப்ளையர்',
    insightWagesWord: 'சம்பளம் & வாடகை',
    insightTotalPayables: 'மொத்த பாக்கிகள்',
    insightReceivablesPrefix: 'மொத்த வாடிக்கையாளர் வரவு',
    insightOverdueSuffix: 'காலாவதியானது',
    insightInventoryLabel: 'சரக்கு இருப்பு',
    insightWorkingCapitalLabel: 'செயல்பாட்டு மூலதனம்',
    insightPeriodSales: 'கால விற்பனை',
    insightProvProfit: 'தற்காலிக லாபம்',
    insightCogsMissing: '(COGS இல்லை)',
    insightNetProfit: 'நிகர லாபம்',
    insightMarginOn: 'விகிதம்) — விற்பனை',
    insightSalesWord: '',
    insightNoPeriodPnl: 'இந்தக் கால விற்பனை அல்லது செலவு இன்னும் பதிவாகவில்லை (ஆரம்ப இருப்பு மட்டும்)',

    recentTxTitle: 'சமீபத்திய பரிவர்த்தனைகள்',
    noTxRecorded: 'இன்னும் பரிவர்த்தனைகள் பதிவாகவில்லை',
    recordFirstTx: 'முதல் பரிவர்த்தனையைப் பதிவு செய்க',
    settledLabel: 'செலுத்தப்பட்டது',
    pendingLabel: 'நிலுவையில்',
    invoiceLabel: 'ரசீது',

    riskAlertsTitle: 'முன்கூட்டிய அபாய எச்சரிக்கைகள்',
    activeSuffix: 'செயலில்',
    statusSuffix: 'நிலை',
    noRiskAlertsTitle: 'செயலில் உள்ள எச்சரிக்கைகள் இல்லை',
    noRiskAlertsDesc: 'பணப்புழக்கமும் பாக்கிகளும் பாதுகாப்பான அளவில் உள்ளன.',

    upcomingObligationsTitle: 'வரவிருக்கும் நிதிப் பொறுப்புகள்',
    payablesTab: 'செலுத்த வேண்டியவை',
    receivablesTab: 'வர வேண்டியவை',
    noObligationsMsg: 'தற்போது செலுத்த வேண்டிய நிதிப் பொறுப்புகள் இல்லை.',
    totalLabel: 'மொத்தம்',
    dueInDaysPrefix: 'செலுத்த வேண்டிய காலம்',
    daysWord: 'நாட்கள்',
    staggerNegotiate: 'தவணை / பேச்சுவார்த்தை',
    sevenDayObligationTag: '7-நாள் பொறுப்பு',
    allReceivablesSettled: 'அனைத்து வாடிக்கையாளர் வரவுகளும் வசூலிக்கப்பட்டன.',
    overdueSuffix: 'தாமதம்',
    currentLabel: 'நடப்பு',
    collectPayment: 'பணம் வசூலி',
    nextBestActionsTitle: 'முன்னுரிமை அடுத்த நடவடிக்கைகள்',
    noUrgentActions: 'தற்போது அவசர நடவடிக்கைகள் எதுவும் பரிந்துரைக்கப்படவில்லை.',
    highPriority: 'அதிக முன்னுரிமை',
    mediumPriority: 'நடுத்தர முன்னுரிமை',

    twinPanelTitle: 'VAAK Foresight',
    twinPanelSub: 'Financial Digital Twin',
    twinPanelDesc: 'முடிவெடுக்கும் முன் அதன் நிதி தாக்கத்தை ஒப்பிட்டுப் பாருங்கள்.',
    twinCardSupplierTitle: 'சப்ளையர் கொள்முதல்',
    twinCardSupplierSub: 'இந்தச் சலுகையை என்னால் வாங்க முடியுமா?',
    twinCardDelayTitle: 'தாமதமான வசூல்',
    twinCardDelaySub: 'வாடிக்கையாளர் தாமதமாகப் பணம் தந்தால்?',
    twinCardExpenseTitle: 'கூடுதல் செலவு',
    twinCardExpenseSub: 'எதிர்பாராத செலவைச் சமாளிக்க முடியுமா?',
    comingSoonTag: '· விரைவில்',
    supportedComparisonTitle: '3-வழி ஒப்பீடு தயாராக உள்ளது',
    supportedComparisonPrefix: 'உடனடி கட்டணம், நிராகரிப்பு மற்றும் தவணை பேச்சுவார்த்தை ஆகியவற்றை உங்கள்',
    supportedComparisonSuffix: 'கையிருப்பு பணத்துடன் கணக்குப் புத்தகத்தை மாற்றாமல் ஒப்பிடுங்கள்.',
    plannedScenarioTitle: 'திட்டமிடப்பட்ட காட்சி (விரைவில் வரும்)',
    delayedPlannedPrefix: 'தாமத வசூல் சோதனை இன்னும் டிஜிட்டல் இரட்டையில் இணைக்கப்படவில்லை. தற்போது உங்களிடம்',
    delayedPlannedSuffix: 'காலாவதியான வாடிக்கையாளர் வரவு உள்ளது.',
    reviewReceivablesCta: 'வாடிக்கையாளர் வரவுகளைப் பார் →',
    expensePlannedDesc: 'எதிர்பாராத செலவு சோதனை அடுத்த கட்டத்தில் வரும். உண்மையான செலவைப் பதிவு செய்ய பரிவர்த்தனை பதிவைப் பயன்படுத்தவும்.',
    goToRecordTxCta: 'பரிவர்த்தனை பதிவுக்குச் செல் →',
    runSimulationCta: 'ஒப்பீட்டை இயக்கு',
    runSupplierSimCta: 'சப்ளையர் கொள்முதல் ஒப்பீட்டை இயக்கு',
    supplierNegCardTitle: 'சப்ளையர் பேச்சுவார்த்தை',
    supplierNegCardSub: 'AI உதவியுடன் சிறந்த எதிர்-சலுகை பெறுங்கள்',

    activeRiskAlertsHeading: 'செயலில் உள்ள நிதி அபாய எச்சரிக்கைகள்',
    attentionRequiredSuffix: 'கவனம் தேவை',
    nextStepLabel: 'அடுத்த படி:',
    obligations7dHeading: '7 நாட்களில் செலுத்த வேண்டிய பொறுப்புகள்',
    payablesLedgerLink: 'பாக்கிகள் பேரேடு',
    no7dObligationsDesc: 'அடுத்த 7 நாட்களில் எந்த சப்ளையர் அல்லது செயல்பாட்டு செலவும் இல்லை.',
    negotiateTermsCta: 'விதிமுறை பேசு',
    scheduledOutflowLabel: 'திட்டமிட்ட செலவு',
    overdueReceivablesHeading: 'காலாவதியான வாடிக்கையாளர் வரவுகள்',
    receivablesLedgerLink: 'வரவுகள் பேரேடு',
    noOverdueBalancesDesc: 'தற்போது காலாவதியான வாடிக்கையாளர் பாக்கிகள் இல்லை.',
    recordCollectionCta: 'வசூலைப் பதிவு செய்',

    txPageTitle: 'நிதிப் பரிவர்த்தனை பதிவேடு',
    txPageSubtitle: 'விற்பனை, கொள்முதல், செலவுகள், வசூல்கள் மற்றும் GST ரசீதுகளைப் பதிவு செய்யுங்கள்.',
    addNewTxBtn: 'புதிய பரிவர்த்தனை பதிவு',
    accPageTitle: 'நிதி கணக்கியல் & பேரேடுகள்',
    accPageSubtitle: 'தானியங்கி இரட்டைப் பதிவு கணக்கியல். ஒவ்வொரு பரிவர்த்தனையும் வரவு-செலவு சமநிலையைப் பேணுகிறது.',
    balancedBadge: 'இரட்டைப் பதிவு சமநிலையில் உள்ளது',
    imbalanceBadge: 'இருப்பு சமநிலையின்மை',
    reportsPageTitle: 'நிதி நுண்ணறிவு அறிக்கைகள்',
    reportsPageSubtitle: 'அச்சிடத் தயாரான லாப-நஷ்டம், இருப்புநிலை, பணப்புழக்கம் மற்றும் கால அட்டவணைகள்.',
    printExportBtn: 'அச்சிடு / PDF ஏற்றுமதி',
    reportTabPnl: 'லாப & நஷ்ட அறிக்கை',
    reportTabBalanceSheet: 'இருப்புநிலைக் குறிப்பு',
    reportTabCashFlow: 'பணப்புழக்க சுருக்கம்',
    reportTabRecAgeing: 'வரவுகள் கால அட்டவணை',
    reportTabPayAgeing: 'பாக்கிகள் கால அட்டவணை',
    twinPageBadge: 'முதன்மை சிறப்பு அம்சம்',
    twinPageTitle: 'VAAK Foresight',
    twinPageSubtitle: 'பணம் செலவழிக்கும் முன் பணப்புழக்க நெருக்கடியை முன்கூட்டியே கணியுங்கள். உண்மையான கணக்கை மாற்றாமல் சப்ளையர் சலுகைகளைச் சோதியுங்கள்.',
    twinLiveCashLabel: 'தற்போதைய கையிருப்பு பணம்',
    twinLiveCashSub: 'கடையில் உள்ள உடனடி பணம்',
    twinParamsTitle: 'சப்ளையர் ஒப்பந்த அளவுருக்கள்',
    twinExplanationLabel: 'இரட்டை விளக்கம்:',
    negPageTitle: 'சப்ளையர் பேச்சுவார்த்தை உதவியாளர்',
    negPageSubtitle: 'தமிழ், Tanglish அல்லது ஆங்கிலத்தில் மரியாதையான எதிர்-சலுகைகளை உருவாக்குங்கள்.',
    settingsPageTitle: 'வணிக விவரம் & அமைப்புகள்',
    settingsPageSubtitle: 'உங்கள் நிறுவன விவரம், விருப்ப மொழி மற்றும் அடிப்படை அமைப்புகளை மாற்றுங்கள்.',
    resetDemoDataBtn: 'மாதிரி தரவை மீட்டமை',
    confirmResetMeenaBtn: 'ஸ்ரீனிவாஸ் டெக்ஸ்டைல்ஸ் தரவுக்கு மீட்டமை',
  },

  tanglish: {
    tagline: 'Voice to Value',
    navDashboard: 'Dashboard',
    navTransactions: 'Transaction Podunga',
    navAccounting: 'Accounts & Ledgers',
    navReports: 'Reports & Analysis',
    navTwin: 'VAAK Foresight',
    navTwinSub: 'Financial Digital Twin',
    navNegotiation: 'Supplier Negotiation',
    navAlerts: 'Risk Alerts',
    navSettings: 'Business Profile',

    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    dashboardSubtitle: 'Unga business cash nilamaiyum next best moves-um inga irukku.',
    proactiveAlertsTitle: 'Mun-Echarikkai Alerts',
    viewAll: 'Ellam Paaru',
    noActiveAlertsShort: 'Ippo endha financial risk alert-um illa.',
    cashLabel: 'Kaiyiruppu Cash',
    wisprAssistant: 'Wispr Flow Voice Assistant',
    resetDemoBaseline: 'Demo Baseline Reset Pannu',
    restoreBaselineConfirm: 'Initial Chennai textile baseline-ku reset pannalama?',
    confirmReset: 'Reset Confirm Pannu',
    cancel: 'Cancel',
    moduleTitles: {
      transactions: {
        title: 'Transaction Podunga',
        subtitle: 'Sales, purchase, expenses, matrum GST invoices manage pannunga.',
      },
      accounting: {
        title: 'Accounts & Ledgers',
        subtitle: 'Double-entry ledger, varavu, baaki, matrum financial statements.',
      },
      reports: {
        title: 'Reports & Analysis',
        subtitle: 'Print-ready P&L, balance sheet, cash flow, matrum ageing reports.',
      },
      twin: {
        title: 'VAAK Foresight',
        subtitle: 'Financial Digital Twin — cash spend pannurathukku munnaadi test panni paarunga.',
      },
      negotiation: {
        title: 'Supplier Negotiation',
        subtitle: 'Multilingual counteroffer matrum staggered payment terms ready pannunga.',
      },
      alerts: {
        title: 'Risk Alerts',
        subtitle: 'Cash flow, supplier baaki, matrum overdue varavu mun-echarikkai.',
      },
      settings: {
        title: 'Business Profile',
        subtitle: 'Unga shop details, GSTIN, matrum language preference set pannunga.',
      },
    },

    voicePrompt: 'Unga business update sollunga... (e.g., “Kumar-ku ₹15,000 credit sale panninen”)',
    kpiCash: 'Kaiyiruppu Cash',
    kpiCashCovers: '7-day due-ku podhum',
    kpiCashShortfall: '7-day cash patrakurai',
    kpiReceivables: 'Customer Varavu',
    customerSingular: 'customer',
    customerPlural: 'customers',
    kpiPayables: 'Supplier Baaki',
    dueIn7dSuffix: '7 naal-la due',
    zeroDueIn7d: '7 naal-la ₹0 due',
    kpiInventory: 'Stock / Inventory',
    inventorySub: 'Cotton, Silk & Garments',
    kpiWorkingCapital: 'Working Capital',
    workingCapitalSub: 'Current Assets − Liabilities',

    forecastTitle: '7-Day Cash Flow Forecast',
    marginTitle: 'Revenue & Margin Vivaram',
    tab7DayForecast: '7-Day Forecast',
    tabRevenueMargin: 'Revenue & Margin',
    todayLabel: 'Innaikku:',
    day7ProjectedLabel: 'Day 7 Kanippu:',
    dayPrefix: 'Day',
    liveCashNote: 'Current cash & bank balance',
    duePrefix: 'Katta vendiyathu:',
    noScheduledNote: 'Scheduled due illa (₹0 conservative inflow)',
    forecastFootnotePrefix: 'Live cash minus',
    forecastFootnoteObligations: '7-day obligations',
    forecastFootnoteSuppliers: 'suppliers',
    forecastFootnoteWages: 'wages & rent',
    forecastFootnoteInflows: 'Conservative expected inflows: ₹0.',
    insufficientForecastTitle: 'Cash flow data podhumaana alavu illa',
    insufficientForecastDesc: '7-day forecast paakka sales, expense, illa supplier dues podunga.',
    provisionalBannerTitle: 'Provisional profit dhaan:',
    provisionalBannerDesc: 'Current sales-ku COGS (stock cost) podala; adha ₹0-nu assume pannala.',
    cogsStatusLabel: 'COGS Status',
    grossMarginLabel: 'Gross Margin',
    missingLabel: 'Podala',
    provisionalProfitLabel: 'Provisional Profit',
    netProfitLabel: 'Net Profit',
    recordedSalesLabel: 'Recorded Sales',
    noPeriodPnlTitle: 'Innum period sales illa expenses podala',
    noPeriodPnlDesc: 'Opening balances mattum reconciled-aa irukku. Margins paakka sales/expenses record pannunga.',

    keyInsightsTitle: 'Mukkiya Financial Insights',
    insightBufferPrefix: '7 naal kalichu projected cash buffer',
    insightBufferSuffix: '(₹0 conservative inflow-nu vachirukkom)',
    insightShortfallPrefix: '7 naal-la cash shortfall',
    insightShortfallSuffix: 'vara vaaippu irukku',
    insightObligationsSuffix: 'obligations 7 naal-la katta vendiyathu irukku',
    insightSupplierWord: 'supplier',
    insightWagesWord: 'wages & rent',
    insightTotalPayables: 'total baaki',
    insightReceivablesPrefix: 'Customer varavu total',
    insightOverdueSuffix: 'overdue',
    insightInventoryLabel: 'Stock',
    insightWorkingCapitalLabel: 'Working capital',
    insightPeriodSales: 'Period sales',
    insightProvProfit: 'Provisional profit',
    insightCogsMissing: '(COGS podala)',
    insightNetProfit: 'Net profit',
    insightMarginOn: 'margin) on',
    insightSalesWord: 'sales',
    insightNoPeriodPnl: 'Innum period revenue/expenses podala (opening balances mattum)',

    recentTxTitle: 'Recent Transactions',
    noTxRecorded: 'Innum transactions edhuvum podala',
    recordFirstTx: 'First transaction podunga',
    settledLabel: 'Paid',
    pendingLabel: 'Baaki',
    invoiceLabel: 'Bill / Invoice',

    riskAlertsTitle: 'Proactive Risk Alerts',
    activeSuffix: 'Active',
    statusSuffix: 'Status',
    noRiskAlertsTitle: 'Active risk alerts illa',
    noRiskAlertsDesc: 'Cash buffer matrum overdue balances safe-aa irukku.',

    upcomingObligationsTitle: 'Varum Financial Obligations',
    payablesTab: 'Katta Vendiyathu',
    receivablesTab: 'Vara Vendiyathu',
    noObligationsMsg: 'Ippo endha outstanding obligation-um illa.',
    totalLabel: 'Total',
    dueInDaysPrefix: 'Due in',
    daysWord: 'naal',
    staggerNegotiate: 'Split / Pesunga',
    sevenDayObligationTag: '7-day obligation',
    allReceivablesSettled: 'Ellaa customer varavum collect aayiduchu.',
    overdueSuffix: 'overdue',
    currentLabel: 'Current',
    collectPayment: 'Vasool Podu',
    nextBestActionsTitle: 'Next Best Actions (Priority)',
    noUrgentActions: 'Ippo urgent action edhuvum thevai illa.',
    highPriority: 'High Priority',
    mediumPriority: 'Medium Priority',

    twinPanelTitle: 'VAAK Foresight',
    twinPanelSub: 'Financial Digital Twin',
    twinPanelDesc: 'Oru business decision edukkarathukku munnaadi financial impact paaru.',
    twinCardSupplierTitle: 'Supplier Purchase',
    twinCardSupplierSub: 'Indha offer nammalaala afford panna mudiyuma?',
    twinCardDelayTitle: 'Delayed Collection',
    twinCardDelaySub: 'Customer late-aa pay panna enna aagum?',
    twinCardExpenseTitle: 'Additional Expense',
    twinCardExpenseSub: 'Unexpected selavu samalikka mudiyuma?',
    comingSoonTag: '· Seekiram varum',
    supportedComparisonTitle: '3-Way Comparison Ready-aa irukku',
    supportedComparisonPrefix: 'Upfront Accept, Decline, matrum Staggered Negotiate options-a unga live',
    supportedComparisonSuffix: 'cash-oda ledger maathaama compare panni paarunga.',
    plannedScenarioTitle: 'Planned Scenario (Ippo ready illa)',
    delayedPlannedPrefix: 'Delayed collection test Digital Twin-la innum add aagala. Ippo ungalukku',
    delayedPlannedSuffix: 'overdue customer receivables irukku.',
    reviewReceivablesCta: 'Customer Receivables Paaru →',
    expensePlannedDesc: 'Unexpected expense simulation next phase-la varum. Real expense poda Record Transaction use pannunga.',
    goToRecordTxCta: 'Transaction Podunga →',
    runSimulationCta: 'Simulation Run Pannu',
    runSupplierSimCta: 'Supplier Purchase Simulate Pannu',
    supplierNegCardTitle: 'Supplier Negotiation',
    supplierNegCardSub: 'AI-oda smarter counteroffer ready pannunga',

    activeRiskAlertsHeading: 'Active Financial Risk Alerts',
    attentionRequiredSuffix: 'Gavanam Thevai',
    nextStepLabel: 'Next step:',
    obligations7dHeading: '7 Naal-la Katta Vendiyavai',
    payablesLedgerLink: 'Payables Ledger',
    no7dObligationsDesc: 'Next 7 days-la supplier payment illa operating due edhuvum illa.',
    negotiateTermsCta: 'Terms Pesunga',
    scheduledOutflowLabel: 'Scheduled outflow',
    overdueReceivablesHeading: 'Overdue Customer Varavu',
    receivablesLedgerLink: 'Receivables Ledger',
    noOverdueBalancesDesc: 'Ippo overdue customer balance edhuvum illa.',
    recordCollectionCta: 'Vasool Record Pannu',

    txPageTitle: 'Financial Transactions Registry',
    txPageSubtitle: 'Sales, purchase, expense, vasool, matrum GST invoices inga record pannunga.',
    addNewTxBtn: 'Pudhu Transaction Podu',
    accPageTitle: 'Financial Accounting & Ledgers',
    accPageSubtitle: 'Auto double-entry accounts. Ovvoru sale, purchase, payment-um balanced debit-credit maintain pannum.',
    balancedBadge: 'Double-Entry Balanced',
    imbalanceBadge: 'Trial Balance Imbalance',
    reportsPageTitle: 'Financial Reports & Statements',
    reportsPageSubtitle: 'Print-ready P&L, Balance Sheet, Cash Flow, matrum Ageing reports.',
    printExportBtn: 'Print / PDF Edu',
    reportTabPnl: 'Profit & Loss Statement',
    reportTabBalanceSheet: 'Balance Sheet',
    reportTabCashFlow: 'Cash Flow Summary',
    reportTabRecAgeing: 'Receivables Ageing',
    reportTabPayAgeing: 'Payables Ageing',
    twinPageBadge: 'Flagship Feature',
    twinPageTitle: 'VAAK Foresight',
    twinPageSubtitle: 'Pana kashtam varum munnaadi cash flow check pannunga. Real accounts maathaama supplier deals test panni paarunga.',
    twinLiveCashLabel: 'Current Live Cash',
    twinLiveCashSub: 'Kadaila ippo irukka cash',
    twinParamsTitle: 'Supplier Deal Parameters',
    twinExplanationLabel: 'Twin Explanation:',
    negPageTitle: 'Supplier Negotiation Copilot',
    negPageSubtitle: 'Tamil, Tanglish, illa English-la mariyadhaiyaana cash-safe counteroffer draft pannunga.',
    settingsPageTitle: 'Business Profile & Settings',
    settingsPageSubtitle: 'Unga shop details, preferred language, matrum baseline settings maathunga.',
    resetDemoDataBtn: 'Demo Data Reset Pannu',
    confirmResetMeenaBtn: 'Srinivas Textiles-ku Reset Confirm Pannu',
  },
};

export function getTranslations(lang?: AppLanguage): Translations {
  return TRANSLATIONS[lang || 'en'] || TRANSLATIONS.en;
}

export function getLocalizedGreeting(lang?: AppLanguage): string {
  const tr = getTranslations(lang);
  const hour = new Date().getHours();
  if (hour < 12) return tr.greetingMorning;
  if (hour < 17) return tr.greetingAfternoon;
  return tr.greetingEvening;
}
