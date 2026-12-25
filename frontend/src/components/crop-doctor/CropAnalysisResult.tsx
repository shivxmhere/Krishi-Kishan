import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { DemoAnalysisResult } from '@/data/cropDoctorDemoData';

interface CropAnalysisResultProps {
  result: DemoAnalysisResult;
  onReset: () => void;
}

export function CropAnalysisResult({
  result,
  onReset,
}: CropAnalysisResultProps) {
  return (
    <Card className="space-y-5 border-amber-300/80 animate-fade-up">
      {/* Prominent Non-AI Demonstration Banner */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950"
      >
        <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0 text-amber-700" />
        <div className="space-y-1">
          <p className="font-display text-xs font-bold tracking-wide uppercase">
            {result.bannerLabel}
          </p>
          <p className="text-xs text-amber-900 leading-relaxed">
            This is a local demonstration preview using your form inputs. No real AI
            model or image-inference engine analysed this submission.
          </p>
        </div>
      </div>

      {/* Submission Metadata */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="success">{result.crop}</Badge>
        <Badge tone="neutral">Stage: {result.growthStage}</Badge>
        {result.location !== 'Not specified' && (
          <Badge tone="neutral">{result.location}</Badge>
        )}
      </div>

      {result.imageAttached && (
        <p className="text-xs text-ink-muted rounded-lg bg-surface-muted px-3 py-2 border border-border-subtle">
          Attached photo (<span className="font-medium text-ink-primary">{result.imageFileName}</span>)
          is displayed for local preview only — not sent to any AI model.
        </p>
      )}

      {/* Sample Observation */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <Stethoscope className="h-4 w-4 text-agri-600" />
          <h3>Sample Observation</h3>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          {result.sampleObservation}
        </p>
      </div>

      {/* Possible Causes (Illustrative) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          <h3>Possible Causes (Illustrative Only)</h3>
        </div>
        <ul className="space-y-1.5">
          {result.illustrativeCauses.map((cause) => (
            <li
              key={cause}
              className="rounded-xl bg-surface-muted/70 px-3 py-2 text-xs text-ink-secondary border border-border-subtle/80"
            >
              {cause}
            </li>
          ))}
        </ul>
      </div>

      {/* General Preventive Suggestions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <ClipboardCheck className="h-4 w-4 text-agri-600" />
          <h3>General Preventive Suggestions</h3>
        </div>
        <ul className="space-y-1.5">
          {result.preventiveSuggestions.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-2 text-xs text-ink-secondary leading-relaxed"
            >
              <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-agri-600" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Expert Consultation Recommendation */}
      <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 p-3.5">
        <p className="text-xs font-semibold text-forest-900">
          Recommended Next Step
        </p>
        <p className="mt-1 text-xs text-forest-900/90 leading-relaxed">
          {result.expertRecommendation}
        </p>
      </div>

      <div className="pt-1">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onReset}
          className="w-full"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Start New Analysis</span>
        </Button>
      </div>
    </Card>
  );
}
