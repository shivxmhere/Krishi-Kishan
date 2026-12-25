import { ArrowRight, Plus, Sprout } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import type { FarmRecord } from '@/types/auth';
import type { RouteId } from '@/types/navigation';

interface CropOverviewSectionProps {
  farms: FarmRecord[];
  loading: boolean;
  onNavigate: (route: RouteId) => void;
}

export function CropOverviewSection({
  farms,
  loading,
  onNavigate,
}: CropOverviewSectionProps) {
  const { farmer } = useAuth();
  const { t } = useLanguage();
  const allCrops = farms.flatMap((farm) =>
    farm.crops.map((crop) => ({ ...crop, farmName: farm.farm_name }))
  );

  return (
    <section aria-labelledby="crop-overview-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2
            id="crop-overview-heading"
            className="font-display text-lg font-semibold text-ink-primary"
          >
            {t('dashboard.farmsCropsTitle')}
          </h2>
          <Badge tone={farmer ? 'success' : 'neutral'}>
            {farmer
              ? t('dashboard.farmsCount', { count: farms.length })
              : t('dashboard.signInRequired')}
          </Badge>
        </div>

        {farmer && (
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-agri-600 cursor-pointer"
          >
            <span>{t('dashboard.manageFarmsCrops')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {!farmer ? (
        <Card className="py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-surface-muted/40">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink-primary">
              {t('dashboard.signInCropsTitle')}
            </p>
            <p className="text-xs text-ink-secondary">
              {t('dashboard.signInCropsDesc')}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onNavigate('login')}
            className="shrink-0"
          >
            {t('common.signIn')}
          </Button>
        </Card>
      ) : loading ? (
        <Card className="py-6 text-center text-xs text-ink-muted">
          {t('dashboard.loadingFarms')}
        </Card>
      ) : allCrops.length === 0 ? (
        <Card className="py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-surface-muted/40">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink-primary">
              {farms.length === 0
                ? t('dashboard.noFarmsYet')
                : t('dashboard.noCropsYet')}
            </p>
            <p className="text-xs text-ink-secondary">
              {t('dashboard.addFarmPrompt')}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onNavigate('profile')}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{t('dashboard.addFarmCropBtn')}</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {allCrops.slice(0, 6).map((crop) => (
            <Card key={crop.id} interactive className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agri-50 text-forest-800">
                      <Sprout className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-ink-primary">
                        {crop.crop_name}
                      </h3>
                      <p className="text-xs text-ink-muted">
                        {crop.variety ? `${crop.variety} · ` : ''}
                        {crop.farmName}
                      </p>
                    </div>
                  </div>
                  <Badge tone="success" className="capitalize">
                    {crop.status}
                  </Badge>
                </div>

                <div className="mt-4 rounded-xl bg-surface-muted/70 px-3 py-2.5 border border-border-subtle/80">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    {t('dashboard.growingStage')}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-primary">
                    {crop.growth_stage || t('dashboard.stageNotSpecified')}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                <p className="text-xs text-ink-secondary">
                  {crop.sowing_date
                    ? t('dashboard.sownLabel', { date: crop.sowing_date })
                    : t('dashboard.savedCropRecord')}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('crop-doctor')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-agri-600 shrink-0 cursor-pointer"
                >
                  <span>{t('dashboard.checkCrop')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
