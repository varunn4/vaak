import {
  ExtractedFinancialAction,
  FinancialMetrics,
  Customer,
  Supplier,
} from '../types';
import { parseLocalIntent } from './intentParser';

export class GeminiService {
  /**
   * Interprets user voice/text query through the server-side Gemini proxy.
   * If offline or no API key, seamlessly falls back to the deterministic local engine.
   * Preserves conversational context and pending action states.
   */
  static async interpretFinancialCommand(
    query: string,
    metrics: FinancialMetrics,
    customers: Customer[],
    suppliers: Supplier[],
    pendingAction?: ExtractedFinancialAction | null
  ): Promise<ExtractedFinancialAction> {
    // 1. Direct local detection for mid-conversation corrections, confirmations, or cancellations
    const trimmed = query.trim().toLowerCase();
    const isCorrectionOrCancelOrConfirm =
      trimmed.startsWith('not ') ||
      trimmed.includes('illa') ||
      trimmed.includes('illai') ||
      trimmed === 'confirm' ||
      trimmed === 'yes' ||
      trimmed === 'seri' ||
      trimmed === 'ok' ||
      trimmed === 'cancel' ||
      trimmed === 'vendam' ||
      (pendingAction && (trimmed.includes('fifty') || trimmed.includes('50000') || trimmed.includes('50k')));

    if (isCorrectionOrCancelOrConfirm) {
      return parseLocalIntent(query, metrics, customers, suppliers, pendingAction);
    }

    // 2. Query server-side Gemini Proxy
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000); // 7s timeout

      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          query,
          context: {
            businessType: 'Textile Wholesale (Chennai, Sowcarpet)',
            cashBalance: metrics.cashBalance,
            accountsReceivable: metrics.accountsReceivable,
            accountsPayable: metrics.accountsPayable,
            workingCapital: metrics.workingCapital,
            customers: customers.map(c => ({ name: c.name, outstanding: c.outstandingBalance })),
            suppliers: suppliers.map(s => ({ name: s.name, outstanding: s.outstandingBalance, dueInDays: s.dueWithinDays })),
            pendingAction: pendingAction ? { intent: pendingAction.intent, amount: pendingAction.amount, counterparty: pendingAction.counterparty } : null,
          },
        }),
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const validIntents = [
          'RECORD_CREDIT_SALE',
          'RECORD_CASH_SALE',
          'RECORD_EXPENSE',
          'CUSTOMER_COLLECTION',
          'SUPPLIER_PAYMENT',
          'LIABILITY_PAYMENT',
          'CHECK_CASH_AVAILABILITY',
          'CREATE_SIMULATION',
          'SIMULATION_FOLLOWUP',
          'NEGOTIATE_SUPPLIER',
          'GET_CASH_POSITION',
          'GET_PROFITABILITY',
          'GET_RECEIVABLES_SUMMARY',
          'CONFIRM_PENDING_ACTION',
          'CANCEL_ACTION',
        ];

        if (
          data &&
          typeof data.intent === 'string' &&
          validIntents.includes(data.intent) &&
          !data.fallback
        ) {
          // Hydrate with deterministic engine to guarantee confirmation card & i18n invariants
          const localFallback = parseLocalIntent(query, metrics, customers, suppliers, pendingAction);
          return {
            ...localFallback,
            ...data,
            confidence: typeof data.confidence === 'number' && !isNaN(data.confidence) ? data.confidence : 0.95,
            confirmationCard: data.confirmationCard || localFallback.confirmationCard,
            clarificationQuestion: data.clarificationQuestion || localFallback.clarificationQuestion,
            missingFields: Array.isArray(data.missingFields) ? data.missingFields : [],
            requiresConfirmation: data.requiresConfirmation ?? localFallback.requiresConfirmation,
          };
        }
      }
    } catch {
      // Graceful fallback to deterministic engine on timeout or proxy unavailability
    }

    // High precision deterministic rule-based engine
    return parseLocalIntent(query, metrics, customers, suppliers, pendingAction);
  }

  /**
   * Generates a contextual multilingual negotiation counteroffer message.
   */
  static generateCounterofferMessage(params: {
    supplierName: string;
    itemDescription: string;
    originalQuote: number;
    discountPercent: number;
    discountedTotal: number;
    proposedUpfront: number;
    proposedDeferred: number;
    deferralDays: number;
    language: 'ta' | 'tanglish' | 'en';
    businessName?: string;
    city?: string;
  }): string {
    const {
      supplierName,
      itemDescription,
      originalQuote,
      discountPercent,
      discountedTotal,
      proposedUpfront,
      proposedDeferred,
      deferralDays,
      language,
      businessName = 'Srinivas Textiles',
      city = 'Chennai',
    } = params;

    const signature = `${businessName}, ${city}.`;

    if (language === 'ta') {
      return `வணக்கம் ${supplierName},

தாங்கள் வழங்கிய ${itemDescription} சரக்கிற்கான கொட்டேஷன் (ரூ. ${originalQuote.toLocaleString('en-IN')}, ${discountPercent}% தள்ளுபடியுடன் நிகர விலை ரூ. ${discountedTotal.toLocaleString('en-IN')}) பரிசீலித்தோம்.

நமது நீண்ட கால வணிக நல்லுறவின் அடிப்படையில், நாங்கள் உடனடியாக முன்பணமாக ரூ. ${proposedUpfront.toLocaleString('en-IN')} செலுத்துகிறோம். மீதமுள்ள ரூ. ${proposedDeferred.toLocaleString('en-IN')}-ஐ அடுத்த ${deferralDays} நாட்களுக்குள் முழுமையாக செட்டில் செய்ய ஒப்புக்கொள்கிறோம்.

${discountPercent}% தள்ளுபடியுடன் இந்த நிபந்தனைகளுக்கு ஒப்புதல் தருமாறு அன்புடன் கேட்டுக்கொள்கிறோம்.

நன்றி,
${signature}`;
    }

    if (language === 'tanglish') {
      return `Vanakkam ${supplierName},

Unga ${itemDescription} stock quote (Rs. ${originalQuote.toLocaleString('en-IN')} with ${discountPercent}% discount = net Rs. ${discountedTotal.toLocaleString('en-IN')}) check pannom.

Namma regular trade relationship base panni, ippo immediate advance payment Rs. ${proposedUpfront.toLocaleString('en-IN')} remit panrom. Balance Rs. ${proposedDeferred.toLocaleString('en-IN')}-ah next ${deferralDays} days credit-la settle panna request panrom.

5% discount retain panni indha staggered terms-ku ok sonna, ippove advance transfer panrom.

Nandri,
${signature}`;
    }

    return `Dear ${supplierName},

Thank you for your quotation for ${itemDescription} valued at ₹${originalQuote.toLocaleString('en-IN')} with a ${discountPercent}% special discount (net ₹${discountedTotal.toLocaleString('en-IN')}).

In light of our ongoing trade relationship, we propose an immediate upfront payment of ₹${proposedUpfront.toLocaleString('en-IN')}, with the remaining balance of ₹${proposedDeferred.toLocaleString('en-IN')} payable in ${deferralDays} days.

Please confirm acceptance of these terms so we can remit the advance today.

Warm regards,
${signature}`;
  }
}
