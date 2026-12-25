import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react';
import type { ChatMessage } from '@/components/krishi-ai/AssistantMessageCard';

const ENABLED_STORAGE_KEY = 'krishi_kishan_bavanya_enabled';
const GREETING_DISMISSED_KEY = 'krishi_kishan_bavanya_greet_dismissed';
const VOICE_OUTPUT_KEY = 'krishi_kishan_bavanya_voice';
const MIC_ENABLED_KEY = 'krishi_kishan_bavanya_mic';
const MUTED_KEY = 'krishi_kishan_bavanya_muted';

function readBooleanPreference(key: string, defaultValue: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

function readSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

interface BavanyaContextValue {
  bavanyaEnabled: boolean;
  setBavanyaEnabled: (enabled: boolean) => void;
  voiceOutputEnabled: boolean;
  setVoiceOutputEnabled: (enabled: boolean) => void;
  micEnabled: boolean;
  setMicEnabled: (enabled: boolean) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  greetingDismissed: boolean;
  dismissGreeting: () => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearMessages: () => void;
}

const BavanyaContext = createContext<BavanyaContextValue | null>(null);

export function BavanyaProvider({ children }: { children: React.ReactNode }) {
  const [bavanyaEnabled, setBavanyaEnabledState] = useState<boolean>(() =>
    readBooleanPreference(ENABLED_STORAGE_KEY, true)
  );
  const [voiceOutputEnabled, setVoiceOutputEnabledState] = useState<boolean>(() =>
    readBooleanPreference(VOICE_OUTPUT_KEY, true)
  );
  const [micEnabled, setMicEnabledState] = useState<boolean>(() =>
    readBooleanPreference(MIC_ENABLED_KEY, true)
  );
  const [isMuted, setIsMutedState] = useState<boolean>(() =>
    readBooleanPreference(MUTED_KEY, false)
  );
  const [isOpen, setIsOpenState] = useState(false);
  const [greetingDismissed, setGreetingDismissed] = useState<boolean>(() =>
    readSessionFlag(GREETING_DISMISSED_KEY)
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const setBavanyaEnabled = useCallback((enabled: boolean) => {
    setBavanyaEnabledState(enabled);
    if (!enabled) {
      setIsOpenState(false);
    }
    try {
      window.localStorage.setItem(ENABLED_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setVoiceOutputEnabled = useCallback((enabled: boolean) => {
    setVoiceOutputEnabledState(enabled);
    try {
      window.localStorage.setItem(VOICE_OUTPUT_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setMicEnabled = useCallback((enabled: boolean) => {
    setMicEnabledState(enabled);
    try {
      window.localStorage.setItem(MIC_ENABLED_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setIsMuted = useCallback((muted: boolean) => {
    setIsMutedState(muted);
    try {
      window.localStorage.setItem(MUTED_KEY, String(muted));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setIsOpen = useCallback(
    (open: boolean) => {
      if (!bavanyaEnabled && open) return;
      setIsOpenState(open);
    },
    [bavanyaEnabled]
  );

  const dismissGreeting = useCallback(() => {
    setGreetingDismissed(true);
    try {
      window.sessionStorage.setItem(GREETING_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <BavanyaContext.Provider
      value={{
        bavanyaEnabled,
        setBavanyaEnabled,
        voiceOutputEnabled,
        setVoiceOutputEnabled,
        micEnabled,
        setMicEnabled,
        isMuted,
        setIsMuted,
        isOpen,
        setIsOpen,
        greetingDismissed,
        dismissGreeting,
        messages,
        setMessages,
        clearMessages,
      }}
    >
      {children}
    </BavanyaContext.Provider>
  );
}

export function useBavanya(): BavanyaContextValue {
  const ctx = useContext(BavanyaContext);
  if (!ctx) {
    throw new Error('useBavanya must be used within BavanyaProvider');
  }
  return ctx;
}
