import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MODULE_PLACEHOLDERS } from '@/data/dashboardDemoData';
import type { RouteId } from '@/types/navigation';

interface ModulePlaceholderPageProps {
  moduleId: keyof typeof MODULE_PLACEHOLDERS;
  onNavigate: (route: RouteId) => void;
}

export function ModulePlaceholderPage({
  moduleId,
  onNavigate,
}: ModulePlaceholderPageProps) {
  const spec = MODULE_PLACEHOLDERS[moduleId];

  return (
    <div className="max-w-3xl space-y-6 animate-fade-up">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Farmer Dashboard</span>
        </Button>
      </div>

      <Card className="p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone="warning">
            <Clock className="h-3.5 w-3.5" />
            <span>Coming Soon</span>
          </Badge>
          <span className="text-xs text-ink-muted">
            Scheduled for upcoming hackathon step
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-ink-primary">
            {spec.name}
          </h2>
          <p className="text-sm font-medium text-forest-800">{spec.tagline}</p>
          <p className="text-sm text-ink-secondary leading-relaxed pt-1">
            {spec.description}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Planned Capabilities
          </p>
          <ul className="space-y-2">
            {spec.plannedCapabilities.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-ink-primary"
              >
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-agri-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
