import React, { useId, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Sprout,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';

interface RegisterPageProps {
  onNavigate: (route: RouteId) => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const { register } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (fullName.trim().length < 2) {
      setError(t('auth.errNameMin'));
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError(t('auth.errEmail'));
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError(t('auth.errPasswordStrength'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.errPasswordMatch'));
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
        phone_number: phoneNumber.trim() || undefined,
        village: village.trim() || undefined,
        district: district.trim() || undefined,
        state: stateName.trim() || undefined,
      });
      onNavigate('dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to register account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5 py-4 animate-fade-up">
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
              {t('auth.registerHeading')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {t('auth.registerDesc')}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor={nameId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('auth.fullName')} <span className="text-red-600">*</span>
              </label>
              <input
                id={nameId}
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Ramesh Patel"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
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
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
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
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white pl-3 pr-9 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={confirmId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('auth.confirmPassword')} <span className="text-red-600">*</span>
              </label>
              <input
                id={confirmId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                {t('auth.phone')} <span className="text-ink-muted font-normal">{t('common.optional')}</span>
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98XXXXXX10"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                {t('auth.village')} <span className="text-ink-muted font-normal">{t('common.optional')}</span>
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                {t('auth.district')} <span className="text-ink-muted font-normal">{t('common.optional')}</span>
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                {t('auth.state')} <span className="text-ink-muted font-normal">{t('common.optional')}</span>
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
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
            <UserPlus className="h-4 w-4" />
            <span>{t('common.createAccount')}</span>
          </Button>
        </form>

        <p className="text-center text-xs text-ink-secondary border-t border-border-subtle pt-4">
          {t('auth.alreadyAccount')}{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-forest-800 hover:underline cursor-pointer"
          >
            {t('auth.signInHere')}
          </button>
        </p>
      </Card>
    </div>
  );
}
