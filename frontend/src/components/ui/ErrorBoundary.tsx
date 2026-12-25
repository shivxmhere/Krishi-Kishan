import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { en } from '@/i18n/en';
import { hi } from '@/i18n/hi';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      const isHindi =
        typeof document !== 'undefined' &&
        document.documentElement.lang === 'hi';
      const dict = isHindi ? hi : en;

      return (
        <div className="min-h-screen bg-warm-white flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-lg font-bold text-ink-primary">
              {dict['common.errorGeneric']}
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary">
              {dict['common.errorReload']}
            </p>
            <Button
              type="button"
              variant="primary"
              onClick={() => window.location.reload()}
              className="w-full"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{dict['common.reloadPage']}</span>
            </Button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
