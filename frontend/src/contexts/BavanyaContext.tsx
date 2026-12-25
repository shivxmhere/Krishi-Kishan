import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react';
import type { ChatMessage } from '@/components/krishi-ai/AssistantMessageCard';

const ENABLED_STORAGE_KEY = 'krishi_kishan_bavanya_enabled';
const GREETING_DISMISSED_KEY = 'krishi_kishan_bavanya_greet_dismissed';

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
