import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  AssistantMessageCard,
  type ChatMessage,
} from '@/components/krishi-ai/AssistantMessageCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { VoiceMicButton } from '@/components/ui/VoiceMicButton';
import {
  generateDemoAssistantReply,
  SUGGESTED_QUESTIONS,
} from '@/data/krishiAiDemoData';
import {
  sendKrishiChat,
  type AIChatHistoryItem,
} from '@/services/aiService';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';

const SUGGESTED_QUESTIONS_HI = [
  'गेहूँ की पैदावार कैसे बढ़ाई जा सकती है?',
  'अगर फसल के पत्ते पीले पड़ रहे हों तो क्या करें?',
  'अगले मौसम के लिए खेत की तैयारी कैसे करें?',
  'सिंचाई में पानी की बचत कैसे करें?',
];

interface KrishiAiPageProps {
  onNavigate: (route: RouteId) => void;
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function KrishiAiPage({ onNavigate }: KrishiAiPageProps) {
  const { language, t } = useLanguage();
  const inputId = useId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isResponding, setIsResponding] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [providerError, setProviderError] = useState<{
    message: string;
    lastQuestion: string;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isResponding, providerError]);

  const buildHistory = (msgs: ChatMessage[]): AIChatHistoryItem[] => {
    return msgs.slice(-10).map((m) => ({
      role: m.sender === 'farmer' ? 'user' : 'assistant',
      content:
        m.sender === 'farmer'
          ? (m.text ?? '')
          : (m.reply?.directAnswer ?? ''),
    }));
  };

  const submitQuestion = async (rawText: string, appendFarmerMsg = true) => {
    if (isResponding) return;

    const trimmed = rawText.trim();
    if (trimmed.length < 2) {
      setInputError(t('aiChat.errMinChars'));
      return;
    }

    setInputError(null);
    setProviderError(null);
    if (appendFarmerMsg) setDraft('');

    const historySnapshot = buildHistory(messages);

    if (appendFarmerMsg) {
      const farmerMessage: ChatMessage = {
        id: `farmer-${Date.now()}`,
        sender: 'farmer',
        text: trimmed,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, farmerMessage]);
    }

    setIsResponding(true);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await sendKrishiChat(
        trimmed,
        historySnapshot,
        language,
        controller.signal
      );
      if (res.status === 'unavailable' || !res.direct_answer) {
        setProviderError({
          message: res.reason
            ? t(`ai.reason.${res.reason}`)
            : res.message || t('ai.reason.provider_error'),
          lastQuestion: trimmed,
        });
        return;
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        sourceKind: 'ai',
        reply: {
          topicLabel: res.topic_label || 'Agricultural Guidance',
          directAnswer: res.direct_answer,
          practicalSteps: res.practical_steps,
          precautions: res.precautions,
          followUpQuestion: res.follow_up_question,
          kvkReminder:
            res.kvk_reminder ||
            'Verify location-specific practices with your local Krishi Vigyan Kendra (KVK).',
        },
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setProviderError({
        message:
          err instanceof Error && language === 'en'
            ? err.message
            : t('ai.reason.network_error'),
        lastQuestion: trimmed,
      });
    } finally {
      setIsResponding(false);
    }
  };

  const handleUseDemoForLastQuestion = () => {
    if (!providerError) return;
    const demoReply = generateDemoAssistantReply(providerError.lastQuestion);
    const demoMessage: ChatMessage = {
      id: `demo-${Date.now()}`,
      sender: 'assistant',
      sourceKind: 'demo',
      reply: demoReply,
      timestamp: formatTime(),
    };
    setProviderError(null);
    setMessages((prev) => [...prev, demoMessage]);
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submitQuestion(draft, true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitQuestion(draft, true);
    }
  };

  const handleResetConversation = () => {
    abortRef.current?.abort();
    setMessages([]);
    setDraft('');
    setInputError(null);
    setProviderError(null);
    setIsResponding(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common.backToDashboard')}</span>
        </Button>

        <div className="flex items-center gap-2">
          <Badge tone="success">{t('aiChat.badge')}</Badge>
          {messages.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetConversation}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('aiChat.clearChat')}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
              {t('aiChat.title')}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {t('aiChat.intro')}
          </p>
        </div>
      </Card>

      {/* Conversational Workspace */}
      <Card className="p-0 overflow-hidden flex flex-col">
        <div
          role="log"
          aria-live="polite"
          aria-label={t('aiChat.title')}
          className="min-h-[340px] max-h-[520px] overflow-y-auto p-4 sm:p-6 space-y-5 bg-surface-muted/30"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-6 sm:py-10 space-y-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-agri-100 text-forest-800">
                <MessageSquarePlus className="h-6 w-6" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  {t('aiChat.emptyTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {t('aiChat.emptyDesc')}
                </p>
              </div>

              <div className="w-full max-w-2xl">
                <p className="text-xs font-medium text-ink-muted mb-2.5">
                  {t('aiChat.suggestedTitle')}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {(language === 'hi' ? SUGGESTED_QUESTIONS_HI : SUGGESTED_QUESTIONS).map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={isResponding}
                      onClick={() => void submitQuestion(question, true)}
                      className="rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-ink-primary hover:border-agri-500/60 hover:bg-agri-50 hover:text-forest-900 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <AssistantMessageCard key={msg.id} message={msg} />
              ))}

              {isResponding && (
                <div className="flex items-center gap-2.5 text-xs text-ink-secondary animate-fade-up">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest-800 text-white">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                  </div>
                  <div className="rounded-2xl border border-border-subtle bg-surface px-4 py-2.5">
                    {t('aiChat.generating')}
                  </div>
                </div>
              )}

              {providerError && !isResponding && (
                <div
                  role="alert"
                  className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-amber-950">
                        {t('aiChat.unavailable')}
                      </p>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        {providerError.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        void submitQuestion(providerError.lastQuestion, false)
                      }
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{t('common.retry')}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleUseDemoForLastQuestion}
                    >
                      <span>{t('aiChat.useDemoPreview')}</span>
                    </Button>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Quick Suggestions Strip */}
        {messages.length > 0 && (
          <div className="border-t border-border-subtle bg-surface px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-medium text-ink-muted shrink-0">
              {t('aiChat.tryNext')}
            </span>
            {(language === 'hi' ? SUGGESTED_QUESTIONS_HI : SUGGESTED_QUESTIONS).slice(0, 4).map((question) => (
              <button
                key={question}
                type="button"
                disabled={isResponding}
                onClick={() => void submitQuestion(question, true)}
                className="shrink-0 rounded-lg border border-border-subtle bg-surface-muted/70 px-2.5 py-1 text-[11px] text-ink-secondary hover:border-agri-500/50 hover:bg-agri-50 hover:text-forest-900 transition-colors cursor-pointer disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          className="border-t border-border-subtle bg-surface p-4 space-y-2.5"
        >
          {(isListening || interimText) && (
            <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 px-3 py-2 text-xs text-forest-900">
              <span className="font-semibold">{t('voice.listening')}</span>
              {interimText && <span className="ml-2 italic">{interimText}</span>}
            </div>
          )}

          {(inputError || micError) && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{inputError || micError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
            <div className="flex-1">
              <label htmlFor={inputId} className="sr-only">
                {t('aiChat.title')}
              </label>
              <textarea
                id={inputId}
                rows={2}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder={t('aiChat.inputPlaceholder')}
                maxLength={600}
                className="w-full resize-none rounded-xl border border-border-subtle bg-warm-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <VoiceMicButton
                disabled={isResponding}
                onTranscript={(recognized) => {
                  setDraft((prev) => {
                    const base = prev.trim();
                    return base ? `${base} ${recognized}` : recognized;
                  });
                  setInputError(null);
                }}
                onInterim={setInterimText}
                onErrorChange={setMicError}
                onListeningChange={setIsListening}
                className="h-11 w-11 sm:h-[62px] sm:w-[54px]"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isResponding}
                isLoading={isResponding}
                aria-label={t('aiChat.send')}
                className="flex-1 sm:flex-none sm:h-[62px] sm:px-5 shrink-0"
              >
                <Send className="h-4 w-4" />
                <span>{t('aiChat.send')}</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>
              {t('aiChat.footerNote')}
            </span>
            <span>{draft.length}/600</span>
          </div>
        </form>
      </Card>
    </div>
  );
}
