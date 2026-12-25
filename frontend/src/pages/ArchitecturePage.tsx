import { CheckCircle2, FolderGit2, Layers, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function ArchitecturePage() {
  return (
    <div className="space-y-6 animate-fade-up">
      <div className="space-y-1.5">
        <Badge tone="success">Foundation Ready</Badge>
        <h1 className="font-display text-2xl font-bold text-ink-primary">
          Krishi-Kishan System Architecture
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Clean separation between the React + Vite client and the FastAPI backend,
          incorporating proven patterns from Krishi-Net while eliminating legacy coupling.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-agri-600 shrink-0" />
              <span>Dev proxy forwarding /api and /health to FastAPI</span>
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
              <span>SQLAlchemy 2.0 with SQLite (upgradeable to PostgreSQL)</span>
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
            No API keys or secrets are embedded in client bundles. Environment variables are
            managed via <code className="font-mono text-xs bg-surface-muted px-1.5 py-0.5 rounded">.env</code> files excluded by{' '}
            <code className="font-mono text-xs bg-surface-muted px-1.5 py-0.5 rounded">.gitignore</code>, and all external data feeds
            will be integrated server-side without hardcoded mock data.
          </p>
        </Card>
      </div>
    </div>
  );
}
