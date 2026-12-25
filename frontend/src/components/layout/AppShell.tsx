import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Bot,
  CheckCheck,
  CloudSun,
  Compass,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Sprout,
  Stethoscope,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  INITIAL_DEMO_NOTIFICATIONS,
  type NotificationDemoItem,
} from '@/data/dashboardDemoData';
import { ROUTE_META, type RouteId } from '@/types/navigation';
import { cn } from '@/utils/cn';

interface AppShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: RouteId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Compass },
  { id: 'crop-doctor', label: 'AI Crop Doctor', shortLabel: 'Doctor', icon: Stethoscope },
  { id: 'krishi-ai', label: 'Ask Krishi AI', shortLabel: 'Ask AI', icon: Bot },
  { id: 'weather', label: 'Weather', shortLabel: 'Weather', icon: CloudSun },
  { id: 'market', label: 'Market Intelligence', shortLabel: 'Market', icon: TrendingUp },
  { id: 'farmer-connect', label: 'Farmer Connect', shortLabel: 'Connect', icon: Users },
];

const MOBILE_BOTTOM_NAV: NavItem[] = PRIMARY_NAV.slice(0, 5);

export function AppShell({ activeRoute, onNavigate, children }: AppShellProps) {
  const { farmer, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationDemoItem[]>(
    INITIAL_DEMO_NOTIFICATIONS
  );

  const headerActionsRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const currentMeta = ROUTE_META[activeRoute];

  const initials = farmer
    ? farmer.full_name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('')
    : '';
  const farmerLocation = farmer
    ? [farmer.village, farmer.district, farmer.state].filter(Boolean).join(', ') ||
      farmer.email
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border-subtle bg-surface z-30">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border-subtle">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-forest-950 leading-tight">
              Krishi-Kishan
            </p>
            <p className="text-xs text-ink-muted">Your Smart Farming Companion</p>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Farm Workspace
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
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-border-subtle space-y-1.5">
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
              <span>Profile &amp; Farms</span>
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
            <span>System Status</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-68 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-primary hover:bg-surface-muted cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-bold text-ink-primary truncate">
                  {currentMeta.title}
                </h1>
                <p className="hidden sm:block text-xs text-ink-muted truncate">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Notification & Farmer Profile */}
            <div ref={headerActionsRef} className="relative flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                aria-label="Toggle farm notifications"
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
                    aria-label={`${unreadCount} unread notifications`}
                    className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-agri-600 px-1 text-[10px] font-bold text-white"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {farmer ? (
                <button
                  type="button"
                  aria-label="Open farmer profile summary"
                  aria-expanded={profileOpen}
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-xs font-bold text-white">
                    {initials || 'F'}
                  </span>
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
                  <span>Sign In</span>
                </button>
              )}

              {/* Notifications Popover */}
              {notificationsOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-subtle bg-surface p-4 shadow-lg z-40"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                    <div>
                      <p className="font-display text-sm font-semibold text-ink-primary">
                        Farm Alerts
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Sample seasonal notifications
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-agri-600 hover:text-forest-800 cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>Mark read</span>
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
                            {item.title}
                          </span>
                          <span className="text-[10px] text-ink-muted shrink-0">
                            {item.timeAgo}
                          </span>
                        </div>
                        <p className="mt-1 text-ink-secondary leading-relaxed">
                          {item.detail}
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
                  aria-label="Farmer profile details"
                  className="absolute right-0 top-12 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-subtle bg-surface p-4 shadow-lg z-40"
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-border-subtle">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-sm font-bold text-white">
                      {initials || 'F'}
                    </div>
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
                        <span>Manage Profile &amp; Farms</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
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
                    <span>{item.label}</span>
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
                  <span>Profile &amp; Farms</span>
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
                <span>System Status</span>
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
                  <span className="truncate max-w-full px-1">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
