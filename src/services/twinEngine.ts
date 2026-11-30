import {
  FinancialMetrics,
  DigitalTwinSimulation,
  TwinScenarioResult,
} from '../types';

export interface SimulationParams {
  baselineMetrics: FinancialMetrics;
  supplierName: string;
  itemDescription: string;
  quoteAmount: number;
  discountPercent: number;
  negotiatedUpfront: number;
  deferralDays: number;
}

export interface CollectionDelayParams {
  baselineMetrics: FinancialMetrics;
  customerName: string;
  invoiceAmount: number;
  daysOverdue: number;
  promptDiscountPercent?: number;
}

export interface UnexpectedExpenseParams {
  baselineMetrics: FinancialMetrics;
  expenseDescription: string;
  expenseAmount: number;
  staggeredUpfront: number;
  deferralDays?: number;
}

/**
 * Deterministic Financial Digital Twin simulation engine for Supplier Purchases.
 * Evaluates cash against liquid uncommitted reserves (Cash minus 7-day committed obligations).
 */
export function simulateSupplierStockOffer(params: SimulationParams): DigitalTwinSimulation {
  const {
    baselineMetrics,
    supplierName,
    itemDescription,
    quoteAmount,
    discountPercent,
    negotiatedUpfront,
    deferralDays,
  } = params;

  const baselineCash = baselineMetrics.cashBalance;
  const baselineWC = baselineMetrics.workingCapital;
  const obligations7d = baselineMetrics.sevenDayObligationsTotal ?? 35000;
  // Available uncommitted liquidity buffer before discretionary purchase
  const liquidBuffer =
    baselineMetrics.projectedSevenDayCash !== undefined
      ? baselineMetrics.projectedSevenDayCash
      : baselineCash - obligations7d;

  // 1. Calculations for SCENARIO A: ACCEPT IMMEDIATELY
  const discountAmountA = Math.round((quoteAmount * discountPercent) / 100);
  const costA = Math.max(0, quoteAmount - discountAmountA); // e.g. 20,000 - 1,000 = 19,000
  const immediateCashOutflowA = costA;
  // Ending cash post-7-day obligations: 15,000 - 19,000 = -4,000 deficit!
  const projectedEndingCashA = liquidBuffer - immediateCashOutflowA;
  const isDeficitA = projectedEndingCashA < 0;
  const deficitAmountA = isDeficitA ? Math.abs(projectedEndingCashA) : 0;
  const projectedWCA = baselineWC;

  const acceptScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 1: Accept Immediately',
    tagline: 'Pay 100% upfront to seize the discount immediately',
    cost: costA,
    discountReceived: discountAmountA,
    immediateCashOutflow: immediateCashOutflowA,
    deferredObligation: 0,
    projectedEndingCash: projectedEndingCashA,
    projectedWorkingCapital: projectedWCA,
    cashDeficit: isDeficitA,
    deficitAmount: deficitAmountA,
    riskRating: isDeficitA ? 'CRITICAL_RISK' : projectedEndingCashA < 5000 ? 'MODERATE' : 'SAFE',
    summaryTamil: isDeficitA
      ? `உடனடி பணம் செலுத்துதல் ₹${costA.toLocaleString('en-IN')}. 7-நாள் கடமைகளுக்குப் பின் நிகர கையிருப்பு -₹${deficitAmountA.toLocaleString('en-IN')} பற்றாக்குறை ஏற்படும். ஆபத்தானது!`
      : `உடனடி பணம் செலுத்துதல் ₹${costA.toLocaleString('en-IN')}. தள்ளுபடி பெற்றது ₹${discountAmountA.toLocaleString('en-IN')}. மீதமுள்ள கையிருப்பு ₹${projectedEndingCashA.toLocaleString('en-IN')}.`,
    summaryTanglish: isDeficitA
      ? `Full amount ₹${costA.toLocaleString('en-IN')} ippo pay panna, 7-day obligations-ku piragu ungalukku -₹${deficitAmountA.toLocaleString('en-IN')} cash deficit aagum. Idhu romba risk!`
      : `Full amount ₹${costA.toLocaleString('en-IN')} pay pannina, discount ₹${discountAmountA.toLocaleString('en-IN')} kidaikkum, cash balance ₹${projectedEndingCashA.toLocaleString('en-IN')} irukkum.`,
    summaryEnglish: isDeficitA
      ? `Paying full ₹${costA.toLocaleString('en-IN')} upfront creates a post-7-day cash deficit of ₹${deficitAmountA.toLocaleString('en-IN')} against committed obligations. Critical liquidity risk!`
      : `Paying full ₹${costA.toLocaleString('en-IN')} upfront secures ₹${discountAmountA.toLocaleString('en-IN')} discount with ₹${projectedEndingCashA.toLocaleString('en-IN')} liquidity buffer remaining.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Purchase Outflow', projectedCash: baselineCash - immediateCashOutflowA },
      { day: 'Day 7 (Committed Obligations)', projectedCash: projectedEndingCashA },
      { day: 'Day 14', projectedCash: projectedEndingCashA },
      { day: 'Day 30', projectedCash: projectedEndingCashA },
    ],
  };

  // 2. Calculations for SCENARIO B: DECLINE OFFER
  const declineScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 2: Decline Offer',
    tagline: 'Preserve liquid cash reserve; pass on the discounted lot',
    cost: 0,
    discountReceived: 0,
    immediateCashOutflow: 0,
    deferredObligation: 0,
    projectedEndingCash: liquidBuffer,
    projectedWorkingCapital: baselineWC,
    cashDeficit: liquidBuffer < 0,
    deficitAmount: liquidBuffer < 0 ? Math.abs(liquidBuffer) : 0,
    riskRating: 'SAFE',
    summaryTamil: `ஆஃபரை நிராகரித்தால் கையிருப்பு மற்றும் 7-நாள் பாதுகாப்பு ₹${liquidBuffer.toLocaleString('en-IN')} அப்படியே இருக்கும். பற்றாக்குறை இல்லை.`,
    summaryTanglish: `Offer decline pannina, post-7d cash buffer ₹${liquidBuffer.toLocaleString('en-IN')} safe-ah irukum. Zero deficit, aana discount miss aagum.`,
    summaryEnglish: `Declining preserves your full ₹${liquidBuffer.toLocaleString('en-IN')} post-7-day liquid cash reserve with zero deficit, but foregoes ₹${discountAmountA.toLocaleString('en-IN')} margin benefit.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Decision Point', projectedCash: baselineCash },
      { day: 'Day 7 (Committed Obligations)', projectedCash: liquidBuffer },
      { day: 'Day 14', projectedCash: liquidBuffer },
      { day: 'Day 30', projectedCash: liquidBuffer },
    ],
  };

  // 3. Calculations for SCENARIO C: NEGOTIATE STAGGERED TERMS (Dynamic upfront slider)
  const costC = costA;
  const upfrontC = Math.min(negotiatedUpfront, costC);
  const deferredC = costC - upfrontC;
  // Ending cash post-7-day obligations: 15,000 - 10,000 = 5,000 (or 15,000 - 12,000 = 3,000)
  const projectedEndingCashC = liquidBuffer - upfrontC;
  const isDeficitC = projectedEndingCashC < 0;
  const deficitAmountC = isDeficitC ? Math.abs(projectedEndingCashC) : 0;

  const negotiateScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 3: Negotiate Staggered Terms',
    tagline: `Pay ₹${upfrontC.toLocaleString('en-IN')} upfront, defer balance ₹${deferredC.toLocaleString('en-IN')} over ${deferralDays} days`,
    cost: costC,
    discountReceived: discountAmountA,
    immediateCashOutflow: upfrontC,
    deferredObligation: deferredC,
    projectedEndingCash: projectedEndingCashC,
    projectedWorkingCapital: baselineWC,
    cashDeficit: isDeficitC,
    deficitAmount: deficitAmountC,
    riskRating: isDeficitC ? 'CRITICAL_RISK' : projectedEndingCashC < 3000 ? 'MODERATE' : 'SAFE',
    summaryTamil: isDeficitC
      ? `முன்பணம் ₹${upfrontC.toLocaleString('en-IN')} மிக அதிகம்! கையிருப்பு பற்றாக்குறை: ₹${deficitAmountC.toLocaleString('en-IN')}. முன்பணத்தைக் குறைக்கவும்.`
      : `முன்பணம் ₹${upfrontC.toLocaleString('en-IN')} செலுத்தி, மீதி ₹${deferredC.toLocaleString('en-IN')} தொகையை ${deferralDays} நாட்களுக்கு தள்ளி வைக்கவும். கையிருப்பு ₹${projectedEndingCashC.toLocaleString('en-IN')} பாதுகாப்பாக இருக்கும்!`,
    summaryTanglish: isDeficitC
      ? `Upfront ₹${upfrontC.toLocaleString('en-IN')} romba high. 7-day cash buffer-la -₹${deficitAmountC.toLocaleString('en-IN')} deficit varum. Upfront korainga.`
      : `Ippo ₹${upfrontC.toLocaleString('en-IN')} pay pannitu, balance ₹${deferredC.toLocaleString('en-IN')}-ah ${deferralDays} days credit-la potta, unga cash ₹${projectedEndingCashC.toLocaleString('en-IN')} safe-ah irukkum!`,
    summaryEnglish: isDeficitC
      ? `Upfront ₹${upfrontC.toLocaleString('en-IN')} exceeds safe liquidity buffer by ₹${deficitAmountC.toLocaleString('en-IN')}. Reduce upfront advance to eliminate deficit.`
      : `Pay ₹${upfrontC.toLocaleString('en-IN')} upfront, defer balance ₹${deferredC.toLocaleString('en-IN')} by ${deferralDays} days. Retains ₹${projectedEndingCashC.toLocaleString('en-IN')} liquid cash while locking in discount!`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Upfront Remittance', projectedCash: baselineCash - upfrontC },
      { day: 'Day 7 (Committed Obligations)', projectedCash: projectedEndingCashC },
      { day: 'Day 14', projectedCash: projectedEndingCashC },
      { day: `Day ${deferralDays} (Settlement)`, projectedCash: projectedEndingCashC - (deferralDays <= 30 ? deferredC : 0) },
    ],
  };

  return {
    simulationMode: 'supplier_purchase',
    baselineCash,
    baselineWorkingCapital: baselineWC,
    itemDescription,
    supplierName,
    supplierQuoteAmount: quoteAmount,
    discountPercent,
    negotiatedUpfront: upfrontC,
    deferralDays,
    acceptScenario,
    declineScenario,
    negotiateScenario,
  };
}

/**
 * Deterministic Financial Digital Twin simulation engine for Delayed Customer Collections.
 */
export function simulateCustomerCollectionDelay(params: CollectionDelayParams): DigitalTwinSimulation {
  const {
    baselineMetrics,
    customerName,
    invoiceAmount,
    daysOverdue,
    promptDiscountPercent = 3,
  } = params;

  const baselineCash = baselineMetrics.cashBalance;
  const baselineWC = baselineMetrics.workingCapital;
  const obligations7d = baselineMetrics.sevenDayObligationsTotal ?? 35000;
  const liquidBuffer = baselineMetrics.projectedSevenDayCash ?? (baselineCash - obligations7d);

  // Scenario 1: Customer delays further (0% collected now)
  const projectedCashA = liquidBuffer;
  const acceptScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 1: Full Delay (0% Inflow)',
    tagline: `Customer delays payment by additional 30 days beyond ${daysOverdue} days overdue`,
    cost: invoiceAmount,
    discountReceived: 0,
    immediateCashOutflow: 0,
    deferredObligation: invoiceAmount,
    projectedEndingCash: projectedCashA,
    projectedWorkingCapital: baselineWC,
    cashDeficit: projectedCashA < 0,
    deficitAmount: projectedCashA < 0 ? Math.abs(projectedCashA) : 0,
    riskRating: projectedCashA < 15000 ? 'MODERATE' : 'SAFE',
    summaryTamil: `வாடிக்கையாளர் ${customerName} மேலும் 30 நாட்கள் தாமதித்தால் புதிய வரவு இல்லை. 7-நாள் இருப்பு ₹${projectedCashA.toLocaleString('en-IN')} மட்டுமே.`,
    summaryTanglish: `${customerName} innum delay pannina zero inflow. Cash buffer ₹${projectedCashA.toLocaleString('en-IN')}-la tight-ah irukkum.`,
    summaryEnglish: `Customer ${customerName} delays payment by another 30 days. No immediate inflow, leaving 7-day cash buffer tight at ₹${projectedCashA.toLocaleString('en-IN')}.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Day 4', projectedCash: baselineCash - 25000 },
      { day: 'Day 7', projectedCash: projectedCashA },
      { day: 'Day 14', projectedCash: projectedCashA },
      { day: 'Day 30', projectedCash: projectedCashA },
    ],
  };

  // Scenario 2: Partial Collection Tranche (50% upfront now)
  const partialInflow = Math.round(invoiceAmount * 0.5);
  const projectedCashB = liquidBuffer + partialInflow;
  const declineScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 2: 50% Partial Settlement',
    tagline: `Secure ₹${partialInflow.toLocaleString('en-IN')} upfront, defer remaining balance by 15 days`,
    cost: invoiceAmount,
    discountReceived: 0,
    immediateCashOutflow: 0,
    deferredObligation: invoiceAmount - partialInflow,
    projectedEndingCash: projectedCashB,
    projectedWorkingCapital: baselineWC,
    cashDeficit: false,
    deficitAmount: 0,
    riskRating: 'SAFE',
    summaryTamil: `உடனடியாக 50% (₹${partialInflow.toLocaleString('en-IN')}) வசூலித்தால் 7-நாள் இருப்பு ₹${projectedCashB.toLocaleString('en-IN')} ஆக உயர்ந்து பண நெருக்கடி நீங்கும்.`,
    summaryTanglish: `50% partial ₹${partialInflow.toLocaleString('en-IN')} ippo collect pannina, 7-day cash buffer ₹${projectedCashB.toLocaleString('en-IN')}-ah strong aagidum.`,
    summaryEnglish: `Recovering 50% (₹${partialInflow.toLocaleString('en-IN')}) upfront increases 7-day cash buffer to ₹${projectedCashB.toLocaleString('en-IN')}, eliminating liquidity stress.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Partial Inflow', projectedCash: baselineCash + partialInflow },
      { day: 'Day 7', projectedCash: projectedCashB },
      { day: 'Day 14', projectedCash: projectedCashB },
      { day: 'Day 30 (Balance)', projectedCash: projectedCashB + (invoiceAmount - partialInflow) },
    ],
  };

  // Scenario 3: Prompt Cash Settlement with 3% Early Payment Discount
  const promptDiscountAmount = Math.round((invoiceAmount * promptDiscountPercent) / 100);
  const netCollected = invoiceAmount - promptDiscountAmount;
  const projectedCashC = liquidBuffer + netCollected;
  const negotiateScenario: TwinScenarioResult = {
    scenarioName: `Scenario 3: Early Settlement (${promptDiscountPercent}% Discount)`,
    tagline: `Offer ${promptDiscountPercent}% cash discount (₹${promptDiscountAmount.toLocaleString('en-IN')}) for full settlement in 3 days`,
    cost: invoiceAmount,
    discountReceived: promptDiscountAmount,
    immediateCashOutflow: 0,
    deferredObligation: 0,
    projectedEndingCash: projectedCashC,
    projectedWorkingCapital: baselineWC - promptDiscountAmount,
    cashDeficit: false,
    deficitAmount: 0,
    riskRating: 'SAFE',
    summaryTamil: `${promptDiscountPercent}% தள்ளுபடி வழங்கி உடனடியாக ₹${netCollected.toLocaleString('en-IN')} வசூலித்தால் பண இருப்பு ₹${projectedCashC.toLocaleString('en-IN')} ஆக உயரும். மிகவும் சிறந்தது!`,
    summaryTanglish: `${promptDiscountPercent}% discount koduthu ₹${netCollected.toLocaleString('en-IN')} instant collect pannina, cash buffer ₹${projectedCashC.toLocaleString('en-IN')} super safe aagum!`,
    summaryEnglish: `Incentivize prompt clearance with ${promptDiscountPercent}% discount. Inflow of ₹${netCollected.toLocaleString('en-IN')} surges cash buffer to ₹${projectedCashC.toLocaleString('en-IN')}. Optimal recovery!`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Full Inflow (Day 3)', projectedCash: baselineCash + netCollected },
      { day: 'Day 7', projectedCash: projectedCashC },
      { day: 'Day 14', projectedCash: projectedCashC },
      { day: 'Day 30', projectedCash: projectedCashC },
    ],
  };

  return {
    simulationMode: 'delayed_collection',
    baselineCash,
    baselineWorkingCapital: baselineWC,
    itemDescription: `Overdue Receivables (${daysOverdue} days)`,
    supplierName: customerName,
    supplierQuoteAmount: invoiceAmount,
    discountPercent: promptDiscountPercent,
    negotiatedUpfront: partialInflow,
    deferralDays: 15,
    acceptScenario,
    declineScenario,
    negotiateScenario,
  };
}

/**
 * Deterministic Financial Digital Twin simulation engine for Unexpected Operating Expenses.
 */
export function simulateUnexpectedExpense(params: UnexpectedExpenseParams): DigitalTwinSimulation {
  const {
    baselineMetrics,
    expenseDescription,
    expenseAmount,
    staggeredUpfront,
    deferralDays = 30,
  } = params;

  const baselineCash = baselineMetrics.cashBalance;
  const baselineWC = baselineMetrics.workingCapital;
  const obligations7d = baselineMetrics.sevenDayObligationsTotal ?? 35000;
  const liquidBuffer = baselineMetrics.projectedSevenDayCash ?? (baselineCash - obligations7d);

  // Scenario 1: Pay 100% immediate cash
  const projectedCashA = liquidBuffer - expenseAmount;
  const isDeficitA = projectedCashA < 0;
  const acceptScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 1: Pay 100% Cash Now',
    tagline: `Full immediate payment of ₹${expenseAmount.toLocaleString('en-IN')} for ${expenseDescription}`,
    cost: expenseAmount,
    discountReceived: 0,
    immediateCashOutflow: expenseAmount,
    deferredObligation: 0,
    projectedEndingCash: projectedCashA,
    projectedWorkingCapital: baselineWC - expenseAmount,
    cashDeficit: isDeficitA,
    deficitAmount: isDeficitA ? Math.abs(projectedCashA) : 0,
    riskRating: isDeficitA ? 'CRITICAL_RISK' : projectedCashA < 5000 ? 'MODERATE' : 'SAFE',
    summaryTamil: isDeficitA
      ? `முழுமையாக ₹${expenseAmount.toLocaleString('en-IN')} செலுத்தினால் 7-நாள் கடமைகளுக்குப் பின் ₹${Math.abs(projectedCashA).toLocaleString('en-IN')} பற்றாக்குறை ஏற்படும்!`
      : `முழுமையாக ₹${expenseAmount.toLocaleString('en-IN')} செலுத்தினால் மீதமுள்ள 7-நாள் பண இருப்பு ₹${projectedCashA.toLocaleString('en-IN')}.`,
    summaryTanglish: isDeficitA
      ? `Full expense ₹${expenseAmount.toLocaleString('en-IN')} ippo pay panna, 7-day cash buffer-la -₹${Math.abs(projectedCashA).toLocaleString('en-IN')} deficit varum!`
      : `Full expense ₹${expenseAmount.toLocaleString('en-IN')} pay pannina, remaining 7-day buffer ₹${projectedCashA.toLocaleString('en-IN')}.`,
    summaryEnglish: isDeficitA
      ? `Immediate cash outlay of ₹${expenseAmount.toLocaleString('en-IN')} causes a severe post-7-day deficit of ₹${Math.abs(projectedCashA).toLocaleString('en-IN')}. High risk!`
      : `Paying ₹${expenseAmount.toLocaleString('en-IN')} upfront leaves a liquid 7-day buffer of ₹${projectedCashA.toLocaleString('en-IN')}.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Expense Paid', projectedCash: baselineCash - expenseAmount },
      { day: 'Day 7', projectedCash: projectedCashA },
      { day: 'Day 14', projectedCash: projectedCashA },
      { day: 'Day 30', projectedCash: projectedCashA },
    ],
  };

  // Scenario 2: Decline / Postpone expense
  const declineScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 2: Postpone Expense',
    tagline: 'Defer non-critical expenditure until next month receivables are realized',
    cost: 0,
    discountReceived: 0,
    immediateCashOutflow: 0,
    deferredObligation: expenseAmount,
    projectedEndingCash: liquidBuffer,
    projectedWorkingCapital: baselineWC,
    cashDeficit: false,
    deficitAmount: 0,
    riskRating: 'SAFE',
    summaryTamil: `செலவை அடுத்த மாதத்திற்கு தள்ளி வைத்தால் தற்போதைய 7-நாள் கையிருப்பு ₹${liquidBuffer.toLocaleString('en-IN')} முழுமையாக பாதுகாக்கப்படும்.`,
    summaryTanglish: `Expense-ah postpone pannina, current 7-day cash ₹${liquidBuffer.toLocaleString('en-IN')} safe-ah irukkum.`,
    summaryEnglish: `Postponing expense preserves full ₹${liquidBuffer.toLocaleString('en-IN')} 7-day liquid cash reserve without deficit.`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Postponed', projectedCash: baselineCash },
      { day: 'Day 7', projectedCash: liquidBuffer },
      { day: 'Day 14', projectedCash: liquidBuffer },
      { day: 'Day 30', projectedCash: liquidBuffer },
    ],
  };

  // Scenario 3: Staggered vendor terms / Advance partial
  const upfrontC = Math.min(staggeredUpfront, expenseAmount);
  const deferredC = expenseAmount - upfrontC;
  const projectedCashC = liquidBuffer - upfrontC;
  const isDeficitC = projectedCashC < 0;
  const negotiateScenario: TwinScenarioResult = {
    scenarioName: 'Scenario 3: Staggered Vendor Terms',
    tagline: `Pay ₹${upfrontC.toLocaleString('en-IN')} advance, defer balance ₹${deferredC.toLocaleString('en-IN')} over ${deferralDays} days`,
    cost: expenseAmount,
    discountReceived: 0,
    immediateCashOutflow: upfrontC,
    deferredObligation: deferredC,
    projectedEndingCash: projectedCashC,
    projectedWorkingCapital: baselineWC - expenseAmount,
    cashDeficit: isDeficitC,
    deficitAmount: isDeficitC ? Math.abs(projectedCashC) : 0,
    riskRating: isDeficitC ? 'CRITICAL_RISK' : projectedCashC < 5000 ? 'MODERATE' : 'SAFE',
    summaryTamil: isDeficitC
      ? `முன்பணம் ₹${upfrontC.toLocaleString('en-IN')} அதிகம். பற்றாக்குறை: ₹${Math.abs(projectedCashC).toLocaleString('en-IN')}.`
      : `முன்பணம் ₹${upfrontC.toLocaleString('en-IN')} செலுத்தி, மீதி ₹${deferredC.toLocaleString('en-IN')} தொகையை ${deferralDays} நாட்கள் கழித்து செலுத்தலாம். கையிருப்பு ₹${projectedCashC.toLocaleString('en-IN')} பாதுகாப்பானது!`,
    summaryTanglish: isDeficitC
      ? `Upfront ₹${upfrontC.toLocaleString('en-IN')} too high. Deficit: ₹${Math.abs(projectedCashC).toLocaleString('en-IN')}.`
      : `Advance ₹${upfrontC.toLocaleString('en-IN')} pay pannitu, balance ₹${deferredC.toLocaleString('en-IN')}-ah ${deferralDays} days deferred-la potta cash safe!`,
    summaryEnglish: isDeficitC
      ? `Advance of ₹${upfrontC.toLocaleString('en-IN')} causes a deficit of ₹${Math.abs(projectedCashC).toLocaleString('en-IN')}. Lower advance required.`
      : `Pay ₹${upfrontC.toLocaleString('en-IN')} advance, defer remainder ₹${deferredC.toLocaleString('en-IN')} over ${deferralDays} days. Retains ₹${projectedCashC.toLocaleString('en-IN')} liquid cash!`,
    projectedCashFlow: [
      { day: 'Day 0 (Now)', projectedCash: baselineCash },
      { day: 'Advance Outflow', projectedCash: baselineCash - upfrontC },
      { day: 'Day 7', projectedCash: projectedCashC },
      { day: 'Day 14', projectedCash: projectedCashC },
      { day: `Day ${deferralDays}`, projectedCash: projectedCashC - deferredC },
    ],
  };

  return {
    simulationMode: 'additional_expense',
    baselineCash,
    baselineWorkingCapital: baselineWC,
    itemDescription: expenseDescription,
    supplierName: 'Service Vendor / Maintenance',
    supplierQuoteAmount: expenseAmount,
    discountPercent: 0,
    negotiatedUpfront: upfrontC,
    deferralDays,
    acceptScenario,
    declineScenario,
    negotiateScenario,
  };
}
