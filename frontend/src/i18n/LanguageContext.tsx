import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { en, type TranslationKey } from '@/i18n/en';
import { hi } from '@/i18n/hi';
import { updateMyProfile } from '@/services/authService';
import type { SupportedLanguage } from '@/types/auth';

const STORAGE_KEY = 'krishi_kishan_lang';
const DICTIONARIES: Record<SupportedLanguage, Record<TranslationKey, string>> = {
  en,
  hi,
};

function normalizeLanguage(value: unknown): SupportedLanguage {
  return value === 'hi' ? 'hi' : 'en';
}

interface LanguageContextValue {
  language: SupportedLanguage;
  isSyncingLanguage: boolean;
  languageSyncError: string | null;
  setLanguage: (lang: SupportedLanguage) => Promise<boolean>;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { farmer, setFarmerProfile } = useAuth();
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      return normalizeLanguage(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return 'en';
    }
  });
  const [isSyncingLanguage, setIsSyncingLanguage] = useState(false);
  const [languageSyncError, setLanguageSyncError] = useState<string | null>(
    null
  );

  // Sync from authenticated farmer profile on login/load
  useEffect(() => {
    if (farmer?.preferred_language) {
      const normalized = normalizeLanguage(farmer.preferred_language);
      setLanguageState(normalized);
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
  }, [farmer?.id, farmer?.preferred_language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    async (nextRaw: SupportedLanguage): Promise<boolean> => {
      const next = normalizeLanguage(nextRaw);
      const previous = language;
      setLanguageSyncError(null);
      setLanguageState(next);

      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }

      if (!farmer) {
        return true;
      }

      setIsSyncingLanguage(true);
      try {
        const updated = await updateMyProfile({ preferred_language: next });
        setFarmerProfile(updated);
        return true;
      } catch (err) {
        // Revert if profile update failed so we never falsely indicate saved
        setLanguageState(previous);
        try {
          window.localStorage.setItem(STORAGE_KEY, previous);
        } catch {
          // Ignore storage errors
        }
        setLanguageSyncError(
          err instanceof Error
            ? err.message
            : DICTIONARIES[previous]['common.languageSaveFailed']
        );
        return false;
      } finally {
        setIsSyncingLanguage(false);
      }
    },
    [farmer, language, setFarmerProfile]
  );

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      let text = DICTIONARIES[language][key] ?? DICTIONARIES.en[key] ?? key;
      if (vars) {
        for (const [varKey, varVal] of Object.entries(vars)) {
          text = text.replace(`{${varKey}}`, String(varVal));
        }
      }
      return text;
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isSyncingLanguage,
        languageSyncError,
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
