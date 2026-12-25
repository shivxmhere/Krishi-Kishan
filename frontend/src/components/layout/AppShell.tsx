import React, { useState } from 'react';
import {
  Activity,
  Compass,
  Layers,
  Menu,
  Sprout,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export type NavSection = 'overview' | 'architecture';

interface AppShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Command Center', icon: Compass },
  { id: 'architecture', label: 'System Architecture', icon: Layers },
];

export function AppShell({
  activeSection,
  onSelectSection,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-warm-white text-ink-primary flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border-subtle bg-surface">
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

        <nav aria-label="Primary Navigation" className="flex-1 px-4 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500',
                  active
                    ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    active ? 'text-agri-600' : 'text-ink-muted'
                  )}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border-subtle">
          <div className="rounded-xl bg-surface-muted p-3.5 border border-border-subtle">
            <div className="flex items-center gap-2 text-xs font-semibold text-forest-900">
              <Activity className="h-3.5 w-3.5 text-agri-600" />
              <span>Hackathon Foundation</span>
            </div>
            <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
              Core platform initialized. Modules will be connected incrementally with live APIs.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-border-subtle bg-surface/95 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
            <Sprout className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-forest-950 leading-tight">
              Krishi-Kishan
            </p>
            <p className="text-[11px] text-ink-muted">Smart Farming Companion</p>
          </div>
        </div>

        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-primary hover:bg-surface-muted cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border-subtle bg-surface px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-agri-50 text-forest-900 border border-agri-500/30'
                    : 'text-ink-secondary hover:bg-surface-muted'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-68">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
