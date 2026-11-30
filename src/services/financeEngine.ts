import {
  FinancialMetrics,
  RiskAlert,
  RecommendedAction,
  Customer,
  Supplier,
  Transaction,
} from '../types';
import { getSupplierDueWithin7Days } from './accountingEngine';

/**
 * Standard Indian Rupee currency formatter (e.g. ₹15,000 or ₹1,20,000)
 */
export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const absVal = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(absVal);
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

/**
 * Format currency with Lakhs / Thousands suffix for compact charts and badges
 */
export function formatCompactINR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(1)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1)} L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)} k`;
  }
  return `${sign}₹${abs}`;
}

/**
 * Generates proactive, deterministic financial alerts based on live shared numbers.
 */
export function evaluateRiskAlerts(
  metrics: FinancialMetrics,
  customers: Customer[],
  suppliers: Supplier[],
  lang: 'en' | 'ta' | 'tanglish' = 'en'
): RiskAlert[] {
  const alerts: RiskAlert[] = [];

  const supplierDue7Days =
    metrics.sevenDaySupplierPayables ??
    suppliers.reduce((sum, s) => sum + getSupplierDueWithin7Days(s), 0);
  const operatingDue7Days = metrics.sevenDayOperatingObligations ?? 0;
  const totalDue7Days = metrics.sevenDayObligationsTotal ?? supplierDue7Days + operatingDue7Days;
  const projected7DayCash = metrics.projectedSevenDayCash ?? metrics.cashBalance - totalDue7Days;

  // Check 1: Cash vs 7-Day Obligations (Supplier tranches + wages & rent)
  if (projected7DayCash < 0) {
    alerts.push({
      id: 'alert-cash-deficit-urgent',
      level: 'CRITICAL',
      title:
        lang === 'ta'
          ? '7-நாள் பணப் பற்றாக்குறை கணிப்பு'
          : lang === 'tanglish'
          ? '7-Day Cash Shortfall Varum'
          : 'Projected 7-Day Cash Shortfall',
      message:
        lang === 'ta'
          ? `கையிருப்பு பணம் (${formatINR(metrics.cashBalance)}) அடுத்த 7 நாள் பொறுப்புகளை (${formatINR(totalDue7Days)}) விட ${formatINR(Math.abs(projected7DayCash))} குறைவாக உள்ளது.`
          : lang === 'tanglish'
          ? `Kaiyiruppu cash (${formatINR(metrics.cashBalance)}) varum 7-day dues-a (${formatINR(totalDue7Days)}) vida ${formatINR(Math.abs(projected7DayCash))} kammiya irukku.`
          : `Available cash (${formatINR(metrics.cashBalance)}) falls short of upcoming 7-day obligations (${formatINR(totalDue7Days)}) by ${formatINR(Math.abs(projected7DayCash))}.`,
      metric: lang === 'ta' ? 'பணப் பற்றாக்குறை' : 'Cash Deficit Gap',
      value: formatINR(Math.abs(projected7DayCash)),
      recommendation:
        lang === 'ta'
          ? 'காலாவதியான வரவுகளை வசூலிக்கவும் அல்லது டிஜிட்டல் இரட்டை மூலம் சப்ளையர் தவணைகளைப் பேசுங்கள்.'
          : lang === 'tanglish'
          ? 'Overdue varavu vasool pannunga illa Digital Twin use panni staggered supplier terms pesunga.'
          : 'Collect overdue receivables or negotiate staggered supplier installments using Digital Twin.',
      actionText:
        lang === 'ta'
          ? 'பணத் திட்டத்தை ஒப்பிடு'
          : lang === 'tanglish'
          ? 'Cash Plan Simulate Pannu'
          : 'Simulate Cash Plan',
      actionType: 'TWIN_SIMULATION',
    });
  } else if (totalDue7Days > 0 && projected7DayCash <= 20000) {
    alerts.push({
      id: 'alert-cash-buffer-tight-7d',
      level: 'WARNING',
      title:
        lang === 'ta'
          ? `7 நாட்களில் கையிருப்பு ${formatINR(projected7DayCash)}-ஆக குறையலாம்`
          : lang === 'tanglish'
          ? `7 naal-la cash ${formatINR(projected7DayCash)}-ku kuraiyalaam`
          : `Cash may fall to ${formatINR(projected7DayCash)} in 7 days`,
      message:
        lang === 'ta'
          ? `அடுத்த 7 நாட்களில் ${formatINR(totalDue7Days)} செலுத்த வேண்டியுள்ளது (${formatINR(supplierDue7Days)} சப்ளையர்${operatingDue7Days > 0 ? ` + ${formatINR(operatingDue7Days)} சம்பளம் & வாடகை` : ''}); ₹0 பாதுகாப்பான வரவு அனுமானம்.`
          : lang === 'tanglish'
          ? `7 naal-la ${formatINR(totalDue7Days)} katta vendiyathu irukku (${formatINR(supplierDue7Days)} supplier${operatingDue7Days > 0 ? ` + ${formatINR(operatingDue7Days)} wages & rent` : ''}); ₹0 conservative inflows-nu vachirukkom.`
          : `${formatINR(totalDue7Days)} in obligations due within 7 days (${formatINR(supplierDue7Days)} supplier payables${operatingDue7Days > 0 ? ` + ${formatINR(operatingDue7Days)} wages & rent` : ''}) with ₹0 conservative inflows assumed.`,
      metric: lang === 'ta' ? '7-நாள் பண இருப்பு' : 'Projected 7-Day Buffer',
      value: formatINR(projected7DayCash),
      recommendation:
        lang === 'ta'
          ? 'காலாவதியான வரவுகளை விரைவாக வசூலிக்கவும் அல்லது சப்ளையர் தவணை விதிமுறைகளைப் பேசுங்கள்.'
          : lang === 'tanglish'
          ? 'Overdue collections seekiram vasool pannunga illa supplier payment split panna pesunga.'
          : 'Expedite overdue collections or negotiate staggered supplier payment terms.',
      actionText:
        lang === 'ta'
          ? 'டிஜிட்டல் இரட்டையைப் பார்'
          : lang === 'tanglish'
          ? 'Digital Twin Paaru'
          : 'Explore Digital Twin',
      actionType: 'TWIN_SIMULATION',
    });
  }

  // Check 2: Immediate 7-day supplier payable reminder
  if (supplierDue7Days > 0) {
    const urgentSupplier = suppliers
      .filter(s => getSupplierDueWithin7Days(s) > 0)
      .sort((a, b) => a.dueWithinDays - b.dueWithinDays)[0];
    if (urgentSupplier) {
      alerts.push({
        id: 'alert-supplier-due-7d',
        level: 'WARNING',
        title:
          lang === 'ta'
            ? `7 நாட்களில் ${formatINR(supplierDue7Days)} சப்ளையர் பாக்கி`
            : lang === 'tanglish'
            ? `7 naal-la ${formatINR(supplierDue7Days)} supplier baaki due`
            : `${formatINR(supplierDue7Days)} supplier payables due in 7 days`,
        message:
          lang === 'ta'
            ? `${urgentSupplier.name}-க்கு ${urgentSupplier.dueWithinDays} நாட்களில் ${formatINR(getSupplierDueWithin7Days(urgentSupplier))} செலுத்த வேண்டும் (மொத்த பாக்கி ${formatINR(urgentSupplier.outstandingBalance)}).`
            : lang === 'tanglish'
            ? `${urgentSupplier.name}-ku ${urgentSupplier.dueWithinDays} naal-la ${formatINR(getSupplierDueWithin7Days(urgentSupplier))} katta vendiyathu irukku (total baaki ${formatINR(urgentSupplier.outstandingBalance)}).`
            : `${urgentSupplier.name} has ${formatINR(getSupplierDueWithin7Days(urgentSupplier))} due in ${urgentSupplier.dueWithinDays} days (out of ${formatINR(urgentSupplier.outstandingBalance)} total payable).`,
        metric: lang === 'ta' ? '7-நாள் சப்ளையர் பாக்கி' : '7-Day Supplier Due',
        value: formatINR(supplierDue7Days),
        recommendation:
          lang === 'ta'
            ? 'கையிருப்பு பணத்தைப் பாதுகாக்க பகுதி அல்லது தவணை கட்டணத்தைப் பேசுங்கள்.'
            : lang === 'tanglish'
            ? 'Cash buffer kaappaatha part-payment illa deferred schedule pesunga.'
            : 'Negotiate a deferred or part-payment schedule to preserve cash buffer.',
        actionText:
          lang === 'ta'
            ? 'விதிமுறை பேசு'
            : lang === 'tanglish'
            ? 'Terms Pesunga'
            : 'Negotiate Terms',
        actionType: 'NEGOTIATE',
      });
    }
  }

  // Check 3: Overdue Receivables Ageing
  const overdueCustomers = customers
    .filter(c => c.daysOverdue > 0 && c.outstandingBalance > 0)
    .sort((a, b) => b.daysOverdue - a.daysOverdue);

  if (overdueCustomers.length > 0) {
    const totalOverdue = overdueCustomers.reduce((s, c) => s + c.outstandingBalance, 0);
    const worstCustomer = overdueCustomers[0];
    alerts.push({
      id: 'alert-overdue-receivables',
      level: 'WARNING',
      title:
        lang === 'ta'
          ? `காலாவதியான வரவு: ${worstCustomer.name}`
          : lang === 'tanglish'
          ? `Overdue Varavu: ${worstCustomer.name}`
          : `Overdue Receivable: ${worstCustomer.name}`,
      message:
        lang === 'ta'
          ? `${worstCustomer.name}-இடம் ${formatINR(worstCustomer.outstandingBalance)} நிலுவையில் உள்ளது (${worstCustomer.daysOverdue} நாட்கள் தாமதம்). மொத்த தாமத வரவு: ${formatINR(totalOverdue)}.`
          : lang === 'tanglish'
          ? `${worstCustomer.name}-kitta ${formatINR(worstCustomer.outstandingBalance)} pending-aa irukku (${worstCustomer.daysOverdue} naal overdue). Total overdue: ${formatINR(totalOverdue)}.`
          : `${worstCustomer.name} has ${formatINR(worstCustomer.outstandingBalance)} pending (${worstCustomer.daysOverdue} days overdue). Total overdue receivables: ${formatINR(totalOverdue)}.`,
      metric: lang === 'ta' ? 'காலாவதியான வரவுகள்' : 'Overdue Receivables',
      value: formatINR(totalOverdue),
      recommendation:
        lang === 'ta'
          ? 'வாடிக்கையாளரைத் தொடர்புகொண்டு வசூலைப் பதிவு செய்தால் 7-நாள் பண இருப்பு வலுவாகும்.'
          : lang === 'tanglish'
          ? 'Customer-kitta follow up panni vasool record panna 7-day cash strong aagum.'
          : 'Follow up with customer and record collection to strengthen 7-day cash.',
      actionText:
        lang === 'ta'
          ? 'வாடிக்கையாளர் பேரேடு'
          : lang === 'tanglish'
          ? 'Customer Ledger Paaru'
          : 'View Customer Ledger',
      actionType: 'VIEW_RECEIVABLES',
    });
  }

  // Check 4: Favourable Working Capital Indicator (suppressed during active liquidity deficits)
  if (metrics.workingCapital > 100000 && projected7DayCash > 0) {
    alerts.push({
      id: 'alert-healthy-working-capital',
      level: 'FAVORABLE',
      title:
        lang === 'ta'
          ? 'வலுவான செயல்பாட்டு மூலதன நிலை'
          : lang === 'tanglish'
          ? 'Strong Working Capital Nilamai'
          : 'Healthy Working Capital Position',
      message:
        lang === 'ta'
          ? `செயல்பாட்டு மூலதனம் ${formatINR(metrics.workingCapital)} உள்ளது (நடப்பு சொத்துக்கள் ${formatINR(metrics.totalCurrentAssets ?? metrics.cashBalance + metrics.accountsReceivable + metrics.inventoryValue)} − நடப்பு பொறுப்புகள் ${formatINR(metrics.totalCurrentLiabilities ?? metrics.accountsPayable)}).`
          : lang === 'tanglish'
          ? `Working capital ${formatINR(metrics.workingCapital)}-la nallaa irukku (Current Assets ${formatINR(metrics.totalCurrentAssets ?? metrics.cashBalance + metrics.accountsReceivable + metrics.inventoryValue)} minus Current Liabilities ${formatINR(metrics.totalCurrentLiabilities ?? metrics.accountsPayable)}).`
          : `Working capital stands at ${formatINR(metrics.workingCapital)} (Current Assets ${formatINR(metrics.totalCurrentAssets ?? metrics.cashBalance + metrics.accountsReceivable + metrics.inventoryValue)} minus Current Liabilities ${formatINR(metrics.totalCurrentLiabilities ?? metrics.accountsPayable)}).`,
      metric: lang === 'ta' ? 'செயல்பாட்டு மூலதனம்' : 'Working Capital',
      value: formatINR(metrics.workingCapital),
      recommendation:
        lang === 'ta'
          ? 'பணம் செலவழிக்கும் முன் டிஜிட்டல் இரட்டையில் சரக்கு கொள்முதலை ஒப்பிட்டுப் பாருங்கள்.'
          : lang === 'tanglish'
          ? 'Cash spend pannurathukku munnaadi Digital Twin-la stock purchase simulate panni paarunga.'
          : 'Simulate stock purchases in Digital Twin before committing cash.',
      actionText:
        lang === 'ta'
          ? 'கொள்முதலை ஒப்பிடு'
          : lang === 'tanglish'
          ? 'Purchase Simulate Pannu'
          : 'Simulate Purchase',
      actionType: 'TWIN_SIMULATION',
    });
  }

  // Check 5: Customer Credit Limit Enforcement
  const breachedCustomers = customers.filter(
    c => c.creditLimit > 0 && c.outstandingBalance > c.creditLimit
  );
  if (breachedCustomers.length > 0) {
    const breached = breachedCustomers[0];
    alerts.push({
      id: `alert-credit-limit-${breached.id}`,
      level: 'WARNING',
      title:
        lang === 'ta'
          ? `${breached.name} கடன் வரம்பை மீறிவிட்டார்`
          : lang === 'tanglish'
          ? `${breached.name} credit limit cross aagiduchu`
          : `Credit limit breached for ${breached.name}`,
      message:
        lang === 'ta'
          ? `நிலுவை ${formatINR(breached.outstandingBalance)} ஆனது அனுமதிக்கப்பட்ட வரம்பான ${formatINR(breached.creditLimit)}-ஐ விட அதிகம்.`
          : lang === 'tanglish'
          ? `Outstanding ${formatINR(breached.outstandingBalance)} credit limit ${formatINR(breached.creditLimit)}-ah vida adhigama irukku.`
          : `Outstanding balance of ${formatINR(breached.outstandingBalance)} exceeds approved credit limit of ${formatINR(breached.creditLimit)}.`,
      metric: lang === 'ta' ? 'கடன் வரம்பு' : 'Credit Limit',
      value: formatINR(breached.creditLimit),
      recommendation:
        lang === 'ta'
          ? 'நிலுவைத் தொகையை வசூலிக்கும் வரை புதிய கடன் விற்பனையை நிறுத்தி வைக்கவும்.'
          : lang === 'tanglish'
          ? 'Overdue vasool aagum varai pudhu credit sales hold pannunga.'
          : 'Pause further credit sales until outstanding balance is collected below credit limit.',
      actionText:
        lang === 'ta'
          ? 'வாடிக்கையாளர் பட்டியல்'
          : lang === 'tanglish'
          ? 'Customer View'
          : 'View Customer Ledger',
      actionType: 'VIEW_RECEIVABLES',
    });
  }

  return alerts;
}

/**
 * Generates prioritized, data-driven actionable recommendations from live financial records.
 */
export function getRecommendedActions(
  metrics: FinancialMetrics,
  suppliers: Supplier[],
  customers: Customer[] = [],
  lang: 'en' | 'ta' | 'tanglish' = 'en'
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  // 1. Overdue customer collection action (derived from live customers)
  const worstOverdueCustomer = customers
    .filter(c => c.outstandingBalance > 0 && c.daysOverdue > 0)
    .sort((a, b) => b.daysOverdue - a.daysOverdue)[0];

  if (worstOverdueCustomer) {
    const liftedBuffer = formatINR(
      (metrics.projectedSevenDayCash ?? metrics.cashBalance) + worstOverdueCustomer.outstandingBalance
    );
    actions.push({
      id: `action-collect-${worstOverdueCustomer.id}`,
      priority: 'HIGH',
      title:
        lang === 'ta'
          ? `${worstOverdueCustomer.name}-இடம் உள்ள ${formatINR(worstOverdueCustomer.outstandingBalance)} தாமத வரவை வசூலிக்கவும்`
          : lang === 'tanglish'
          ? `${worstOverdueCustomer.name}-kitta irukka ${formatINR(worstOverdueCustomer.outstandingBalance)} overdue vasool pannunga`
          : `Follow up ${formatINR(worstOverdueCustomer.outstandingBalance)} overdue from ${worstOverdueCustomer.name}`,
      impact:
        lang === 'ta'
          ? `வசூலித்தால் 7-நாள் பண இருப்பு ${liftedBuffer}-ஆக உயரும்`
          : lang === 'tanglish'
          ? `Collect aanaa 7-day cash buffer ${liftedBuffer}-ku uyarum`
          : `Lifts projected 7-day cash buffer to ${liftedBuffer} upon collection`,
      actionLabel:
        lang === 'ta'
          ? 'பணம் வசூலி'
          : lang === 'tanglish'
          ? 'Vasool Podu'
          : 'Collect Payment',
      targetView: 'accounting',
    });
  }

  // 2. Urgent 7-day supplier payable negotiation action (derived from live suppliers)
  const urgentSupplier = suppliers
    .filter(s => getSupplierDueWithin7Days(s) > 0)
    .sort((a, b) => a.dueWithinDays - b.dueWithinDays)[0];

  if (urgentSupplier) {
    const dueNow = getSupplierDueWithin7Days(urgentSupplier);
    actions.push({
      id: `action-supplier-${urgentSupplier.id}`,
      priority: 'HIGH',
      title:
        lang === 'ta'
          ? `${urgentSupplier.dueWithinDays} நாட்களில் ${urgentSupplier.name}-க்கு செலுத்த வேண்டிய ${formatINR(dueNow)}-ஐ திட்டமிடவும்`
          : lang === 'tanglish'
          ? `${urgentSupplier.dueWithinDays} naal-la ${urgentSupplier.name}-ku katta vendiya ${formatINR(dueNow)} plan pannunga`
          : `Plan ${formatINR(dueNow)} due to ${urgentSupplier.name} in ${urgentSupplier.dueWithinDays} days`,
      impact:
        lang === 'ta'
          ? `7-நாள் பண இருப்பை (${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)}) பாதுகாக்கும் (மொத்த பாக்கி ${formatINR(urgentSupplier.outstandingBalance)})`
          : lang === 'tanglish'
          ? `${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)} 7-day cash buffer-a kaappaathum (total baaki ${formatINR(urgentSupplier.outstandingBalance)})`
          : `Protects ${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)} projected 7-day cash buffer (total payable ${formatINR(urgentSupplier.outstandingBalance)})`,
      actionLabel:
        lang === 'ta'
          ? 'விதிமுறை உருவாக்கு'
          : lang === 'tanglish'
          ? 'Terms Draft Pannu'
          : 'Draft Terms',
      targetView: 'negotiation',
      contextData: {
        supplierName: urgentSupplier.name,
        quote: dueNow,
      },
    });
  }

  // 3. Digital Twin simulation before new stock purchase
  const primarySupplier = suppliers[0]?.name || 'Kanchipuram Weavers';
  actions.push({
    id: 'action-explore-twin',
    priority: 'MEDIUM',
    title:
      lang === 'ta'
        ? 'பணம் செலவழிக்கும் முன் அடுத்த சப்ளையர் கொள்முதலை ஒப்பிடுங்கள்'
        : lang === 'tanglish'
        ? 'Cash spend pannurathukku munnaadi next supplier purchase simulate pannunga'
        : 'Simulate next supplier purchase before committing cash',
    impact:
      lang === 'ta'
        ? `உடனடி பணம் (${formatINR(metrics.cashBalance)}) மற்றும் 7-நாள் இருப்போடு (${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)}) தவணை விதிமுறைகளைச் சோதியுங்கள்`
        : lang === 'tanglish'
        ? `Unga ${formatINR(metrics.cashBalance)} live cash (${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)} post-7d buffer)-oda upfront vs staggered terms test pannunga`
        : `Test upfront vs staggered terms against ${formatINR(metrics.cashBalance)} live cash (${formatINR(metrics.projectedSevenDayCash ?? metrics.cashBalance)} post-7-day buffer)`,
    actionLabel:
      lang === 'ta'
        ? 'ஒப்பீட்டை இயக்கு'
        : lang === 'tanglish'
        ? 'Run Simulation'
        : 'Run Simulation',
    targetView: 'twin',
    contextData: {
      supplierName: primarySupplier,
      quote: 20000,
      discount: 5,
    },
  });

  return actions;
}

/**
 * Detects rapid duplicate submissions within a 5-second debouncing window.
 */
export function checkDuplicateTransaction(
  existingTx: Transaction[],
  amount: number,
  counterparty: string,
  type: string
): boolean {
  return existingTx.some(
    tx =>
      tx.amount === amount &&
      tx.type === type &&
      tx.counterparty.toLowerCase().trim() === counterparty.toLowerCase().trim() &&
      Math.abs(Date.now() - new Date(tx.createdAt).getTime()) < 5000 // 5 seconds debounce
  );
}
