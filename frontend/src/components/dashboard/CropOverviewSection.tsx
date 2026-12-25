import { ArrowRight, Sprout } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DEMO_CROPS, type CropDemoItem } from '@/data/dashboardDemoData';
import type { RouteId } from '@/types/navigation';

interface CropOverviewSectionProps {
  onNavigate: (route: RouteId) => void;
}

const STATUS_TONE: Record<
  CropDemoItem['status'],
  'success' | 'warning' | 'neutral'
> = {
  Healthy: 'success',
  Optimal: 'success',
  'Needs Attention': 'warning',
};

export function CropOverviewSection({ onNavigate }: CropOverviewSectionProps) {
  return (
    <section aria-labelledby="crop-overview-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2
            id="crop-overview-heading"
            className="font-display text-lg font-semibold text-ink-primary"
          >
            Crop Overview
          </h2>
          <Badge tone="neutral">Demo Data</Badge>
        </div>
        <p className="text-xs text-ink-muted">
          Sample plot summary — not live farmer records
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {DEMO_CROPS.map((crop) => (
          <Card key={crop.id} interactive className="flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agri-50 text-forest-800">
                    <Sprout className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink-primary">
                      {crop.name}
                    </h3>
                    <p className="text-xs text-ink-muted">
                      {crop.variety} · {crop.area}
                    </p>
                  </div>
                </div>
                <Badge tone={STATUS_TONE[crop.status]}>{crop.status}</Badge>
              </div>

              <div className="mt-4 rounded-xl bg-surface-muted/70 px-3 py-2.5 border border-border-subtle/80">
                <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Growing Stage
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink-primary">
                  {crop.stage}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
              <p className="text-xs text-ink-secondary line-clamp-1">
                {crop.nextStep}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('crop-doctor')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-agri-600 shrink-0 cursor-pointer"
              >
                <span>Check</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
