import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Bot,
  Calculator,
  CheckCheck,
  CloudSun,
  Compass,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Stethoscope,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { BavanyaWidget } from '@/components/bavanya/BavanyaWidget';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { FarmerAvatar } from '@/components/ui/FarmerAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useBavanya } from '@/contexts/BavanyaContext';
import {
  INITIAL_DEMO_NOTIFICATIONS,
  type NotificationDemoItem,
} from '@/data/dashboardDemoData';
import type { TranslationKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';
import { cn } from '@/utils/cn';

interface AppShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: RouteId;
  labelKey: TranslationKey;
  shortLabelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', labelKey: 'nav.dashboard', shortLabelKey: 'nav.dashboardShort', icon: Compass },
  { id: 'crop-doctor', labelKey: 'nav.cropDoctor', shortLabelKey: 'nav.cropDoctorShort', icon: Stethoscope },
  { id: 'krishi-ai', labelKey: 'nav.krishiAi', shortLabelKey: 'nav.krishiAiShort', icon: Bot },
  { id: 'weather', labelKey: 'nav.weather', shortLabelKey: 'nav.weatherShort', icon: CloudSun },
  { id: 'market', labelKey: 'nav.market', shortLabelKey: 'nav.marketShort', icon: TrendingUp },
  { id: 'crop-calculator', labelKey: 'nav.cropCalculator', shortLabelKey: 'nav.cropCalculatorShort', icon: Calculator },
  { id: 'farmer-connect', labelKey: 'nav.farmerConnect', shortLabelKey: 'nav.farmerConnectShort', icon: Users },
];

const MOBILE_BOTTOM_NAV: NavItem[] = PRIMARY_NAV.slice(0, 5);

const ROUTE_HEADER_KEYS: Record<
  RouteId,
  { titleKey: TranslationKey; subtitleKey: TranslationKey }
> = {
  dashboard: { titleKey: 'route.dashboard.title', subtitleKey: 'route.dashboard.subtitle' },
  'crop-doctor': { titleKey: 'route.cropDoctor.title', subtitleKey: 'route.cropDoctor.subtitle' },
  'krishi-ai': { titleKey: 'route.krishiAi.title', subtitleKey: 'route.krishiAi.subtitle' },
  weather: { titleKey: 'route.weather.title', subtitleKey: 'route.weather.subtitle' },
  market: { titleKey: 'route.market.title', subtitleKey: 'route.market.subtitle' },
  'crop-calculator': { titleKey: 'route.cropCalculator.title', subtitleKey: 'route.cropCalculator.subtitle' },
  'farmer-connect': { titleKey: 'route.farmerConnect.title', subtitleKey: 'route.farmerConnect.subtitle' },
  profile: { titleKey: 'route.profile.title', subtitleKey: 'route.profile.subtitle' },
  login: { titleKey: 'route.login.title', subtitleKey: 'route.login.subtitle' },
  register: { titleKey: 'route.register.title', subtitleKey: 'route.register.subtitle' },
  architecture: { titleKey: 'route.architecture.title', subtitleKey: 'route.architecture.subtitle' },
};

export function AppShell({ activeRoute, onNavigate, children }: AppShellProps) {
  const { farmer, logout } = useAuth();
  const { bavanyaEnabled, setBavanyaEnabled } = useBavanya();
  const { language, setLanguage, isSyncingLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntroFlight, setShowIntroFlight] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationDemoItem[]>(
    INITIAL_DEMO_NOTIFICATIONS
  );

  const headerActionsRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const headerKeys = ROUTE_HEADER_KEYS[activeRoute];

  const farmerLocation = farmer
    ? [farmer.village, farmer.district, farmer.state, farmer.country]
        .filter(Boolean)
        .join(', ') || farmer.email
    : '';

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        headerActionsRef.current &&
        !headerActionsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!showIntroFlight) return;
    const timer = window.setTimeout(() => {
      setShowIntroFlight(false);
    }, 3450);
    return () => window.clearTimeout(timer);
  }, [showIntroFlight]);

  const handleSelectRoute = (route: RouteId) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
    await logout();
    onNavigate('login');
  };

  return (
    <div className="min-h-screen bg-warm-white text-ink-primary flex flex-col lg:flex-row">
      {showIntroFlight && (
        <div aria-hidden="true" className="krishi-intro-flight">
          <BrandLogo size={92} variant="birdOnly" flying />
        </div>
      )}

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t('common.skipToContent')}
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border-subtle bg-surface z-30">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border-subtle">
          <BrandLogo
            size={56}
            variant={showIntroFlight ? 'pinOnly' : 'full'}
          />
          <div>
            <p className="font-display text-base font-bold text-forest-950 leading-tight">
              {t('app.name')}
            </p>
            <p className="text-xs text-ink-muted">{t('app.tagline')}</p>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {t('nav.sectionWorkspace')}
          </p>
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectRoute(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
                  active
                    ? 'bg-agri-50 text-forest-900 border border-agri-500/30 shadow-[0_1px_2px_rgba(20,83,45,0.06)]'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    active ? 'text-agri-600' : 'text-ink-muted'
                  )}
                />
                <span className="truncate">{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-border-subtle space-y-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={bavanyaEnabled}
            onClick={() => setBavanyaEnabled(!bavanyaEnabled)}
            className="w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
          >
            <span className="truncate text-left">{t('bavanya.toggleLabel')}</span>
            <span
              className={cn(
                'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                bavanyaEnabled
                  ? 'bg-forest-800 text-white'
                  : 'bg-stone-200 text-ink-secondary'
              )}
            >
              {bavanyaEnabled ? t('bavanya.on') : t('bavanya.off')}
            </span>
          </button>

          {farmer && (
            <button
              type="button"
              onClick={() => handleSelectRoute('profile')}
              aria-current={activeRoute === 'profile' ? 'page' : undefined}
              className={cn(
                'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
                activeRoute === 'profile'
                  ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                  : 'text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
              )}
            >
              <User
                className={cn(
                  'h-4 w-4 shrink-0',
                  activeRoute === 'profile' ? 'text-agri-600' : 'text-ink-muted'
                )}
              />
              <span>{t('nav.profileFarms')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSelectRoute('architecture')}
            aria-current={activeRoute === 'architecture' ? 'page' : undefined}
            className={cn(
              'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
              activeRoute === 'architecture'
                ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                : 'text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
            )}
          >
            <Activity
              className={cn(
                'h-4 w-4 shrink-0',
                activeRoute === 'architecture' ? 'text-agri-600' : 'text-ink-muted'
              )}
            />
            <span>{t('nav.systemStatus')}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-68 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-primary hover:bg-surface-muted cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-bold text-ink-primary truncate">
                  {t(headerKeys.titleKey)}
                </h1>
                <p className="hidden sm:block text-xs text-ink-muted truncate">
                  {t(headerKeys.subtitleKey)}
                </p>
              </div>
            </div>

            {/* Language Switcher, Notification & Farmer Profile */}
            <div ref={headerActionsRef} className="relative flex items-center gap-2 sm:gap-2.5 shrink-0">
              <div
                role="group"
                aria-label={t('header.languageToggle')}
                className="inline-flex items-center rounded-xl border border-border-subtle bg-surface-muted/70 p-0.5 text-xs font-semibold"
              >
                <button
                  type="button"
                  disabled={isSyncingLanguage}
                  aria-pressed={language === 'en'}
                  onClick={() => void setLanguage('en')}
                  className={cn(
                    'rounded-lg px-2 py-1 transition-colors cursor-pointer disabled:opacity-60',
                    language === 'en'
                      ? 'bg-forest-800 text-white shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  disabled={isSyncingLanguage}
                  aria-pressed={language === 'hi'}
                  onClick={() => void setLanguage('hi')}
                  className={cn(
                    'rounded-lg px-2 py-1 transition-colors cursor-pointer disabled:opacity-60',
                    language === 'hi'
                      ? 'bg-forest-800 text-white shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  हिं
                </button>
              </div>

              <button
                type="button"
                aria-label={t('header.notifications')}
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span
                    aria-label={`${unreadCount}`}
                    className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-agri-600 px-1 text-[10px] font-bold text-white"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {farmer ? (
                <button
                  type="button"
                  aria-label={t('header.manageProfile')}
                  aria-expanded={profileOpen}
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
                >
                  <FarmerAvatar
                    fullName={farmer.full_name}
                    photoUrl={farmer.profile_photo_url}
                    size="sm"
                  />
                  <span className="hidden md:flex flex-col items-start text-left leading-tight">
                    <span className="text-xs font-semibold text-ink-primary">
                      {farmer.full_name}
                    </span>
                    <span className="text-[11px] text-ink-muted max-w-[160px] truncate">
                      {farmerLocation}
                    </span>
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSelectRoute('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-900 transition-colors cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{t('common.signIn')}</span>
                </button>
              )}

              {/* Notifications Popover */}
              {notificationsOpen && (
                <div
                  role="dialog"
                  aria-label={t('header.notifications')}
                  className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-subtle bg-surface p-4 shadow-lg z-40"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                    <div>
                      <p className="font-display text-sm font-semibold text-ink-primary">
                        {t('header.notifications')}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {t('header.notificationsSample')}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-agri-600 hover:text-forest-800 cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>{t('header.markRead')}</span>
                      </button>
                    )}
                  </div>
                  <ul className="mt-3 space-y-2.5 max-h-64 overflow-y-auto">
                    {notifications.map((item) => (
                      <li
                        key={item.id}
                        className={cn(
                          'rounded-xl p-2.5 text-xs border transition-colors',
                          item.unread
                            ? 'bg-agri-50/70 border-agri-500/30'
                            : 'bg-surface-muted/50 border-border-subtle'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink-primary">
                            {language === 'hi' ? item.titleHi : item.title}
                          </span>
                          <span className="text-[10px] text-ink-muted shrink-0">
                            {language === 'hi' ? item.timeAgoHi : item.timeAgo}
                          </span>
                        </div>
                        <p className="mt-1 text-ink-secondary leading-relaxed">
                          {language === 'hi' ? item.detailHi : item.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Farmer Profile Popover */}
              {profileOpen && farmer && (
                <div
                  role="dialog"
                  aria-label={t('header.manageProfile')}
                  className="absolute right-0 top-12 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-subtle bg-surface p-4 shadow-lg z-40"
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-border-subtle">
                    <FarmerAvatar
                      fullName={farmer.full_name}
                      photoUrl={farmer.profile_photo_url}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink-primary truncate">
                        {farmer.full_name}
                      </p>
                      <p className="text-[11px] font-medium text-agri-600 truncate">
                        {farmer.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2 text-xs text-ink-secondary">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                      <span className="truncate">{farmerLocation}</span>
                    </div>
                    <div className="pt-2 flex flex-col gap-1.5 border-t border-border-subtle">
                      <button
                        type="button"
                        onClick={() => handleSelectRoute('profile')}
                        className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium text-ink-primary hover:bg-surface-muted cursor-pointer"
                      >
                        <User className="h-3.5 w-3.5 text-agri-600" />
                        <span>{t('header.manageProfile')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>{t('common.signOut')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="lg:hidden border-t border-border-subtle bg-surface px-4 py-3 space-y-1"
            >
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectRoute(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                        : 'text-ink-secondary hover:bg-surface-muted'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
              {farmer && (
                <button
                  type="button"
                  onClick={() => handleSelectRoute('profile')}
                  className={cn(
                    'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                    activeRoute === 'profile'
                      ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                      : 'text-ink-secondary hover:bg-surface-muted'
                  )}
                >
                  <User className="h-4 w-4 shrink-0" />
                  <span>{t('nav.profileFarms')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSelectRoute('architecture')}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                  activeRoute === 'architecture'
                    ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                    : 'text-ink-secondary hover:bg-surface-muted'
                )}
              >
                <Activity className="h-4 w-4 shrink-0" />
                <span>{t('nav.systemStatus')}</span>
              </button>
            </nav>
          )}
        </header>

        {/* Page Content */}
        <main id="main-content" tabIndex={-1} className="flex-1 pb-20 lg:pb-8 focus:outline-none">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
            {children}
          </div>
        </main>

        {/* Mobile Bottom Quick Nav */}
        <nav
          aria-label="Quick Mobile Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-20 border-t border-border-subtle bg-surface/95 backdrop-blur-md px-2 py-1.5"
        >
          <div className="grid grid-cols-5 gap-1">
            {MOBILE_BOTTOM_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRoute(item.id)}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer',
                    active ? 'text-forest-900 bg-agri-50' : 'text-ink-muted hover:text-ink-primary'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 mb-0.5',
                      active ? 'text-agri-600' : 'text-ink-muted'
                    )}
                  />
                  <span className="truncate max-w-full px-1">{t(item.shortLabelKey)}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <BavanyaWidget activeRoute={activeRoute} />
    </div>
  );
}
