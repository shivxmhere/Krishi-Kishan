import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Info,
  RefreshCw,
  Stethoscope,
} from 'lucide-react';
import { CropAnalysisResult } from '@/components/crop-doctor/CropAnalysisResult';
import { CropImageUploader } from '@/components/crop-doctor/CropImageUploader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  analyzeCropWithAI,
  type CropAnalysisApiResponse,
} from '@/services/aiService';
import type { RouteId } from '@/types/navigation';
import { formatFarmerLocation } from '@/utils/farmerLocation';

interface CropDoctorPageProps {
  onNavigate: (route: RouteId) => void;
}

export function CropDoctorPage({ onNavigate }: CropDoctorPageProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const extraNoteId = useId();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extraNote, setExtraNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [providerError, setProviderError] = useState<string | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<CropAnalysisApiResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runDiagnosis = async () => {
    if (isAnalysing) return;

    const trimmedNote = extraNote.trim();
    if (!selectedFile && trimmedNote.length < 8) {
      setFormError(t('cropDoctor.errPhotoOrText'));
      return;
    }

    setFormError(null);
    setProviderError(null);
    setAnalysisResult(null);
    setIsAnalysing(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await analyzeCropWithAI(
        {
          location: formatFarmerLocation(farmer),
          symptoms: trimmedNote,
          imageFile: selectedFile,
          language,
        },
        controller.signal
      );

      if (response.status === 'unavailable') {
        setProviderError(
          response.reason
            ? t(`ai.reason.${response.reason}`)
            : response.message || t('ai.reason.provider_error')
        );
        return;
      }

      setAnalysisResult(response);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setProviderError(
        err instanceof Error && language === 'en'
          ? err.message
          : t('ai.reason.network_error')
      );
    } finally {
      setIsAnalysing(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void runDiagnosis();
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setSelectedFile(null);
    setExtraNote('');
    setFormError(null);
    setProviderError(null);
    setIsAnalysing(false);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common.backToDashboard')}</span>
        </Button>
      </div>

      {/* Page Introduction */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Stethoscope className="h-4 w-4" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
              {t('cropDoctor.title')}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {t('cropDoctor.introImageFirst')}
          </p>
        </div>
      </Card>

      {/* Main Image-First Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-6 space-y-5">
          <Card className="space-y-5">
            <CropImageUploader
              selectedFile={selectedFile}
              onFileSelect={(file) => {
                setSelectedFile(file);
                setFormError(null);
              }}
            />

            <div className="space-y-1.5">
              <label
                htmlFor={extraNoteId}
                className="block text-xs font-medium text-ink-secondary"
              >
                {t('cropDoctor.anythingElseLabel')}{' '}
                <span className="text-ink-muted">{t('common.optional')}</span>
              </label>
              <input
                id={extraNoteId}
                type="text"
                value={extraNote}
                onChange={(e) => {
                  setExtraNote(e.target.value);
                  setFormError(null);
                }}
                placeholder={t('cropDoctor.anythingElsePlaceholder')}
                maxLength={600}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isAnalysing}
                className="flex-1 sm:flex-none"
              >
                <Stethoscope className="h-4 w-4" />
                <span>
                  {isAnalysing
                    ? t('cropDoctor.diagnosingBtn')
                    : t('cropDoctor.diagnoseBtn')}
                </span>
              </Button>

              {(selectedFile || extraNote || analysisResult || providerError) && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleReset}
                  disabled={isAnalysing}
                >
                  {t('common.reset')}
                </Button>
              )}
            </div>
          </Card>
        </form>

        {/* Right Column: Structured 3-Section Diagnosis or Error / Guide */}
        <div className="lg:col-span-6">
          {providerError ? (
            <Card className="border-amber-300 bg-amber-50/70 space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-amber-700" />
                <div className="space-y-1">
                  <p className="font-display text-sm font-semibold text-amber-950">
                    {t('cropDoctor.unavailableTitle')}
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    {providerError}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void runDiagnosis()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t('cropDoctor.retryAi')}</span>
              </Button>
            </Card>
          ) : analysisResult ? (
            <CropAnalysisResult result={analysisResult} onReset={handleReset} />
          ) : (
            <Card className="space-y-4 bg-surface-muted/40">
              <div className="flex items-center gap-2 text-forest-900">
                <Info className="h-4 w-4 text-agri-600 shrink-0" />
                <h3 className="font-display text-base font-semibold">
                  {t('cropDoctor.howItWorks')}
                </h3>
              </div>

              <ul className="space-y-2.5 text-xs text-ink-secondary">
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    {t('cropDoctor.section1Title')}
                  </span>
                </li>
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    {t('cropDoctor.section2Title')}
                  </span>
                </li>
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    {t('cropDoctor.section3Title')}
                  </span>
                </li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
