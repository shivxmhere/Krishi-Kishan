import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/utils/cn';
import {
  isSpeechRecognitionSupported,
  startSpeechRecognitionSession,
  type MicErrorCode,
  type MicStatus,
  type SpeechRecognitionController,
} from '@/utils/voiceService';

interface VoiceMicButtonProps {
  disabled?: boolean;
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
  onErrorChange?: (errorMsg: string | null) => void;
  onListeningChange?: (isListening: boolean) => void;
  className?: string;
}

export function VoiceMicButton({
  disabled = false,
  onTranscript,
  onInterim,
  onErrorChange,
  onListeningChange,
  className,
}: VoiceMicButtonProps) {
  const { language, t } = useLanguage();
  const [status, setStatus] = useState<MicStatus>('idle');
  const controllerRef = useRef<SpeechRecognitionController | null>(null);
  const supported = isSpeechRecognitionSupported();

  const isListening = status === 'listening' || status === 'requesting';

  useEffect(() => {
    onListeningChange?.(isListening);
  }, [isListening, onListeningChange]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, []);

  const mapErrorMessage = (code: MicErrorCode): string => {
    switch (code) {
      case 'unsupported':
        return t('voice.unsupportedMic');
      case 'permission_denied':
        return t('voice.permissionDenied');
      case 'no_speech':
        return t('voice.noSpeech');
      default:
        return t('voice.recognitionError');
    }
  };

  const handleToggle = () => {
    if (disabled) return;

    if (!supported) {
      setStatus('unsupported');
      onErrorChange?.(t('voice.unsupportedMic'));
      return;
    }

    if (isListening) {
      controllerRef.current?.stop();
      return;
    }

    onErrorChange?.(null);
    controllerRef.current?.abort();
    controllerRef.current = startSpeechRecognitionSession({
      language,
      onStatusChange: setStatus,
      onInterimTranscript: (interim) => {
        onInterim?.(interim);
      },
      onFinalTranscript: (finalText) => {
        onTranscript(finalText);
        onInterim?.('');
      },
      onError: (code) => {
        onInterim?.('');
        onErrorChange?.(mapErrorMessage(code));
      },
    });
  };

  const handleCancel = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    onInterim?.('');
    setStatus('idle');
  };

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-label={isListening ? t('voice.stopListening') : t('voice.startListening')}
        aria-pressed={isListening}
        title={isListening ? t('voice.stopListening') : t('voice.startListening')}
        className={cn(
          'inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
          isListening
            ? 'border-red-300 bg-red-50 text-red-700 animate-pulse'
            : !supported
              ? 'border-border-subtle bg-surface-muted text-ink-muted hover:bg-surface-muted/80'
              : 'border-border-subtle bg-surface text-forest-800 hover:border-agri-500/60 hover:bg-agri-50',
          className
        )}
      >
        {isListening ? (
          <MicOff className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </button>

      {isListening && (
        <button
          type="button"
          onClick={handleCancel}
          aria-label={t('voice.cancelListening')}
          title={t('voice.cancelListening')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink-primary cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
