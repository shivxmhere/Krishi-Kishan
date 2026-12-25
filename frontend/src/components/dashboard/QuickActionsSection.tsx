import React from 'react';
import {
  ArrowUpRight,
  Bot,
  Calculator,
  CloudSun,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { TranslationKey } from '@/i18n/en';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';

interface QuickActionsSectionProps {
  onNavigate: (route: RouteId) => void;
}

interface QuickActionItem {
  id:
    | 'crop-doctor'
    | 'krishi-ai'
    | 'weather'
    | 'market'
    | 'crop-calculator'
    | 'farmer-connect';
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'crop-doctor',
    titleKey: 'nav.cropDoctor',
    descKey: 'dashboard.qa.cropDoctorDesc',
    icon: Stethoscope,
    accentClass: 'bg-agri-50 text-forest-800',
  },
  {
    id: 'krishi-ai',
    titleKey: 'nav.krishiAi',
    descKey: 'dashboard.qa.krishiAiDesc',
    icon: Bot,
    accentClass: 'bg-emerald-50 text-emerald-800',
  },
  {
    id: 'weather',
    titleKey: 'nav.weather',
    descKey: 'dashboard.qa.weatherDesc',
    icon: CloudSun,
    accentClass: 'bg-amber-50 text-amber-800',
  },
  {
    id: 'market',
    titleKey: 'nav.market',
    descKey: 'dashboard.qa.marketDesc',
    icon: TrendingUp,
    accentClass: 'bg-sky-50 text-sky-800',
  },
  {
    id: 'crop-calculator',
    titleKey: 'nav.cropCalculator',
    descKey: 'dashboard.qa.cropCalculatorDesc',
    icon: Calculator,
    accentClass: 'bg-lime-50 text-forest-800',
  },
  {
    id: 'farmer-connect',
    titleKey: 'nav.farmerConnect',
    descKey: 'dashboard.qa.farmerConnectDesc',
    icon: Users,
    accentClass: 'bg-stone-100 text-stone-800',
  },
];

export function QuickActionsSection({ onNavigate }: QuickActionsSectionProps) {
  const { t } = useLanguage();

  return (
    <Card className="h-full flex flex-col justify-between">
      <div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-primary">
            {t('dashboard.quickActionsTitle')}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t('dashboard.quickActionsSubtitle')}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onNavigate(action.id)}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-agri-500/40 hover:bg-agri-50/30 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${action.accentClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-ink-primary truncate">
                      {t(action.titleKey)}
                    </p>
                    <p className="text-xs text-ink-muted truncate">
                      {t(action.descKey)}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest-800" />
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
