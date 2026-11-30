import React, { useState, useRef, useEffect } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import { GeminiService } from '../../services/gemini';
import { ExtractedFinancialAction, ConversationTurn } from '../../types';
import {
  Mic,
  X,
  Send,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Edit2,
  Check,
} from 'lucide-react';
import { formatINR } from '../../services/financeEngine';

export const VoiceCompanionModal: React.FC = () => {
  const {
    profile,
    showVoiceModal,
    setShowVoiceModal,
    metrics,
    customers,
    suppliers,
    recordTransaction,
    setActiveTab,
    setTwinInitialOffer,
    setNegotiationInitialData,
    conversationHistory,
    updateConversationHistory,
    logAuditEvent,
  } = useFinancial();

  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [pendingAction, setPendingAction] = useState<ExtractedFinancialAction | null>(null);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);
  const [isEditingCard, setIsEditingCard] = useState(false);
  const [editableAmount, setEditableAmount] = useState<number>(15000);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getLocalizedReply = (action: ExtractedFinancialAction): string => {
    const lang = profile.preferredLanguage;
    if (lang === 'ta') return action.clarificationQuestion?.ta || action.clarificationQuestion?.tanglish || '';
    if (lang === 'en') return action.clarificationQuestion?.en || action.clarificationQuestion?.tanglish || '';
    return action.clarificationQuestion?.tanglish || action.clarificationQuestion?.en || action.clarificationQuestion?.ta || '';
  };

  // Initialize or load conversation history
  const displayMessages = useMemoMessages(conversationHistory);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory, pendingAction]);

  // Focus textarea when modal opens for immediate Wispr Flow dictation
  useEffect(() => {
    if (showVoiceModal) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [showVoiceModal]);

  if (!showVoiceModal) return null;

  const handleSubmit = async (textToProcess?: string) => {
    const query = (textToProcess || inputText).trim();
    if (!query || isProcessing) return;

    setInputText('');
    setExecutionMessage(null);

    // Append user message to persisted history
    const userTurn: ConversationTurn = {
      id: `turn-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    updateConversationHistory(prev => [...prev, userTurn]);
    setIsProcessing(true);

    try {
      const parsedAction = await GeminiService.interpretFinancialCommand(
        query,
        metrics,
        customers,
        suppliers,
        pendingAction
      );

      setIsProcessing(false);

      // Case A: Mid-conversation correction
      if (parsedAction.intent === 'CORRECT_PENDING_ACTION') {
        setPendingAction(parsedAction);
        setEditableAmount(parsedAction.amount || 50000);
        const replyText =
          getLocalizedReply(parsedAction) ||
          `Updated amount to ${formatINR(parsedAction.amount || 50000)}. Please verify card.`;

        updateConversationHistory(prev => [
          ...prev,
          {
            id: `turn-${Date.now()}`,
            sender: 'vaak',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: parsedAction,
          },
        ]);
        return;
      }

      // Case B: Conversational confirmation ("confirm", "yes", "seri")
      if (parsedAction.intent === 'CONFIRM_PENDING_ACTION') {
        if (pendingAction) {
          executeConfirmedPosting(pendingAction);
        }
        return;
      }

      // Case C: Conversational cancellation ("cancel", "vendam")
      if (parsedAction.intent === 'CANCEL_ACTION') {
        setPendingAction(null);
        logAuditEvent({
          action: 'ACTION_CANCELLED',
          details: 'User cancelled pending transaction through conversation or button.',
          status: 'CANCELLED',
        });
        const replyText =
          getLocalizedReply(parsedAction) ||
          'Cancelled pending action. Zero changes posted to ledger.';
        updateConversationHistory(prev => [
          ...prev,
          {
            id: `turn-${Date.now()}`,
            sender: 'vaak',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        return;
      }

      // Case D: Simulation follow-up ("What if I pay twelve thousand now?")
      if (parsedAction.intent === 'SIMULATION_FOLLOWUP') {
        const upfrontVal = parsedAction.upfrontAmount || 12000;
        setTwinInitialOffer({
          supplierName: parsedAction.counterparty || suppliers[0]?.name || 'Kanchipuram Weavers',
          quoteAmount: parsedAction.amount || 20000,
          discountPercent: parsedAction.discountPercent || 5,
          upfrontAmount: upfrontVal,
        });

        const replyText =
          getLocalizedReply(parsedAction) ||
          `Recalculated with ₹${upfrontVal.toLocaleString('en-IN')} upfront. Cash remaining safe, deferred recorded.`;

        updateConversationHistory(prev => [
          ...prev,
          {
            id: `turn-${Date.now()}`,
            sender: 'vaak',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: parsedAction,
          },
        ]);

        setTimeout(() => {
          setShowVoiceModal(false);
          setActiveTab('twin');
        }, 1600);
        return;
      }

      // Case E: New Action requiring confirmation card
      if (parsedAction.requiresConfirmation && parsedAction.confirmationCard) {
        setPendingAction(parsedAction);
        setEditableAmount(parsedAction.amount || 15000);
      } else {
        // Direct financial query or navigation
        const replyText = getLocalizedReply(parsedAction) || 'Understood. Processing financial query.';

        updateConversationHistory(prev => [
          ...prev,
          {
            id: `turn-${Date.now()}`,
            sender: 'vaak',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: parsedAction,
          },
        ]);

        // If intent triggers Digital Twin
        if (parsedAction.intent === 'CREATE_SIMULATION') {
          setTwinInitialOffer({
            supplierName: parsedAction.counterparty || suppliers[0]?.name || 'Kanchipuram Weavers',
            quoteAmount: parsedAction.amount || 20000,
            discountPercent: parsedAction.discountPercent || 5,
            upfrontAmount: 10000,
          });
          setTimeout(() => {
            setShowVoiceModal(false);
            setActiveTab('twin');
          }, 1800);
        }

        // If intent triggers Supplier Negotiation
        if (parsedAction.intent === 'NEGOTIATE_SUPPLIER') {
          setNegotiationInitialData({
            supplierName: parsedAction.counterparty || suppliers[0]?.name || 'Kanchipuram Weavers',
            quoteAmount: parsedAction.amount || 20000,
            discountPercent: parsedAction.discountPercent || 5,
            proposedUpfront: 10000,
          });
          setTimeout(() => {
            setShowVoiceModal(false);
            setActiveTab('negotiation');
          }, 1800);
        }
      }
    } catch {
      setIsProcessing(false);
      updateConversationHistory(prev => [
        ...prev,
        {
          id: `turn-err-${Date.now()}`,
          sender: 'vaak',
          text: 'Unable to parse instruction. Please clarify the amount or party name.',
          timestamp: 'Just now',
        },
      ]);
    }
  };

  const executeConfirmedPosting = (actionToPost: ExtractedFinancialAction) => {
    if (isPosting) return;
    setIsPosting(true);

    try {
      const finalAmount = isEditingCard ? editableAmount : actionToPost.amount || 15000;
      const finalParty = actionToPost.counterparty || 'Kumar';

      if (actionToPost.intent === 'RECORD_CREDIT_SALE' || actionToPost.intent === 'CORRECT_PENDING_ACTION') {
        const result = recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'CREDIT_SALE',
          amount: finalAmount,
          counterparty: finalParty,
          description: `Wholesale credit sale to ${finalParty}`,
          category: actionToPost.category || 'Wholesale Textiles',
          paymentStatus: 'PENDING',
          dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
          idempotencyKey: actionToPost.idempotencyKey,
        });

        if (result.success) {
          setExecutionMessage(
            `Success: Credit sale of ${formatINR(finalAmount)} to ${finalParty} posted to ledger. Receivables updated.`
          );
          updateConversationHistory(prev => [
            ...prev,
            {
              id: `turn-exec-${Date.now()}`,
              sender: 'vaak',
              text: `Confirmed and posted to ledger. Customer ${finalParty} debited ${formatINR(
                finalAmount
              )}, Sales Revenue credited. Accounts Receivable increased.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setPendingAction(null);
          setIsEditingCard(false);
        } else {
          setExecutionMessage(result.error || 'Failed to record transaction');
        }
      } else if (actionToPost.intent === 'RECORD_CASH_SALE') {
        const result = recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'CASH_SALE',
          amount: finalAmount,
          counterparty: finalParty,
          description: 'Counter cash sale',
          category: 'Retail Textiles',
          paymentStatus: 'PAID',
          idempotencyKey: actionToPost.idempotencyKey,
        });

        if (result.success) {
          setExecutionMessage(`Success: Cash sale of ${formatINR(finalAmount)} posted. Cash increased.`);
          updateConversationHistory(prev => [
            ...prev,
            {
              id: `turn-exec-${Date.now()}`,
              sender: 'vaak',
              text: `Confirmed and posted to ledger. Cash increased by ${formatINR(finalAmount)}. Sales Revenue credited.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setPendingAction(null);
          setIsEditingCard(false);
        } else {
          setExecutionMessage(result.error || 'Failed to post cash sale');
        }
      } else if (
        actionToPost.intent === 'RECORD_COLLECTION' ||
        actionToPost.intent === 'CUSTOMER_COLLECTION'
      ) {
        const result = recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'CUSTOMER_COLLECTION',
          amount: finalAmount,
          counterparty: finalParty,
          description: `Customer collection received from ${finalParty}`,
          category: 'Trade Receivables',
          paymentStatus: 'PAID',
          idempotencyKey: actionToPost.idempotencyKey,
        });

        if (result.success) {
          setExecutionMessage(`Success: Collection of ${formatINR(finalAmount)} recorded from ${finalParty}. Receivables reduced.`);
          updateConversationHistory(prev => [
            ...prev,
            {
              id: `turn-exec-${Date.now()}`,
              sender: 'vaak',
              text: `Confirmed and posted. Received ${formatINR(finalAmount)} from ${finalParty}. Cash increased and customer balance reduced.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setPendingAction(null);
          setIsEditingCard(false);
        } else {
          setExecutionMessage(result.error || 'Failed to record customer collection');
        }
      } else if (
        actionToPost.intent === 'RECORD_SUPPLIER_PAYMENT' ||
        actionToPost.intent === 'SUPPLIER_PAYMENT'
      ) {
        const result = recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'SUPPLIER_PAYMENT',
          amount: finalAmount,
          counterparty: finalParty,
          description: `Supplier payment to ${finalParty}`,
          category: 'Accounts Payable',
          paymentStatus: 'PAID',
          idempotencyKey: actionToPost.idempotencyKey,
        });

        if (result.success) {
          setExecutionMessage(`Success: Payment of ${formatINR(finalAmount)} to ${finalParty} posted. Accounts Payable reduced.`);
          updateConversationHistory(prev => [
            ...prev,
            {
              id: `turn-exec-${Date.now()}`,
              sender: 'vaak',
              text: `Confirmed and posted. Paid ${formatINR(finalAmount)} to ${finalParty}. Cash reduced and trade payable settled.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setPendingAction(null);
          setIsEditingCard(false);
        } else {
          setExecutionMessage(result.error || 'Failed to record supplier payment');
        }
      } else if (actionToPost.intent === 'RECORD_EXPENSE') {
        const result = recordTransaction({
          date: new Date().toISOString().split('T')[0],
          type: 'EXPENSE',
          amount: finalAmount,
          counterparty: finalParty,
          description: `Operating expense for ${finalParty}`,
          category: 'Operating Expense',
          paymentStatus: 'PAID',
          idempotencyKey: actionToPost.idempotencyKey,
        });

        if (result.success) {
          setExecutionMessage(`Success: Operating expense of ${formatINR(finalAmount)} posted. Cash reduced.`);
          updateConversationHistory(prev => [
            ...prev,
            {
              id: `turn-exec-${Date.now()}`,
              sender: 'vaak',
              text: `Confirmed and posted. Expense of ${formatINR(finalAmount)} recorded. Operating Expense debited, Cash credited.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          setPendingAction(null);
          setIsEditingCard(false);
        } else {
          setExecutionMessage(result.error || 'Failed to record expense');
        }
      }
    } finally {
      setIsPosting(false);
    }
  };

  const handleManualCardSave = () => {
    if (pendingAction && editableAmount > 0) {
      const isCash = pendingAction.intent === 'RECORD_CASH_SALE';
      const summaryText = isCash
        ? `Record counter cash sale of ${formatINR(editableAmount)}`
        : `Record credit invoice of ${formatINR(editableAmount)} to ${pendingAction.counterparty}`;

      setPendingAction({
        ...pendingAction,
        amount: editableAmount,
        confirmationCard: pendingAction.confirmationCard
          ? {
              ...pendingAction.confirmationCard,
              amountFormatted: formatINR(editableAmount),
              summary: summaryText,
            }
          : undefined,
      });
      setIsEditingCard(false);
    }
  };

  const samplePrompts = [
    {
      label: 'Demo B: Credit Sale',
      text: 'Kumar-ku fifteen thousand credit sale panninen.',
    },
    {
      label: 'Demo B (Correction)',
      text: 'Not fifteen thousand, fifty thousand.',
    },
    {
      label: 'Demo G: Cash Availability',
      text: 'Next week suppliers-ku pay panna cash irukuma?',
    },
    {
      label: 'Demo I: Supplier Offer',
      text: 'Supplier twenty thousand stock-ku five percent discount kudukraru. Ippo pay pannalama?',
    },
    {
      label: 'Demo L: Dynamic Follow-up',
      text: 'What if I pay twelve thousand now?',
    },
    {
      label: 'Demo N: Tamil Counteroffer',
      text: 'Prepare a counteroffer in Tamil.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-indigo-deep/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-ivory-border w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Header with Wispr Flow branding */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-deep to-indigo-royal text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-lavender-soft/20 border border-lavender-soft/40 flex items-center justify-center">
              <Mic className="w-5 h-5 text-lavender-soft" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-base text-white">Wispr Flow Voice Companion</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-financial-gain/30 text-financial-gain font-semibold border border-financial-gain/40">
                  Exclusive STT Input
                </span>
              </div>
              <p className="text-xs text-lavender-soft/80">
                Dictate directly into the input in English, Tamil, or Tanglish
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowVoiceModal(false)}
            className="p-1.5 rounded-lg text-lavender-soft hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conversation transcript */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-ivory-warm">
          {displayMessages.map(turn => (
            <div
              key={turn.id}
              className={`flex ${turn.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-sm ${
                  turn.sender === 'user'
                    ? 'bg-indigo-deep text-white rounded-br-none'
                    : 'bg-white text-indigo-deep border border-ivory-border rounded-bl-none'
                }`}
              >
                <div className="flex items-center justify-between mb-1 space-x-2">
                  <span className="font-semibold text-[11px] opacity-75">
                    {turn.sender === 'user' ? 'You (Wispr Flow)' : 'VAAK Intelligence'}
                  </span>
                  <span className="text-[10px] opacity-60">{turn.timestamp}</span>
                </div>
                <p className="leading-relaxed whitespace-pre-wrap">{turn.text}</p>
              </div>
            </div>
          ))}

          {/* Pending Action Confirmation Card (Safety Barrier: Never silently guess or create) */}
          {pendingAction && pendingAction.confirmationCard && (
            <div className="bg-white rounded-2xl border-2 border-indigo-royal p-4 sm:p-5 shadow-lg animate-slideUp">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2 text-indigo-royal">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-bold text-sm sm:text-base text-indigo-deep">
                    {pendingAction.confirmationCard.title}
                  </h4>
                </div>
                <button
                  onClick={() => setIsEditingCard(!isEditingCard)}
                  className="flex items-center space-x-1 text-xs text-indigo-royal hover:underline font-semibold"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{isEditingCard ? 'Done' : 'Edit Amount'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-indigo-deep/80 mb-3">
                {pendingAction.confirmationCard.summary}
              </p>

              {/* Editable Amount Control */}
              {isEditingCard && (
                <div className="p-3 mb-3 rounded-xl bg-lavender-soft/30 border border-lavender-soft flex items-center space-x-2">
                  <label className="text-xs font-bold text-indigo-deep">Amount (₹):</label>
                  <input
                    type="number"
                    value={editableAmount}
                    onChange={e => setEditableAmount(Number(e.target.value))}
                    className="w-32 px-2 py-1 text-xs font-mono font-bold rounded-lg border border-indigo-royal bg-white"
                  />
                  <button
                    onClick={handleManualCardSave}
                    className="px-2.5 py-1 rounded-lg bg-indigo-royal text-white text-xs font-bold flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Apply</span>
                  </button>
                </div>
              )}

              {/* Double-entry details */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-ivory-muted border border-ivory-border mb-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-deep/60 block">Debit Account</span>
                  <span className="font-bold text-financial-gain">{pendingAction.confirmationCard.debitAccount}</span>
                  <span className="block font-semibold text-indigo-deep mt-0.5">
                    +{formatINR(isEditingCard ? editableAmount : pendingAction.amount || 15000)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-deep/60 block">Credit Account</span>
                  <span className="font-bold text-indigo-royal">{pendingAction.confirmationCard.creditAccount}</span>
                  <span className="block font-semibold text-indigo-deep mt-0.5">
                    +{formatINR(isEditingCard ? editableAmount : pendingAction.amount || 15000)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-indigo-deep/70 italic mb-4">
                {pendingAction.confirmationCard.impactExplanation}
              </p>

              {/* Explicit Confirmation / Cancellation Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-ivory-border">
                <span className="text-[11px] text-indigo-deep/50 italic">
                  Say "confirm" or "cancel"
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setPendingAction(null);
                      logAuditEvent({
                        action: 'ACTION_CANCELLED',
                        details: 'User cancelled transaction via button.',
                        status: 'CANCELLED',
                      });
                    }}
                    className="px-3 py-1.5 rounded-xl border border-ivory-border text-indigo-deep/70 hover:bg-ivory-muted text-xs font-medium"
                  >
                    Cancel / Discard
                  </button>
                  <button
                    onClick={() => executeConfirmedPosting(pendingAction)}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-financial-gain hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Post to Ledger</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {executionMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{executionMessage}</span>
            </div>
          )}

          {isProcessing && (
            <div className="flex items-center space-x-2 text-indigo-royal text-xs font-medium py-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Interpreting financial intent with Gemini & platform engine...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Demo Starters */}
        <div className="px-4 py-2.5 bg-lavender-soft/30 border-t border-ivory-border">
          <div className="text-[11px] font-semibold text-indigo-deep/70 mb-1.5 flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-royal" />
            <span>Click to test or dictate with Wispr Flow:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(p.text);
                  handleSubmit(p.text);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-lavender-soft hover:border-indigo-royal hover:bg-lavender-soft/40 text-indigo-deep text-left transition-all"
              >
                <span className="font-semibold text-indigo-royal">{p.label}: </span>
                <span className="italic">"{p.text}"</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dictation Input Area (Wispr Flow Exclusive STT) */}
        <div className="p-3 sm:p-4 bg-white border-t border-ivory-border">
          <div className="flex items-end space-x-2">
            <div className="relative flex-1">
              <textarea
                ref={inputRef}
                rows={2}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Dictate via Wispr Flow or type command (e.g. 'Kumar-ku 15000 credit sale panninen')..."
                className="w-full resize-none rounded-xl border border-ivory-border px-3.5 py-2.5 text-xs sm:text-sm text-indigo-deep placeholder:text-indigo-deep/40 focus:outline-none focus:ring-2 focus:ring-indigo-royal/40 pr-24 bg-ivory-warm/40"
              />
              <div
                className="absolute right-2.5 bottom-2.5 px-2 py-1 rounded-md bg-lavender-soft/60 text-indigo-royal text-[10px] font-bold flex items-center space-x-1 border border-indigo-royal/20 pointer-events-none"
                title="Wispr Flow active — dictation streams directly into this input"
              >
                <Mic className="w-3 h-3 text-indigo-royal" />
                <span>Wispr Flow</span>
              </div>
            </div>

            <button
              onClick={() => handleSubmit()}
              disabled={!inputText.trim() || isProcessing}
              className="h-11 px-4 rounded-xl bg-indigo-royal hover:bg-indigo-deep disabled:opacity-40 text-white font-medium text-xs flex items-center justify-center space-x-1.5 shadow-md transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Submit</span>
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-indigo-deep/50 mt-1.5 px-1">
            <span className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-emerald-700">Wispr Flow Dictation Ready (Tamil • Tanglish • English)</span>
            </span>
            <span>Press Enter to Submit • Shift+Enter for newline</span>
          </div>
        </div>

      </div>
    </div>
  );
};

// Helper hook to guarantee initial welcome message if history is empty
function useMemoMessages(history: ConversationTurn[]): ConversationTurn[] {
  if (history && history.length > 0) return history;
  return [
    {
      id: 'welcome',
      sender: 'vaak',
      text: 'Vanakkam! I am your VAAK financial intelligence companion. Dictate directly using Wispr Flow in Tamil, Tanglish, or English. Record sales, verify liquidity, simulate stock decisions, or negotiate terms.',
      timestamp: 'Just now',
    },
  ];
}
