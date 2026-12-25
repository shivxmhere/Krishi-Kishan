import {
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/i18n/LanguageContext';
import type { CropAnalysisApiResponse } from '@/services/aiService';

interface CropAnalysisResultProps {
  result: CropAnalysisApiResponse;
  onReset: () => void;
}

export function CropAnalysisResult({
  result,
  onReset,
}: CropAnalysisResultProps) {
  const { t } = useLanguage();

  return (
    <Card className="space-y-5 border-agri-500/40 animate-fade-up">
      {/* Header Tags */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-3">
        {result.crop_identification && (
          <Badge tone="success">{result.crop_identification}</Badge>
        )}
        {result.affected_part && (
          <Badge tone="neutral">
            {t('cropDoctor.affectedPart')}: {result.affected_part}
          </Badge>
        )}
      </div>

      {/* 1. WHAT IS THIS? */}
      <section className="space-y-2 rounded-xl border border-border-subtle bg-surface-muted/40 p-4">
        <div className="flex items-center gap-2 text-forest-950">
          <Stethoscope className="h-4 w-4 text-agri-600 shrink-0" />
          <h3 className="font-display text-sm font-bold tracking-wide">
            {t('cropDoctor.section1Title')}
          </h3>
        </div>

        {(result.what_is_this || result.visible_observations) && (
          <p className="text-sm text-ink-primary leading-relaxed">
            {result.what_is_this || result.visible_observations}
          </p>
        )}

        {result.what_is_this &&
          result.visible_observations &&
          result.visible_observations !== result.what_is_this && (
            <p className="text-xs text-ink-secondary leading-relaxed">
              <strong className="text-ink-primary">
                {t('cropDoctor.visibleObs')}:{' '}
              </strong>
              {result.visible_observations}
            </p>
          )}

        {result.confidence_note && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-950">
            <span className="font-semibold">{t('cropDoctor.confidenceNote')} </span>
            {result.confidence_note}
          </div>
        )}
      </section>

      {/* 2. WHY IS THIS HAPPENING? */}
      <section className="space-y-2.5 rounded-xl border border-border-subtle bg-surface-muted/40 p-4">
        <div className="flex items-center gap-2 text-forest-950">
          <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <h3 className="font-display text-sm font-bold tracking-wide">
            {t('cropDoctor.section2Title')}
          </h3>
        </div>

        {result.why_is_this_happening && (
          <p className="text-sm text-ink-secondary leading-relaxed">
            {result.why_is_this_happening}
          </p>
        )}

        {result.possible_causes.length > 0 && (
          <ul className="space-y-1.5">
            {result.possible_causes.map((cause) => (
              <li
                key={cause}
                className="flex items-start gap-2 rounded-lg bg-surface px-3 py-2 text-xs text-ink-secondary border border-border-subtle/80"
              >
                <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600" />
                <span>{cause}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. HOW CAN IT GET BETTER? */}
      <section className="space-y-3 rounded-xl border border-agri-500/30 bg-agri-50/50 p-4">
        <div className="flex items-center gap-2 text-forest-950">
          <ClipboardCheck className="h-4 w-4 text-agri-600 shrink-0" />
          <h3 className="font-display text-sm font-bold tracking-wide">
            {t('cropDoctor.section3Title')}
          </h3>
        </div>

        {result.how_can_it_get_better && (
          <p className="text-sm text-ink-primary leading-relaxed">
            {result.how_can_it_get_better}
          </p>
        )}

        {result.immediate_actions.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-forest-900">
              {t('cropDoctor.immediateActions')}
            </p>
            <ul className="space-y-1.5">
              {result.immediate_actions.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2 text-xs text-ink-secondary leading-relaxed"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-agri-600" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.preventive_measures.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-forest-900">
              {t('cropDoctor.preventiveMeasures')}
            </p>
            <ul className="space-y-1.5">
              {result.preventive_measures.map((tip) => (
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
        )}

        {result.kvk_consultation && (
          <div className="rounded-xl border border-agri-500/30 bg-surface p-3">
            <p className="text-xs font-semibold text-forest-900">
              {t('cropDoctor.kvkConsult')}
            </p>
            <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
              {result.kvk_consultation}
            </p>
          </div>
        )}
      </section>

      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onReset}
        className="w-full"
      >
        <RotateCcw className="h-4 w-4" />
        <span>{t('cropDoctor.newDiagnosis')}</span>
      </Button>
    </Card>
  );
}
