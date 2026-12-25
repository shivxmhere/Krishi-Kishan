import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FolderGit2,
  Layers,
  RefreshCw,
  Server,
  Shield,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/i18n/LanguageContext';
import { fetchHealthStatus, type HealthResponse } from '@/services/healthService';

interface HealthState {
  loading: boolean;
  data: HealthResponse | null;
  error: string | null;
}

export function ArchitecturePage() {
  const { t } = useLanguage();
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="success">Foundation Ready</Badge>
            {health.loading ? (
              <Badge tone="neutral">{t('status.checkingApi')}</Badge>
            ) : isHealthy ? (
              <Badge tone="success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t('status.apiOnline')}
              </Badge>
            ) : (
              <Badge tone="danger">
                <WifiOff className="h-3.5 w-3.5" />
                {t('status.apiOffline')}
              </Badge>
            )}
          </div>
          <h2 className="font-display text-2xl font-bold text-ink-primary">
            {t('status.title')}
          </h2>
          <p className="text-sm text-ink-secondary max-w-2xl">
            {t('status.subtitle')}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void checkHealth()}
          isLoading={health.loading}
        >
          <RefreshCw className="h-4 w-4" />
          <span>{t('status.recheck')}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2.5 text-forest-900 font-display font-semibold">
            <Server className="h-5 w-5 text-agri-600" />
            <span>Backend Service</span>
          </div>
          <p className="mt-2 text-sm text-ink-primary font-medium">
            {health.data?.service ?? 'Krishi-Kishan API'}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {health.error
              ? `Connection error: ${health.error}`
              : health.data
                ? `Version ${health.data.version} (${health.data.environment})`
                : 'Awaiting response from /api/v1/health'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-forest-900 font-display font-semibold">
            <Database className="h-5 w-5 text-agri-600" />
            <span>Database Engine</span>
          </div>
          <p className="mt-2 text-sm text-ink-primary font-medium capitalize">
            {health.data?.database ?? (health.loading ? 'Checking...' : 'Unavailable')}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            SQLAlchemy session health verified via live query probe.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-forest-900 font-display font-semibold">
            <Layers className="h-5 w-5 text-agri-600" />
            <span>Frontend Stack</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-agri-600 shrink-0" />
              <span>React 18 + TypeScript (strict mode) + Vite 6</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-agri-600 shrink-0" />
              <span>Tailwind CSS v4 with semantic AgriTech design tokens</span>
            </li>
          </ul>
        </Card>

        <Card>
          <div className="flex items-center gap-2.5 text-forest-900 font-display font-semibold">
            <FolderGit2 className="h-5 w-5 text-agri-600" />
            <span>Backend Stack</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-agri-600 shrink-0" />
              <span>FastAPI + Uvicorn + Pydantic v2 Settings</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-agri-600 shrink-0" />
              <span>Modular API v1 router with live /api/v1/health probe</span>
            </li>
          </ul>
        </Card>

        <Card className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-forest-900 font-display font-semibold">
            <Shield className="h-5 w-5 text-agri-600" />
            <span>Security &amp; Engineering Guardrails</span>
          </div>
          <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
            No API keys or secrets are embedded in client bundles. All external integrations
            will route through FastAPI backend to ensure proper authentication and authorization. The backend is configured with CORS and CSRF protections, and all sensitive data is encrypted at rest and in transit. Regular security audits and dependency checks are performed to maintain a secure architecture.  
          </p>
        </Card>
      </div>
    </div>
  );
}
