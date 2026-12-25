import { Bot, CheckCircle2, ShieldAlert, User, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useLanguage } from '@/i18n/LanguageContext';
import type { AssistantReply } from '@/data/krishiAiDemoData';

export interface ChatMessage {
  id: string;
  sender: 'farmer' | 'assistant';
  sourceKind?: 'ai' | 'demo';
  text?: string;
  reply?: AssistantReply & { followUpQuestion?: string | null };
  timestamp: string;
}

interface AssistantMessageCardProps {
  message: ChatMessage;
  onSpeak?: (text: string) => void;
}

export function AssistantMessageCard({
  message,
  onSpeak,
}: AssistantMessageCardProps) {
  const { language, t } = useLanguage();
  if (message.sender === 'farmer') {
    return (
      <div className="flex justify-end gap-2.5 animate-fade-up">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-forest-800 px-4 py-3 text-white shadow-sm">
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.text}
          </p>
          <p className="mt-1.5 text-[10px] text-agri-100/80 text-right">
            {language === 'hi' ? 'आप' : 'You'} · {message.timestamp}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-agri-100 text-forest-900 border border-agri-500/30"
        >
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  const reply = message.reply;
  if (!reply) return null;

  const isDemo = message.sourceKind === 'demo';

  return (
    <div className="flex justify-start gap-2.5 animate-fade-up">
      <div
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white"
      >
        <Bot className="h-4 w-4" />
      </div>

      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl rounded-tl-sm border border-border-subtle bg-surface p-4 shadow-[0_1px_3px_rgba(20,83,45,0.05)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {isDemo ? (
              <Badge tone="warning">{t('aiChat.demoBadge')}</Badge>
            ) : (
              <Badge tone="success">{t('aiChat.aiBadge')}</Badge>
            )}
            <Badge tone="neutral">{reply.topicLabel}</Badge>
          </div>
          <div className="flex items-center gap-2">
            {onSpeak && (
              <button
                type="button"
                onClick={() => {
                  const parts = [
                    reply.directAnswer,
                    ...reply.practicalSteps,
                    reply.followUpQuestion ?? '',
                  ].filter(Boolean);
                  onSpeak(parts.join(' '));
                }}
                aria-label={t('voice.speakResponse')}
                title={t('voice.speakResponse')}
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-forest-800 hover:bg-agri-50 transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            )}
            <span className="text-[11px] text-ink-muted">{message.timestamp}</span>
          </div>
        </div>

        <p className="text-sm font-medium text-ink-primary leading-relaxed break-words">
          {reply.directAnswer}
        </p>

        {reply.practicalSteps.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-900">
              {t('aiChat.practicalSteps')}
            </p>
            <ul className="space-y-1.5">
              {reply.practicalSteps.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2 text-xs sm:text-sm text-ink-secondary leading-relaxed"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mt-1 shrink-0 text-agri-600" />
                  <span className="break-words">{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {reply.precautions.length > 0 && (
          <div className="rounded-xl bg-surface-muted/70 border border-border-subtle/80 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>{t('aiChat.precautions')}</span>
            </div>
            <ul className="space-y-1">
              {reply.precautions.map((item) => (
                <li
                  key={item}
                  className="text-xs text-ink-secondary leading-relaxed break-words"
                >
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {reply.followUpQuestion && (
          <p className="text-xs font-medium text-forest-900 bg-agri-50/70 rounded-xl px-3 py-2 border border-agri-500/20">
            {t('aiChat.followUp')} {reply.followUpQuestion}
          </p>
        )}

        <p className="text-[11px] text-ink-muted leading-relaxed border-t border-border-subtle pt-2">
          {reply.kvkReminder}
        </p>
      </div>
    </div>
  );
}
