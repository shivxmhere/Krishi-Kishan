import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  MessageSquarePlus,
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
import {
  generateDemoAssistantReply,
  SUGGESTED_QUESTIONS,
} from '@/data/krishiAiDemoData';
import type { RouteId } from '@/types/navigation';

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
  const inputId = useId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isResponding]);

  const submitQuestion = (rawText: string) => {
    if (isResponding) return;

    const trimmed = rawText.trim();
    if (!trimmed) {
      setInputError('Please type a farming question before sending.');
      return;
    }

    setInputError(null);
    setDraft('');

    const farmerMessage: ChatMessage = {
      id: `farmer-${Date.now()}`,
      sender: 'farmer',
      text: trimmed,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, farmerMessage]);
    setIsResponding(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      const reply = generateDemoAssistantReply(trimmed);
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        reply,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsResponding(false);
      timerRef.current = null;
    }, 450);
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    submitQuestion(draft);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitQuestion(draft);
    }
  };

  const handleResetConversation = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setMessages([]);
    setDraft('');
    setInputError(null);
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
          <span>Back to Farmer Dashboard</span>
        </Button>

        <div className="flex items-center gap-2">
          <Badge tone="warning">DEMO MODE</Badge>
          {messages.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetConversation}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Chat</span>
            </Button>
          )}
        </div>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
                Krishi AI Assistant
              </h2>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Ask practical questions about crop care, soil preparation, irrigation,
              disease precautions, and post-harvest storage. Responses in this step are
              locally generated demonstration guides.
            </p>
          </div>
        </div>
      </Card>

      {/* Conversational Workspace */}
      <Card className="p-0 overflow-hidden flex flex-col">
        {/* Conversation Area */}
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation history"
          className="min-h-[340px] max-h-[520px] overflow-y-auto p-4 sm:p-6 space-y-5 bg-surface-muted/30"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-6 sm:py-10 space-y-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-agri-100 text-forest-800">
                <MessageSquarePlus className="h-6 w-6" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  Start a Farming Conversation
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Tap any suggested question below or type your own question in the
                  message box.
                </p>
              </div>

              <div className="w-full max-w-2xl">
                <p className="text-xs font-medium text-ink-muted mb-2.5">
                  Suggested Questions
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={isResponding}
                      onClick={() => submitQuestion(question)}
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
                    Preparing local demonstration response...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Quick Suggestions Strip when chat is active */}
        {messages.length > 0 && (
          <div className="border-t border-border-subtle bg-surface px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-medium text-ink-muted shrink-0">
              Try next:
            </span>
            {SUGGESTED_QUESTIONS.slice(0, 4).map((question) => (
              <button
                key={question}
                type="button"
                disabled={isResponding}
                onClick={() => submitQuestion(question)}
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
          {inputError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{inputError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
            <div className="flex-1">
              <label htmlFor={inputId} className="sr-only">
                Ask a farming question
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
                placeholder="Ask a farming question (Enter to send, Shift+Enter for new line)..."
                maxLength={600}
                className="w-full resize-none rounded-xl border border-border-subtle bg-warm-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isResponding}
              isLoading={isResponding}
              aria-label="Send question"
              className="sm:h-[62px] sm:px-5 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </Button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>Local demonstration responses — not a live LLM.</span>
            <span>{draft.length}/600</span>
          </div>
        </form>
      </Card>
    </div>
  );
}
