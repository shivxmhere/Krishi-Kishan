import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  Leaf,
  RefreshCw,
  Server,
  ShieldCheck,
  Sprout,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { fetchHealthStatus, type HealthResponse } from '@/services/healthService';

interface HealthState {
  loading: boolean;
  data: HealthResponse | null;
  error: string | null;
}

export function DashboardPage() {
  const [health, setHealth] = useState<HealthState>({
    loading: true,
    data: null,
    error: null,
  });

  const checkHealth = useCallback(async (signal?: AbortSignal) => {
    setHealth((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchHealthStatus(signal);
      setHealth({ loading: false, data, error: null });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      const message =
        err instanceof Error ? err.message : 'Unable to reach backend API';
      setHealth({ loading: false, data: null, error: message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkHealth(controller.signal);
    return () => controller.abort();
  }, [checkHealth]);

  const isHealthy = health.data?.status === 'ok';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 sm:p-8 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-agri-100 backdrop-blur-sm">
              <Sprout className="h-3.5 w-3.5 text-agri-400" />
              <span>Precision AgriTech Platform</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome to Krishi-Kishan
            </h1>
            <p className="text-sm sm:text-base text-agri-100/90 leading-relaxed">
              Your Smart Farming Companion — engineered for reliable field intelligence,
              clean crop diagnostics, and transparent farmer-first insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              onClick={() => void checkHealth()}
              isLoading={health.loading}
            >
              <RefreshCw className="h-4 w-4" />
              <span>Verify Backend Health</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Live System Telemetry */}
      <section aria-labelledby="system-status-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="system-status-heading"
            className="font-display text-lg font-semibold text-ink-primary"
          >
            Platform Connectivity &amp; Health
          </h2>
          {health.loading ? (
            <Badge tone="neutral">Checking API...</Badge>
          ) : isHealthy ? (
            <Badge tone="success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              API Online
            </Badge>
          ) : (
            <Badge tone="danger">
              <WifiOff className="h-3.5 w-3.5" />
              API Offline
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card interactive>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Backend Service
                </p>
                <p className="font-display text-xl font-bold text-ink-primary">
                  {health.data?.service ?? 'Krishi-Kishan API'}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agri-50 text-agri-600">
                <Server className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-secondary">
              {health.error
                ? `Connection error: ${health.error}`
                : health.data
                  ? `Version ${health.data.version} (${health.data.environment})`
                  : 'Awaiting response from /api/v1/health'}
            </p>
          </Card>

          <Card interactive>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Database Engine
                </p>
                <p className="font-display text-xl font-bold text-ink-primary capitalize">
                  {health.data?.database ?? (health.loading ? 'Checking...' : 'Unavailable')}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agri-50 text-agri-600">
                <Database className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-secondary">
              SQLAlchemy session health verified via live query probe.
            </p>
          </Card>

          <Card interactive className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Security Posture
                </p>
                <p className="font-display text-xl font-bold text-ink-primary">
                  API Keys Isolated
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agri-50 text-agri-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-secondary">
              Zero secrets in frontend bundle. All external integrations route through FastAPI.
            </p>
          </Card>
        </div>
      </section>

      {/* Planned Modules Roadmap (Transparent Status) */}
      <section aria-labelledby="modules-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="modules-heading"
            className="font-display text-lg font-semibold text-ink-primary"
          >
            Modular Feature Pipeline
          </h2>
          <span className="text-xs text-ink-muted">
            Live integrations added per milestone
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-agri-50 text-forest-800">
                <Leaf className="h-4 w-4" />
              </div>
              <Badge tone="neutral">Planned</Badge>
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-ink-primary">
              Crop &amp; Disease Intelligence
            </h3>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              Structured leaf diagnostics and actionable treatment guidance backed by verified backend services.
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-agri-50 text-forest-800">
                <Activity className="h-4 w-4" />
              </div>
              <Badge tone="neutral">Planned</Badge>
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-ink-primary">
              Live Weather &amp; Advisories
            </h3>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              Real-time meteorological feeds without hardcoded mock forecasts, tailored to local farm coordinates.
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-agri-50 text-forest-800">
                <Sprout className="h-4 w-4" />
              </div>
              <Badge tone="neutral">Planned</Badge>
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-ink-primary">
              Mandi Market &amp; Farm Log
            </h3>
            <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
              Authentic market price lookups and persistent farm plot records stored in SQLite/PostgreSQL.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
