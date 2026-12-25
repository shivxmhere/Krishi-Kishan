import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { BavanyaAvatar } from '@/components/bavanya/BavanyaAvatar';
import {
  AssistantMessageCard,
  type ChatMessage,
} from '@/components/krishi-ai/AssistantMessageCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useBavanya } from '@/contexts/BavanyaContext';
import type { TranslationKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  sendKrishiChat,
  type AIChatContext,
  type AIChatHistoryItem,
} from '@/services/aiService';
import { fetchMyFarms } from '@/services/authService';
import type { RouteId } from '@/types/navigation';
import { formatFarmerLocation } from '@/utils/farmerLocation';

interface BavanyaWidgetProps {
  activeRoute: RouteId;
}

const SUGGESTED_PROMPT_KEYS: TranslationKey[] = [
  'bavanya.prompt.yellowLeaves',
  'bavanya.prompt.fertilizer',
  'bavanya.prompt.wheatPrep',
  'bavanya.prompt.mandi',
  'bavanya.prompt.profit',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function BavanyaWidget({ activeRoute }: BavanyaWidgetProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const {
    bavanyaEnabled,
    isOpen,
    setIsOpen,
    greetingDismissed,
    dismissGreeting,
    messages,
    setMessages,
    clearMessages,
  } = useBavanya();

  const inputId = useId();
  const [showGreetingBubble, setShowGreetingBubble] = useState(false);
  const [draft, setDraft] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [providerError, setProviderError] = useState<{
    message: string;
    lastQuestion: string;
  } | null>(null);
  const [farmerCrops, setFarmerCrops] = useState<string[]>([]);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Show welcome bubble gently once per session when enabled and not dismissed
  useEffect(() => {
    if (!bavanyaEnabled || isOpen || greetingDismissed) {
      setShowGreetingBubble(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowGreetingBubble(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [bavanyaEnabled, isOpen, greetingDismissed]);

  // Load saved crop names lazily only when Bavanya panel opens for an authenticated farmer
  useEffect(() => {
    if (!bavanyaEnabled || !isOpen || !farmer) {
      return;
    }
    let cancelled = false;
    fetchMyFarms()
      .then((farms) => {
        if (cancelled) return;
        const names = Array.from(
          new Set(
            farms.flatMap((farm) =>
              farm.crops.map((crop) => crop.crop_name.trim()).filter(Boolean)
            )
          )
        );
        setFarmerCrops(names.slice(0, 10));
      })
      .catch(() => {
        if (!cancelled) setFarmerCrops([]);
      });
    return () => {
      cancelled = true;
    };
  }, [bavanyaEnabled, isOpen, farmer]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isResponding, providerError]);

  if (!bavanyaEnabled) {
    return null;
  }

  const trimmedName = farmer?.full_name?.trim() ?? '';
  const greetingText = trimmedName
    ? t('bavanya.greetingNamed', { name: trimmedName })
    : t('bavanya.greetingGeneric');

  const buildContext = (): AIChatContext | undefined => {
    const loc = formatFarmerLocation(farmer);
    const ctx: AIChatContext = {
      active_page: activeRoute,
    };
    if (trimmedName) ctx.farmer_name = trimmedName;
    if (loc) ctx.location = loc;
    if (farmerCrops.length > 0) ctx.crops = farmerCrops;
    return ctx;
  };

  const buildHistory = (msgs: ChatMessage[]): AIChatHistoryItem[] => {
    return msgs.slice(-8).map((m) => ({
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
        id: `bavanya-farmer-${Date.now()}`,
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
        controller.signal,
        {
          persona: 'bavanya',
          context: buildContext(),
        }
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
        id: `bavanya-reply-${Date.now()}`,
        sender: 'assistant',
        sourceKind: 'ai',
        reply: {
          topicLabel: res.topic_label || t('bavanya.name'),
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

  const handleOpenPanel = () => {
    setShowGreetingBubble(false);
    dismissGreeting();
    setIsOpen(true);
  };

  const handleClosePanel = () => {
    setIsOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(draft, true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(draft, true);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-3">
      {/* Conversational Assistant Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label={t('bavanya.name')}
          className="w-[calc(100vw-2rem)] sm:w-[400px] max-h-[75vh] flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl animate-fade-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-gradient-to-r from-forest-950 to-forest-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <BavanyaAvatar size={38} showAvailabilityDot />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm font-bold truncate">
                    {t('bavanya.name')}
                  </p>
                  <Badge tone="success" className="bg-emerald-500/20 text-emerald-100 border-emerald-400/30 text-[10px] px-1.5 py-0">
                    {t('bavanya.statusAvailable')}
                  </Badge>
                </div>
                <p className="text-[11px] text-agri-100/90 truncate">
                  {t('bavanya.role')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    clearMessages();
                    setProviderError(null);
                    setInputError(null);
                  }}
                  aria-label={t('bavanya.clearChat')}
                  title={t('bavanya.clearChat')}
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-agri-100 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('bavanya.clearChat')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleClosePanel}
                aria-label={t('bavanya.closeLabel')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-agri-100 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div
            role="log"
            aria-live="polite"
            className="flex-1 min-h-[260px] max-h-[420px] overflow-y-auto p-3.5 space-y-4 bg-surface-muted/30"
          >
            {messages.length === 0 ? (
              <div className="space-y-4 py-1">
                <div className="rounded-2xl rounded-tl-sm border border-border-subtle bg-surface p-3.5 text-xs sm:text-sm text-ink-primary leading-relaxed shadow-xs">
                  <p className="font-medium">{greetingText}</p>
                  <p className="mt-1.5 text-xs text-ink-secondary">
                    {t('bavanya.panelIntro')}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-ink-muted px-0.5">
                    {t('bavanya.suggestedLabel')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_PROMPT_KEYS.map((key) => {
                      const promptText = t(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={isResponding}
                          onClick={() => void submitQuestion(promptText, true)}
                          className="rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-left text-xs text-ink-primary hover:border-agri-500/60 hover:bg-agri-50 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {promptText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <AssistantMessageCard key={msg.id} message={msg} />
                ))}

                {isResponding && (
                  <div className="flex items-center gap-2 text-xs text-ink-secondary">
                    <Sparkles className="h-4 w-4 text-agri-600 animate-pulse" />
                    <span>{t('bavanya.thinking')}</span>
                  </div>
                )}

                {providerError && !isResponding && (
                  <div
                    role="alert"
                    className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-amber-950">
                          {t('bavanya.unavailableTitle')}
                        </p>
                        <p className="text-xs text-amber-900">
                          {providerError.message}
                        </p>
                      </div>
                    </div>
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
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-border-subtle bg-surface p-3 space-y-2"
          >
            {inputError && (
              <p role="alert" className="text-[11px] text-red-700 px-1">
                {inputError}
              </p>
            )}
            <div className="flex items-end gap-2">
              <label htmlFor={inputId} className="sr-only">
                {t('bavanya.inputPlaceholder')}
              </label>
              <textarea
                id={inputId}
                rows={1}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder={t('bavanya.inputPlaceholder')}
                maxLength={600}
                className="flex-1 resize-none rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isResponding}
                isLoading={isResponding}
                aria-label={t('bavanya.send')}
                className="h-9 px-3 shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Personalized Welcome Bubble (when closed & not dismissed) */}
      {!isOpen && showGreetingBubble && (
        <div
          role="status"
          className="relative max-w-[290px] sm:max-w-[320px] rounded-2xl rounded-br-sm border border-agri-500/30 bg-surface p-3.5 pr-8 shadow-lg animate-fade-up"
        >
          <button
            type="button"
            onClick={() => {
              setShowGreetingBubble(false);
              dismissGreeting();
            }}
            aria-label={t('bavanya.dismissGreeting')}
            className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink-primary cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleOpenPanel}
            className="text-left text-xs text-ink-primary leading-relaxed hover:text-forest-900 cursor-pointer"
          >
            <span className="font-semibold text-forest-900 block mb-0.5">
              {t('bavanya.name')}
            </span>
            {greetingText}
          </button>
        </div>
      )}

      {/* Floating Avatar Launcher Button */}
      <button
        type="button"
        onClick={() => (isOpen ? handleClosePanel() : handleOpenPanel())}
        aria-label={isOpen ? t('bavanya.closeLabel') : t('bavanya.openLabel')}
        aria-expanded={isOpen}
        className="group relative rounded-full transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500 focus-visible:ring-offset-2 cursor-pointer"
      >
        <BavanyaAvatar
          size={58}
          welcoming={!isOpen && showGreetingBubble}
          showAvailabilityDot
        />
      </button>
    </div>
  );
}
