import React, { useId, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, LogIn, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';

interface LoginPageProps {
  onNavigate: (route: RouteId) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const emailId = useId();
  const passwordId = useId();
  const { login } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email.trim() || !email.includes('@')) {
      setError(t('auth.errEmail'));
      return;
    }
    if (!password) {
      setError(t('auth.errPasswordRequired'));
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      onNavigate('dashboard');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 py-4 animate-fade-up">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onNavigate('dashboard')}
        className="-ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t('common.back')}</span>
      </Button>

      <Card className="p-6 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Sprout className="h-4 w-4" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink-primary">
              {t('auth.loginHeading')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {t('auth.loginDesc')}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={emailId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('auth.email')} <span className="text-red-600">*</span>
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={passwordId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('auth.password')} <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-subtle bg-warm-white pl-3.5 pr-10 py-2.5 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full"
          >
            <LogIn className="h-4 w-4" />
            <span>{t('common.signIn')}</span>
          </Button>
        </form>

        <p className="text-center text-xs text-ink-secondary border-t border-border-subtle pt-4">
          {t('auth.newUser')}{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-semibold text-forest-800 hover:underline cursor-pointer"
          >
            {t('auth.createAccountLink')}
          </button>
        </p>
      </Card>
    </div>
  );
}
