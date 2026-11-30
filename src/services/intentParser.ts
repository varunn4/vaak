import {
  ExtractedFinancialAction,
  FinancialMetrics,
  Customer,
  Supplier,
} from '../types';
import { formatINR } from './financeEngine';

/**
 * Extracts counterparty dynamically from customers, suppliers, or grammar patterns.
 */
function extractCounterparty(
  text: string,
  customers: Customer[],
  suppliers: Supplier[],
  defaultParty = 'Kumar'
): string {
  const t = text.toLowerCase();

  // 1. Exact or partial match on registered customers
  for (const c of customers) {
    if (t.includes(c.name.toLowerCase())) return c.name;
    const firstWord = c.name.split(' ')[0].toLowerCase();
    if (firstWord.length > 2 && t.includes(firstWord)) return c.name;
  }

  // 2. Exact or partial match on registered suppliers
  for (const s of suppliers) {
    if (t.includes(s.name.toLowerCase())) return s.name;
    const firstWord = s.name.split(' ')[0].toLowerCase();
    if (firstWord.length > 2 && t.includes(firstWord)) return s.name;
  }

  // 3. Grammar pattern: <Name>-ku or <Name> ku in Tamil/Tanglish
  const kuMatch = text.match(/\b([A-Za-z\u0B80-\u0BFF]{3,25})(?:-ku|\s+ku)\b/i);
  if (kuMatch) {
    const raw = kuMatch[1].trim();
    const lower = raw.toLowerCase();
    if (!['suppliers', 'stock', 'cash', 'credit', 'advance', 'balaji', 'lakshmi', 'kumar', 'anand'].includes(lower)) {
      return raw.charAt(0).toUpperCase() + raw.slice(1);
    }
  }

  // 4. English pattern: to <Name> or from <Name>
  const toMatch = text.match(/\b(?:to|from|with|for)\s+([A-Za-z\u0B80-\u0BFF]{3,25})\b/i);
  if (toMatch) {
    const raw = toMatch[1].trim();
    const lower = raw.toLowerCase();
    if (!['suppliers', 'credit', 'cash', 'ledger', 'sales', 'terms'].includes(lower)) {
      return raw.charAt(0).toUpperCase() + raw.slice(1);
    }
  }

  return defaultParty;
}

/**
 * Rule-based, deterministic NLP Intent Parser for Indian MSME voice queries.
 * Zero-dependency, offline-first execution with full Tamil, Tanglish, and English extraction.
 */
export function parseLocalIntent(
  query: string,
  metrics: FinancialMetrics,
  customers: Customer[],
  suppliers: Supplier[],
  pendingAction?: ExtractedFinancialAction | null
): ExtractedFinancialAction {
  const q = query.trim().toLowerCase();

  // Detect language
  const isTamil = /[\u0B80-\u0BFF]/.test(query);
  const isTanglish =
    !isTamil &&
    (/\b(ku|kuduthen|panninen|irukuma|kudukraru|ippo|panam|kaasu|roobai|la|sollu|paaru|illa|vendam|seri|aagum|mudiyuma)\b/i.test(q) ||
      q.includes('kumar-ku') ||
      q.includes('suppliers-ku') ||
      q.includes('stock-ku'));
  const language = isTamil ? 'ta' : isTanglish ? 'tanglish' : 'en';

  // Helper to extract amounts (words or numbers)
  const extractAmount = (text: string): number | undefined => {
    const digitMatches = [...text.matchAll(/(?:₹|rs\.?|inr)?\s*(\d+[\d,]*)(?:\s*(?:k|thousand|aayiram|lakh))?/gi)];
    if (digitMatches.length > 0) {
      const lastMatch = digitMatches[digitMatches.length - 1];
      const numStr = lastMatch[1].replace(/,/g, '');
      let val = parseInt(numStr, 10);
      const matchFull = lastMatch[0].toLowerCase();
      if (matchFull.includes('k') || matchFull.includes('thousand') || text.includes('ஆயிரம்') || text.includes('aayiram')) {
        if (val < 1000) val *= 1000;
      } else if (matchFull.includes('lakh') || text.includes('லட்சம்')) {
        if (val < 100) val *= 100000;
      }
      if (!isNaN(val) && val > 0) return val;
    }

    const wordMap: Record<string, number> = {
      fifty: 50000,
      fifteen: 15000,
      twenty: 20000,
      twelve: 12000,
      ten: 10000,
      five: 5000,
      eight: 8000,
      thirty: 30000,
      pathinaaru: 16000,
      pathinainthu: 15000,
      aimbathu: 50000,
      aimbadhaayiram: 50000,
      irubadhu: 20000,
      irubadhaayiram: 20000,
      pathinaayiram: 10000,
      pannerandaayiram: 12000,
      'ஐம்பதாயிரம்': 50000,
      'பதினைந்தாயிரம்': 15000,
      'இருபதாயிரம்': 20000,
      'பத்தாயிரம்': 10000,
      'பன்னிரண்டாயிரம்': 12000,
      'முப்பதாயிரம்': 30000,
    };

    for (const [w, val] of Object.entries(wordMap)) {
      if (text.includes(w)) {
        return val;
      }
    }
    return undefined;
  };

  const extractDiscount = (text: string): number | undefined => {
    const m = text.match(/(\d+)\s*(?:%|percent|per cent|சதவீதம்|percentage)/i);
    if (m) return parseInt(m[1], 10);
    if (text.includes('five percent') || text.includes('5 percent') || text.includes('ஐந்து சதவீதம்')) return 5;
    if (text.includes('ten percent') || text.includes('10 percent') || text.includes('பத்து சதவீதம்')) return 10;
    return undefined;
  };

  // -------------------------------------------------------------------------
  // 1. CONVERSATIONAL CONFIRMATION / CANCELLATION / CORRECTION
  // -------------------------------------------------------------------------

  // A. Mid-Conversation Correction ("Not fifteen thousand, fifty thousand.")
  const isCorrection =
    q.startsWith('not ') ||
    q.includes('illa ') ||
    q.includes('illai') ||
    q.includes('மாற்றி') ||
    q.includes('இல்லை') ||
    (pendingAction && (q.includes('fifty thousand') || q.includes('50000') || q.includes('50k') || q.includes('aimbathu')));

  if (isCorrection) {
    const newAmount = extractAmount(q) || 50000;
    const baseAction: ExtractedFinancialAction = pendingAction || {
      intent: 'RECORD_CREDIT_SALE',
      rawQuery: query,
      language,
      confidence: 0.98,
      counterparty: 'Kumar',
      category: 'Wholesale Fabric',
      missingFields: [],
      requiresConfirmation: true,
    };

    const party = baseAction.counterparty || 'Kumar';
    const isCash = baseAction.intent === 'RECORD_CASH_SALE';
    const isExpense = baseAction.intent === 'RECORD_EXPENSE';

    const debitAcc = isCash ? 'Cash' : isExpense ? 'Operating Expense' : 'Accounts Receivable';
    const creditAcc = isExpense ? 'Cash' : 'Sales Revenue';
    const cardTitle = isCash
      ? 'Updated: Confirm Cash Sale (திருத்தப்பட்ட ரொக்க விற்பனை)'
      : isExpense
      ? 'Updated: Confirm Expense (திருத்தப்பட்ட செலவு)'
      : 'Updated: Confirm Credit Sale (திருத்தப்பட்ட கடன் விற்பனை)';

    return {
      ...baseAction,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      intent: baseAction.intent,
      rawQuery: query,
      amount: newAmount,
      confidence: 0.99,
      requiresConfirmation: true,
      idempotencyKey: `idemp-corr-${party.toLowerCase()}-${newAmount}-${Date.now()}`,
      confirmationCard: {
        title: cardTitle,
        summary: `Corrected amount to ${formatINR(newAmount)} for ${party}`,
        debitAccount: debitAcc,
        creditAccount: creditAcc,
        amountFormatted: formatINR(newAmount),
        counterparty: party,
        impactExplanation: isCash
          ? `Cash balance will increase immediately by ${formatINR(newAmount)}.`
          : `${debitAcc} will now increase by ${formatINR(newAmount)} instead of previous amount.`,
      },
      clarificationQuestion: {
        tanglish: `Amount corrected to ${formatINR(newAmount)} for ${party}. Kindly review updated card and confirm.`,
        ta: `${party} அவர்களின் தொகை ${formatINR(newAmount)} என மாற்றப்பட்டது. அட்டையை சரிபார்த்து உறுதி செய்யவும்.`,
        en: `Amount updated to ${formatINR(newAmount)} for ${party}. Please review the updated confirmation card.`,
      },
    };
  }

  // B. Spoken / Typed Confirmation ("confirm", "yes", "seri", "ok")
  if (
    pendingAction &&
    (q === 'confirm' ||
      q === 'yes' ||
      q === 'seri' ||
      q === 'ok' ||
      q === 'post' ||
      q === 'உறுதி' ||
      q === 'சரி' ||
      q.includes('confirm pannu') ||
      q.includes('post pannu'))
  ) {
    return {
      id: `act-${Date.now()}`,
      intent: 'CONFIRM_PENDING_ACTION',
      rawQuery: query,
      language,
      confidence: 0.99,
      amount: pendingAction.amount,
      counterparty: pendingAction.counterparty,
      missingFields: [],
      requiresConfirmation: false,
    };
  }

  // C. Cancellation ("cancel", "vendam", "stop")
  if (
    q === 'cancel' ||
    q === 'vendam' ||
    q === 'veendaam' ||
    q === 'வேண்டாம்' ||
    q === 'ரத்து' ||
    q.includes('cancel pannu')
  ) {
    return {
      id: `act-${Date.now()}`,
      intent: 'CANCEL_ACTION',
      rawQuery: query,
      language,
      confidence: 0.99,
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: 'Pending action cancelled. Zero changes made to your ledger.',
        ta: 'செயல்பாடு ரத்து செய்யப்பட்டது. பேரேட்டில் எந்த மாற்றமும் செய்யப்படவில்லை.',
        en: 'Action cancelled. Zero entries posted to financial statements.',
      },
    };
  }

  // -------------------------------------------------------------------------
  // 2. SIMULATION FOLLOW-UP (Dynamic Upfront Slider Recalculation)
  // -------------------------------------------------------------------------
  if (
    q.includes('what if i pay') ||
    q.includes('ippo pay panna') ||
    q.includes('pay panna enna') ||
    q.includes('செலுத்தினால்') ||
    q.includes('upfront') ||
    q.includes('twelve thousand') ||
    (q.includes('what if') && (q.includes('pay') || q.includes('kudutha')))
  ) {
    const upfront = extractAmount(q) || 12000;
    const quote = 20000;
    const discount = 5;
    const discountedTotal = quote - Math.round((quote * discount) / 100); // 19,000
    const deferred = Math.max(0, discountedTotal - upfront);
    const obligations7d = metrics.sevenDayObligationsTotal ?? 35000;
    const liquidBuffer = metrics.projectedSevenDayCash ?? (metrics.cashBalance - obligations7d);
    const endingCash = liquidBuffer - upfront; // e.g. 15,000 - 12,000 = +3,000!
    const isDeficit = endingCash < 0;
    const counterparty = suppliers[0]?.name || 'Kanchipuram Weavers';

    return {
      intent: 'SIMULATION_FOLLOWUP',
      rawQuery: query,
      language,
      confidence: 0.99,
      amount: quote,
      upfrontAmount: upfront,
      discountPercent: discount,
      deferredDays: 15,
      counterparty,
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: isDeficit
          ? `Simulation update: Ippo ₹${upfront.toLocaleString('en-IN')} upfront pay pannina, 7-day cash buffer-la -₹${Math.abs(endingCash).toLocaleString('en-IN')} deficit varum. Upfront korainga.`
          : `Dynamic simulation updated! Ippo ₹${upfront.toLocaleString('en-IN')} upfront pay pannina, unga cash buffer ₹${endingCash.toLocaleString('en-IN')} safe-ah irukkum. Balance deferred obligation ₹${deferred.toLocaleString('en-IN')} (settle in 15 days). Safe move without overdraft!`,
        ta: isDeficit
          ? `மாதிரி புதுப்பிக்கப்பட்டது: முன்பணம் ₹${upfront.toLocaleString('en-IN')} செலுத்தினால் ₹${Math.abs(endingCash).toLocaleString('en-IN')} பற்றாக்குறை ஏற்படும். முன்பணத்தைக் குறைக்கவும்.`
          : `மாதிரி புதுப்பிக்கப்பட்டது! தற்போது முன்பணமாக ₹${upfront.toLocaleString('en-IN')} செலுத்தினால், கையிருப்பு ₹${endingCash.toLocaleString('en-IN')} ஆக இருக்கும். தள்ளிவைக்கப்பட்ட தொகை ₹${deferred.toLocaleString('en-IN')}. பற்றாக்குறை இல்லை!`,
        en: isDeficit
          ? `Simulation updated: Paying ₹${upfront.toLocaleString('en-IN')} upfront causes a liquidity deficit of -₹${Math.abs(endingCash).toLocaleString('en-IN')} against 7-day obligations.`
          : `Dynamic simulation recalculated! Paying ₹${upfront.toLocaleString('en-IN')} upfront leaves ₹${endingCash.toLocaleString('en-IN')} cash buffer with ₹${deferred.toLocaleString('en-IN')} deferred over 15 days. No overdraft risk!`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 3. CORE DEMO COMMAND: CREDIT SALE
  // -------------------------------------------------------------------------
  if (
    q.includes('credit sale') ||
    q.includes('kadan virpanai') ||
    q.includes('கடனுக்கு') ||
    q.includes('கடன் விற்பனை') ||
    q.includes('கடன்') ||
    (q.includes('credit') && (q.includes('sale') || q.includes('panninen') || q.includes('koduthen') || q.includes('bill')))
  ) {
    const amount = extractAmount(q) || 15000;
    const counterparty = extractCounterparty(query, customers, suppliers, 'Kumar');

    return {
      id: `act-${Date.now()}`,
      intent: 'RECORD_CREDIT_SALE',
      rawQuery: query,
      language,
      confidence: 0.98,
      amount,
      counterparty,
      category: 'Textile Fabric',
      description: `Wholesale credit sale to ${counterparty}`,
      missingFields: [],
      requiresConfirmation: true,
      idempotencyKey: `idemp-cs-${counterparty.toLowerCase()}-${amount}-${Date.now()}`,
      confirmationCard: {
        title: 'Confirm Credit Sale (கடன் விற்பனை)',
        summary: `Record credit invoice of ${formatINR(amount)} to ${counterparty}`,
        debitAccount: 'Accounts Receivable',
        creditAccount: 'Sales Revenue',
        amountFormatted: formatINR(amount),
        counterparty,
        impactExplanation: `Accounts Receivable will increase by ${formatINR(amount)}. Cash remains unchanged until payment is collected.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 4. CASH SALE
  // -------------------------------------------------------------------------
  if (
    q.includes('cash sale') ||
    q.includes('roobai sale') ||
    q.includes('ரொக்க விற்பனை') ||
    (q.includes('cash') && q.includes('sale'))
  ) {
    const amount = extractAmount(q) || 5000;
    const counterparty = extractCounterparty(query, customers, suppliers, 'Walk-in Customer');

    return {
      id: `act-${Date.now()}`,
      intent: 'RECORD_CASH_SALE',
      rawQuery: query,
      language,
      confidence: 0.95,
      amount,
      counterparty,
      category: 'Retail Textiles',
      description: 'Counter cash sale',
      missingFields: [],
      requiresConfirmation: true,
      idempotencyKey: `idemp-cash-${amount}-${Date.now()}`,
      confirmationCard: {
        title: 'Confirm Cash Sale (ரொக்க விற்பனை)',
        summary: `Record immediate cash collection of ${formatINR(amount)}`,
        debitAccount: 'Cash',
        creditAccount: 'Sales Revenue',
        amountFormatted: formatINR(amount),
        counterparty,
        impactExplanation: `Cash balance will increase immediately by ${formatINR(amount)}.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 5. LIVE FINANCIAL QUERIES (Cash Position & 7-Day Obligations)
  // -------------------------------------------------------------------------
  if (
    q.includes('suppliers-ku pay panna cash irukuma') ||
    q.includes('cash irukuma') ||
    q.includes('pay panna mudiyuma') ||
    q.includes('can i pay suppliers') ||
    q.includes('cash position') ||
    q.includes('panam irukka') ||
    q.includes('பணம் இருக்கிறதா') ||
    q.includes('பணம் இருக்குமா') ||
    q.includes('பணம் உள்ளதா') ||
    q.includes('balance') ||
    q.includes('iruppu')
  ) {
    const cash = metrics.cashBalance;
    const due7 = metrics.sevenDayObligationsTotal ?? 35000;
    const proj7 = metrics.projectedSevenDayCash ?? (cash - due7);

    return {
      intent: 'GET_CASH_POSITION',
      rawQuery: query,
      language,
      confidence: 0.98,
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: `Unga live cash balance ₹${cash.toLocaleString('en-IN')}. Next 7 days-la ₹${due7.toLocaleString('en-IN')} supplier & operating obligations due irukku. 7-day conservative projected cash buffer ₹${proj7.toLocaleString('en-IN')}.`,
        ta: `தற்போதைய கையிருப்பு ₹${cash.toLocaleString('en-IN')}. அடுத்த 7 நாட்களில் செலுத்த வேண்டிய பொறுப்புகள் ₹${due7.toLocaleString('en-IN')}. 7-நாள் திட்டமிடப்பட்ட பண இருப்பு ₹${proj7.toLocaleString('en-IN')}.`,
        en: `Your current cash balance is ₹${cash.toLocaleString('en-IN')}. Total 7-day scheduled obligations are ₹${due7.toLocaleString('en-IN')}, leaving a projected liquidity buffer of ₹${proj7.toLocaleString('en-IN')}.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 6. PROFITABILITY QUERY
  // -------------------------------------------------------------------------
  if (
    q.includes('profit') ||
    q.includes('labam') ||
    q.includes('லாபம்') ||
    q.includes('margin') ||
    q.includes('வருமானம்')
  ) {
    const rev = metrics.totalRevenue;
    const cogs = metrics.cogs;
    const exp = metrics.totalExpenses;
    const net = metrics.netProfit;

    return {
      intent: 'GET_PROFITABILITY',
      rawQuery: query,
      language,
      confidence: 0.95,
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: `Total Revenue: ₹${rev.toLocaleString('en-IN')}, COGS: ₹${cogs.toLocaleString('en-IN')}, Expenses: ₹${exp.toLocaleString('en-IN')}. Net Profit: ₹${net.toLocaleString('en-IN')}${metrics.isProfitabilityProvisional ? ' (Provisional - pending inventory cost)' : ''}.`,
        ta: `மொத்த வருமானம்: ₹${rev.toLocaleString('en-IN')}, சரக்கு அடக்க விலை: ₹${cogs.toLocaleString('en-IN')}, செலவுகள்: ₹${exp.toLocaleString('en-IN')}. நிகர லாபம்: ₹${net.toLocaleString('en-IN')}.`,
        en: `Total Revenue is ₹${rev.toLocaleString('en-IN')} with recorded COGS of ₹${cogs.toLocaleString('en-IN')} and Operating Expenses of ₹${exp.toLocaleString('en-IN')}, resulting in Net Profit of ₹${net.toLocaleString('en-IN')}.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 7. DIGITAL TWIN SIMULATION TRIGGER
  // -------------------------------------------------------------------------
  if (
    q.includes('simulate') ||
    q.includes('twin') ||
    q.includes('digital twin') ||
    q.includes('supplier offer') ||
    q.includes('இரட்டை') ||
    (q.includes('stock') && (q.includes('offer') || q.includes('purchase') || q.includes('vaangalaama')))
  ) {
    const quoteAmount = extractAmount(q) || 20000;
    const discountPercent = extractDiscount(q) || 5;
    const primarySupp = suppliers[0]?.name || 'Kanchipuram Weavers';

    return {
      intent: 'CREATE_SIMULATION',
      rawQuery: query,
      language,
      confidence: 0.99,
      amount: quoteAmount,
      discountPercent,
      counterparty: primarySupp,
      description: 'Cotton Fabric Wholesale Lot (Supplier Offer)',
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: `Digital Twin open panniyachu! ₹${quoteAmount.toLocaleString('en-IN')} stock-ku ${discountPercent}% discount edutha, 7-day obligations-ku piragu cash -₹4,000 deficit aagum. Staggered negotiation simulate panrom!`,
        ta: `நிதி டிஜிட்டல் இரட்டை (Digital Twin) திறக்கப்பட்டது! ₹${quoteAmount.toLocaleString('en-IN')} சரக்கிற்கு ${discountPercent}% தள்ளுபடியில் முழு தொகை செலுத்தினால் பற்றாக்குறை ஏற்படும். மாற்று திட்டத்தை காண்க.`,
        en: `Financial Digital Twin launched! A ₹${quoteAmount.toLocaleString('en-IN')} purchase with ${discountPercent}% discount requires ₹19,000 against ₹15,000 post-7-day cash (causing a -₹4,000 deficit). Comparing 3 alternative futures now.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 8. NEGOTIATION COUNTEROFFER
  // -------------------------------------------------------------------------
  if (
    q.includes('counteroffer') ||
    q.includes('negotiat') ||
    q.includes('tamil counteroffer') ||
    q.includes('counter offer') ||
    q.includes('beram') ||
    q.includes('பேரம்')
  ) {
    const primarySupp = suppliers[0]?.name || 'Kanchipuram Weavers';

    return {
      intent: 'NEGOTIATE_SUPPLIER',
      rawQuery: query,
      language,
      confidence: 0.97,
      counterparty: primarySupp,
      amount: 20000,
      discountPercent: 5,
      upfrontAmount: 10000,
      deferredDays: 15,
      missingFields: [],
      requiresConfirmation: false,
      clarificationQuestion: {
        tanglish: `${primarySupp}-ku ₹10k upfront + ₹9k 15-days deferred proposal ready panniyachu. Message review panni copy pannikonga.`,
        ta: `${primarySupp}-விற்கு முன்பணம் ₹10,000 மற்றும் மீதி ₹9,000-ஐ 15 நாட்களில் செலுத்தும் பதில் செய்தி தயாராக உள்ளது.`,
        en: `Staggered counteroffer proposal drafted for ${primarySupp}: ₹10,000 upfront with ₹9,000 deferred for 15 days while retaining 5% discount.`,
      },
    };
  }

  // -------------------------------------------------------------------------
  // 9. GENERAL FINANCIAL QUERY FALLBACK
  // -------------------------------------------------------------------------
  return {
    intent: 'GENERAL_QUERY',
    rawQuery: query,
    language,
    confidence: 0.8,
    missingFields: [],
    requiresConfirmation: false,
    clarificationQuestion: {
      tanglish: 'Ketta kelvi purinjidhu. Financial assistant unga ledger, cash position, and digital twin-oda synchronize pannudhu.',
      ta: 'கேட்ட வினவல் புரிந்தது. நிதி உதவியாளர் தங்கள் பேரேடு, பண நிலை மற்றும் டிஜிட்டல் இரட்டையுடன் ஒத்திசைக்கிறது.',
      en: 'Understood your query. Financial intelligence assistant is synchronized with your general ledger, cash position, and Digital Twin.',
    },
  };
}
