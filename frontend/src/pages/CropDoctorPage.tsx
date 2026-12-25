import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Info,
  RefreshCw,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  CropAnalysisResult,
  type CropDoctorDisplayResult,
} from '@/components/crop-doctor/CropAnalysisResult';
import { CropImageUploader } from '@/components/crop-doctor/CropImageUploader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  buildDemoCropAnalysis,
  CROP_OPTIONS,
  GROWTH_STAGE_OPTIONS,
  SYMPTOM_EXAMPLES,
  type CropOption,
} from '@/data/cropDoctorDemoData';
import { analyzeCropWithAI } from '@/services/aiService';
import type { RouteId } from '@/types/navigation';

interface CropDoctorPageProps {
  onNavigate: (route: RouteId) => void;
}

export function CropDoctorPage({ onNavigate }: CropDoctorPageProps) {
  const cropId = useId();
  const stageId = useId();
  const locationId = useId();
  const symptomsId = useId();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [crop, setCrop] = useState<CropOption | ''>('');
  const [growthStage, setGrowthStage] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [symptoms, setSymptoms] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [providerError, setProviderError] = useState<string | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<CropDoctorDisplayResult | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleExampleClick = (example: string) => {
    setSymptoms(example);
    setFormError(null);
  };

  const runAiAnalysis = async () => {
    if (isAnalysing) return;

    if (!crop) {
      setFormError('Please select a crop before running analysis.');
      return;
    }

    const trimmedSymptoms = symptoms.trim();
    if (!selectedFile && trimmedSymptoms.length < 8) {
      setFormError(
        'Please either upload a crop photograph or describe the visible symptoms (at least 8 characters).'
      );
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
          crop,
          growthStage,
          location,
          symptoms: trimmedSymptoms,
          imageFile: selectedFile,
        },
        controller.signal
      );

      if (response.status === 'unavailable') {
        setProviderError(
          response.message ||
            'AI service is currently unavailable. Please check backend configuration.'
        );
        return;
      }

      setAnalysisResult({ kind: 'ai', data: response });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setProviderError(
        err instanceof Error
          ? err.message
          : 'Unable to complete AI crop analysis.'
      );
    } finally {
      setIsAnalysing(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void runAiAnalysis();
  };

  const handlePreviewDemoFallback = () => {
    if (!crop) return;
    setProviderError(null);
    setAnalysisResult({
      kind: 'demo',
      data: buildDemoCropAnalysis({
        crop,
        growthStage,
        location,
        symptoms,
        imageFileName: selectedFile ? selectedFile.name : null,
      }),
    });
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setSelectedFile(null);
    setCrop('');
    setGrowthStage('');
    setLocation('');
    setSymptoms('');
    setFormError(null);
    setProviderError(null);
    setIsAnalysing(false);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Farmer Dashboard</span>
        </Button>

        {analysisResult?.kind === 'demo' ? (
          <Badge tone="warning">Demo Preview</Badge>
        ) : (
          <Badge tone="success">Backend AI Vision &amp; Symptoms</Badge>
        )}
      </div>

      {/* Page Introduction */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Stethoscope className="h-4 w-4" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
              AI Crop Doctor
            </h2>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Upload a clear photograph of an affected leaf or plant and describe what you
            see in the field. Your submission is analysed securely by the backend AI
            service.
          </p>
        </div>
      </Card>

      {/* Main Responsive Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-5">
          <Card className="space-y-6">
            <CropImageUploader
              selectedFile={selectedFile}
              onFileSelect={(file) => {
                setSelectedFile(file);
                setFormError(null);
              }}
            />

            <hr className="border-border-subtle" />

            <div className="space-y-4">
              <h3 className="font-display text-base font-semibold text-ink-primary">
                Crop &amp; Symptom Details
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor={cropId}
                    className="block text-sm font-medium text-ink-primary"
                  >
                    Crop <span className="text-red-600">*</span>
                  </label>
                  <select
                    id={cropId}
                    value={crop}
                    onChange={(e) => {
                      setCrop(e.target.value as CropOption | '');
                      setFormError(null);
                    }}
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-ink-primary focus:border-agri-600 focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                  >
                    <option value="">Select your crop</option>
                    {CROP_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={stageId}
                    className="block text-sm font-medium text-ink-primary"
                  >
                    Growth Stage{' '}
                    <span className="font-normal text-ink-muted">(Optional)</span>
                  </label>
                  <select
                    id={stageId}
                    value={growthStage}
                    onChange={(e) => setGrowthStage(e.target.value)}
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-ink-primary focus:border-agri-600 focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                  >
                    <option value="">Not specified</option>
                    {GROWTH_STAGE_OPTIONS.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={locationId}
                  className="block text-sm font-medium text-ink-primary"
                >
                  Village / District{' '}
                  <span className="font-normal text-ink-muted">(Optional)</span>
                </label>
                <input
                  id={locationId}
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Sehore, Madhya Pradesh"
                  maxLength={100}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={symptomsId}
                  className="block text-sm font-medium text-ink-primary"
                >
                  Describe Visible Symptoms{' '}
                  <span className="font-normal text-ink-muted">
                    (Required if no photo)
                  </span>
                </label>
                <textarea
                  id={symptomsId}
                  rows={4}
                  value={symptoms}
                  onChange={(e) => {
                    setSymptoms(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Describe colour changes, spots, curling, insects, or wilting..."
                  maxLength={600}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                />

                <div className="space-y-1.5">
                  <p className="text-xs text-ink-muted">
                    Try a sample symptom description:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SYMPTOM_EXAMPLES.map((example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => handleExampleClick(example)}
                        className="rounded-lg border border-border-subtle bg-surface-muted/70 px-2.5 py-1 text-xs text-ink-secondary hover:border-agri-500/50 hover:bg-agri-50 hover:text-forest-900 transition-colors cursor-pointer"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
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

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isAnalysing}
                className="flex-1 sm:flex-none"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isAnalysing ? 'Analysing Crop...' : 'Analyse Crop'}</span>
              </Button>

              {(selectedFile ||
                crop ||
                growthStage ||
                location ||
                symptoms ||
                analysisResult ||
                providerError) && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleReset}
                  disabled={isAnalysing}
                >
                  Reset
                </Button>
              )}
            </div>
          </Card>
        </form>

        {/* Right Column: AI Result, Provider Unavailable, or Guidance */}
        <div className="lg:col-span-5">
          {providerError ? (
            <Card className="border-amber-300 bg-amber-50/70 space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-amber-700" />
                <div className="space-y-1">
                  <p className="font-display text-sm font-semibold text-amber-950">
                    AI Analysis Unavailable
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    {providerError}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void runAiAnalysis()}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry AI Analysis</span>
                </Button>

                {crop && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handlePreviewDemoFallback}
                  >
                    <span>Preview Local Demo Response</span>
                  </Button>
                )}
              </div>
            </Card>
          ) : analysisResult ? (
            <CropAnalysisResult result={analysisResult} onReset={handleReset} />
          ) : (
            <Card className="space-y-4 bg-surface-muted/40">
              <div className="flex items-center gap-2 text-forest-900">
                <Info className="h-4 w-4 text-agri-600 shrink-0" />
                <h3 className="font-display text-base font-semibold">
                  How AI Crop Doctor Works
                </h3>
              </div>

              <p className="text-sm text-ink-secondary leading-relaxed">
                Select your crop and attach a leaf photo or describe symptoms, then
                click <strong className="text-ink-primary">Analyse Crop</strong>.
              </p>

              <ul className="space-y-2.5 text-xs text-ink-secondary">
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    1. Secure Backend Processing
                  </span>
                  <span className="mt-0.5 block">
                    Photos are validated on the FastAPI backend and processed without
                    storing images permanently or exposing API keys.
                  </span>
                </li>
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    2. Advisory With Honest Uncertainty
                  </span>
                  <span className="mt-0.5 block">
                    Observations are separated from possible causes without prescribing
                    unverified chemical dosages.
                  </span>
                </li>
                <li className="rounded-xl bg-surface p-3 border border-border-subtle">
                  <span className="font-semibold text-ink-primary block">
                    3. Expert Confirmation First
                  </span>
                  <span className="mt-0.5 block">
                    Confirm field treatments with a local Krishi Vigyan Kendra (KVK) or
                    agricultural officer.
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
