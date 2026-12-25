import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  Coins,
  FlaskConical,
  Info,
  RotateCcw,
  Sprout,
  TrendingUp,
  Wheat,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import type { RouteId } from '@/types/navigation';
import { cn } from '@/utils/cn';
import {
  BIGHA_PRESETS,
  calculateCropCost,
  calculateFertilizerRequirement,
  calculateProfitAndRevenue,
  calculateSeedRequirement,
  calculateYieldEstimate,
  convertAreaToCanonical,
  formatCalculatorInr,
  inferBighaPresetFromState,
  resolveAcresPerBigha,
  roundQuantity,
  SEED_RATE_REFERENCES,
  type BighaPresetId,
  type CropCostResult,
  type FertilizerRequirementResult,
  type FertilizerTypeId,
  type LandUnit,
  type ProfitRevenueResult,
  type RateAreaUnit,
  type SeedRequirementResult,
  type YieldEstimateResult,
} from '@/utils/cropCalculator';

interface CropCalculatorPageProps {
  onNavigate: (route: RouteId) => void;
}

type CalculatorTab = 'cost' | 'seed' | 'fertilizer' | 'yield' | 'profit';

function parseOptionalNonNegative(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return 0;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function parsePositive(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function CropCalculatorPage({ onNavigate }: CropCalculatorPageProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();

  const cropNameId = useId();
  const landAreaId = useId();
  const landUnitId = useId();
  const bighaPresetId = useId();
  const bighaCustomId = useId();

  const [activeTab, setActiveTab] = useState<CalculatorTab>('cost');

  // Shared land setup
  const [cropName, setCropName] = useState('');
  const [landAreaRaw, setLandAreaRaw] = useState('1');
  const [landUnit, setLandUnit] = useState<LandUnit>('acre');
  const [bighaPreset, setBighaPreset] = useState<BighaPresetId | ''>(() =>
    inferBighaPresetFromState(farmer?.state)
  );
  const [customAcresPerBighaRaw, setCustomAcresPerBighaRaw] = useState('');

  useEffect(() => {
    if (!bighaPreset && farmer?.state) {
      const inferred = inferBighaPresetFromState(farmer.state);
      if (inferred) setBighaPreset(inferred);
    }
  }, [farmer?.state, bighaPreset]);

  const customFactor = useMemo(
    () => parsePositive(customAcresPerBighaRaw),
    [customAcresPerBighaRaw]
  );

  const acresPerBigha = useMemo(
    () => resolveAcresPerBigha(bighaPreset, customFactor),
    [bighaPreset, customFactor]
  );

  const parsedArea = useMemo(() => parsePositive(landAreaRaw), [landAreaRaw]);

  const canonicalArea = useMemo(() => {
    if (parsedArea === null) return null;
    return convertAreaToCanonical(parsedArea, landUnit, acresPerBigha);
  }, [parsedArea, landUnit, acresPerBigha]);

  const getLandValidationError = (): string | null => {
    if (parsedArea === null) return t('calc.err.positiveArea');
    if (landUnit === 'bigha' && acresPerBigha === null) {
      return t('calc.err.bighaConfirm');
    }
    return null;
  };

  const selectedUnitLabel =
    landUnit === 'acre'
      ? t('calc.unitAcre')
      : landUnit === 'hectare'
        ? t('calc.unitHectare')
        : t('calc.unitBigha');

  // A. Crop Cost state
  const [seedCostRaw, setSeedCostRaw] = useState('');
  const [fertilizerCostRaw, setFertilizerCostRaw] = useState('');
  const [pesticideCostRaw, setPesticideCostRaw] = useState('');
  const [labourCostRaw, setLabourCostRaw] = useState('');
  const [irrigationCostRaw, setIrrigationCostRaw] = useState('');
  const [machineryCostRaw, setMachineryCostRaw] = useState('');
  const [transportMiscCostRaw, setTransportMiscCostRaw] = useState('');
  const [costError, setCostError] = useState<string | null>(null);
  const [costResult, setCostResult] = useState<CropCostResult | null>(null);

  // B. Seed Requirement state
  const [seedRefId, setSeedRefId] = useState('');
  const [seedRateRaw, setSeedRateRaw] = useState('');
  const [seedRateUnit, setSeedRateUnit] = useState<RateAreaUnit>('hectare');
  const [seedError, setSeedError] = useState<string | null>(null);
  const [seedResult, setSeedResult] = useState<SeedRequirementResult | null>(null);

  // C. Fertilizer Requirement state
  const [fertType, setFertType] = useState<FertilizerTypeId>('urea');
  const [fertRateRaw, setFertRateRaw] = useState('');
  const [fertRateUnit, setFertRateUnit] = useState<RateAreaUnit>('acre');
  const [fertError, setFertError] = useState<string | null>(null);
  const [fertResult, setFertResult] = useState<FertilizerRequirementResult | null>(null);

  // D. Yield Estimator state
  const [expectedYieldRaw, setExpectedYieldRaw] = useState('');
  const [yieldUnit, setYieldUnit] = useState<RateAreaUnit>('acre');
  const [yieldError, setYieldError] = useState<string | null>(null);
  const [yieldResult, setYieldResult] = useState<YieldEstimateResult | null>(null);

  // E. Profit & Revenue state
  const [profitProdRaw, setProfitProdRaw] = useState('');
  const [sellingPriceRaw, setSellingPriceRaw] = useState('');
  const [profitCostRaw, setProfitCostRaw] = useState('');
  const [profitError, setProfitError] = useState<string | null>(null);
  const [profitResult, setProfitResult] = useState<ProfitRevenueResult | null>(null);

  const selectedSeedRef = useMemo(
    () => SEED_RATE_REFERENCES.find((r) => r.id === seedRefId) ?? null,
    [seedRefId]
  );

  // Handlers
  const handleCalculateCost = (e: React.FormEvent) => {
    e.preventDefault();
    const landErr = getLandValidationError();
    if (landErr || !canonicalArea) {
      setCostError(landErr ?? t('calc.err.positiveArea'));
      setCostResult(null);
      return;
    }

    const seedCost = parseOptionalNonNegative(seedCostRaw);
    const fertilizerCost = parseOptionalNonNegative(fertilizerCostRaw);
    const pesticideCost = parseOptionalNonNegative(pesticideCostRaw);
    const labourCost = parseOptionalNonNegative(labourCostRaw);
    const irrigationCost = parseOptionalNonNegative(irrigationCostRaw);
    const machineryCost = parseOptionalNonNegative(machineryCostRaw);
    const transportMiscCost = parseOptionalNonNegative(transportMiscCostRaw);

    if (
      seedCost === null ||
      fertilizerCost === null ||
      pesticideCost === null ||
      labourCost === null ||
      irrigationCost === null ||
      machineryCost === null ||
      transportMiscCost === null
    ) {
      setCostError(t('calc.err.nonNegative'));
      setCostResult(null);
      return;
    }

    setCostError(null);
    const result = calculateCropCost({
      area: canonicalArea,
      seedCost,
      fertilizerCost,
      pesticideCost,
      labourCost,
      irrigationCost,
      machineryCost,
      transportMiscCost,
    });
    setCostResult(result);
  };

  const handleResetCost = () => {
    setSeedCostRaw('');
    setFertilizerCostRaw('');
    setPesticideCostRaw('');
    setLabourCostRaw('');
    setIrrigationCostRaw('');
    setMachineryCostRaw('');
    setTransportMiscCostRaw('');
    setCostError(null);
    setCostResult(null);
  };

  const handleSeedRefChange = (nextId: string) => {
    setSeedRefId(nextId);
    setSeedError(null);
    const found = SEED_RATE_REFERENCES.find((r) => r.id === nextId);
    if (found) {
      setSeedRateUnit('hectare');
      setSeedRateRaw(String(found.rateKgPerHectare));
      if (!cropName.trim()) {
        setCropName(language === 'hi' ? found.labelHi : found.labelEn);
      }
    }
  };

  const handleCalculateSeed = (e: React.FormEvent) => {
    e.preventDefault();
    const landErr = getLandValidationError();
    if (landErr || !canonicalArea) {
      setSeedError(landErr ?? t('calc.err.positiveArea'));
      setSeedResult(null);
      return;
    }

    const rate = parsePositive(seedRateRaw);
    if (rate === null) {
      setSeedError(t('calc.err.positiveRate'));
      setSeedResult(null);
      return;
    }

    setSeedError(null);
    setSeedResult(
      calculateSeedRequirement({
        area: canonicalArea,
        rate,
        rateUnit: seedRateUnit,
      })
    );
  };

  const handleResetSeed = () => {
    setSeedRefId('');
    setSeedRateRaw('');
    setSeedError(null);
    setSeedResult(null);
  };

  const handleCalculateFertilizer = (e: React.FormEvent) => {
    e.preventDefault();
    const landErr = getLandValidationError();
    if (landErr || !canonicalArea) {
      setFertError(landErr ?? t('calc.err.positiveArea'));
      setFertResult(null);
      return;
    }

    const rate = parsePositive(fertRateRaw);
    if (rate === null) {
      setFertError(t('calc.err.positiveRate'));
      setFertResult(null);
      return;
    }

    setFertError(null);
    setFertResult(
      calculateFertilizerRequirement({
        area: canonicalArea,
        rate,
        rateUnit: fertRateUnit,
      })
    );
  };

  const handleResetFertilizer = () => {
    setFertType('urea');
    setFertRateRaw('');
    setFertError(null);
    setFertResult(null);
  };

  const handleCalculateYield = (e: React.FormEvent) => {
    e.preventDefault();
    const landErr = getLandValidationError();
    if (landErr || !canonicalArea) {
      setYieldError(landErr ?? t('calc.err.positiveArea'));
      setYieldResult(null);
      return;
    }

    const rate = parseOptionalNonNegative(expectedYieldRaw);
    if (rate === null || expectedYieldRaw.trim() === '') {
      setYieldError(t('calc.err.nonNegative'));
      setYieldResult(null);
      return;
    }

    setYieldError(null);
    setYieldResult(
      calculateYieldEstimate({
        area: canonicalArea,
        expectedYield: rate,
        yieldUnit,
      })
    );
  };

  const handleResetYield = () => {
    setExpectedYieldRaw('');
    setYieldError(null);
    setYieldResult(null);
  };

  const handleCalculateProfit = (e: React.FormEvent) => {
    e.preventDefault();
    const landErr = getLandValidationError();
    if (landErr || !canonicalArea) {
      setProfitError(landErr ?? t('calc.err.positiveArea'));
      setProfitResult(null);
      return;
    }

    const totalProductionQuintals = parseOptionalNonNegative(profitProdRaw);
    const sellingPricePerQuintal = parseOptionalNonNegative(sellingPriceRaw);
    const totalCultivationCost = parseOptionalNonNegative(profitCostRaw);

    if (
      totalProductionQuintals === null ||
      sellingPricePerQuintal === null ||
      totalCultivationCost === null ||
      profitProdRaw.trim() === '' ||
      sellingPriceRaw.trim() === ''
    ) {
      setProfitError(t('calc.err.nonNegativeProd'));
      setProfitResult(null);
      return;
    }

    setProfitError(null);
    setProfitResult(
      calculateProfitAndRevenue({
        totalProductionQuintals,
        sellingPricePerQuintal,
        totalCultivationCost,
        areaInAcres: canonicalArea.acres,
      })
    );
  };

  const handleResetProfit = () => {
    setProfitProdRaw('');
    setSellingPriceRaw('');
    setProfitCostRaw('');
    setProfitError(null);
    setProfitResult(null);
  };

  const tabs: Array<{
    id: CalculatorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'cost', label: t('calc.tab.cost'), icon: Coins },
    { id: 'seed', label: t('calc.tab.seed'), icon: Sprout },
    { id: 'fertilizer', label: t('calc.tab.fertilizer'), icon: FlaskConical },
    { id: 'yield', label: t('calc.tab.yield'), icon: Wheat },
    { id: 'profit', label: t('calc.tab.profit'), icon: TrendingUp },
  ];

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

        <Badge tone="success">{t('calc.badgeOffline')}</Badge>
      </div>

      {/* Introduction */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Calculator className="h-4 w-4" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
              {t('calc.title')}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {t('calc.intro')}
          </p>
        </div>
      </Card>

      {/* Shared Land Area & Unit Configuration */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-ink-primary">
            {t('calc.landSectionTitle')}
          </h3>
          {canonicalArea && (
            <Badge tone="neutral">
              {t('calc.bighaSummary', {
                acres: roundQuantity(canonicalArea.acres),
                hectares: roundQuantity(canonicalArea.hectares),
              })}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="space-y-1">
            <label
              htmlFor={cropNameId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('calc.cropName')}
            </label>
            <input
              id={cropNameId}
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder={t('calc.cropPlaceholder')}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={landAreaId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('calc.landArea')} <span className="text-red-600">*</span>
            </label>
            <input
              id={landAreaId}
              type="number"
              step="any"
              min="0.01"
              value={landAreaRaw}
              onChange={(e) => setLandAreaRaw(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={landUnitId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('calc.landUnit')}
            </label>
            <select
              id={landUnitId}
              value={landUnit}
              onChange={(e) => setLandUnit(e.target.value as LandUnit)}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
            >
              <option value="acre">{t('calc.unitAcre')}</option>
              <option value="hectare">{t('calc.unitHectare')}</option>
              <option value="bigha">{t('calc.unitBigha')}</option>
            </select>
          </div>
        </div>

        {/* Explicit Regional Bigha Configuration */}
        {landUnit === 'bigha' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
            <div className="flex items-start gap-2 text-xs text-amber-950">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <span>{t('calc.bighaNotice')}</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor={bighaPresetId}
                  className="block text-xs font-medium text-ink-primary"
                >
                  {t('calc.bighaRegionLabel')} <span className="text-red-600">*</span>
                </label>
                <select
                  id={bighaPresetId}
                  value={bighaPreset}
                  onChange={(e) => setBighaPreset(e.target.value as BighaPresetId | '')}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:outline-none"
                >
                  <option value="">{t('calc.bighaSelectPlaceholder')}</option>
                  {BIGHA_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {t(`calc.bighaPreset.${preset.id}`)}
                    </option>
                  ))}
                </select>
              </div>

              {bighaPreset === 'custom' && (
                <div className="space-y-1">
                  <label
                    htmlFor={bighaCustomId}
                    className="block text-xs font-medium text-ink-primary"
                  >
                    {t('calc.bighaFactorLabel')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id={bighaCustomId}
                    type="number"
                    step="any"
                    min="0.01"
                    value={customAcresPerBighaRaw}
                    onChange={(e) => setCustomAcresPerBighaRaw(e.target.value)}
                    placeholder="0.5"
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Calculator Tabs */}
      <div
        role="tablist"
        aria-label={t('calc.title')}
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                active
                  ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                  : 'border-border-subtle bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* A. Crop Cost Calculator */}
      {activeTab === 'cost' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.cost')}
            </h3>

            <form onSubmit={handleCalculateCost} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {[
                  { label: t('calc.cost.seed'), val: seedCostRaw, set: setSeedCostRaw },
                  { label: t('calc.cost.fertilizer'), val: fertilizerCostRaw, set: setFertilizerCostRaw },
                  { label: t('calc.cost.pesticide'), val: pesticideCostRaw, set: setPesticideCostRaw },
                  { label: t('calc.cost.labour'), val: labourCostRaw, set: setLabourCostRaw },
                  { label: t('calc.cost.irrigation'), val: irrigationCostRaw, set: setIrrigationCostRaw },
                  { label: t('calc.cost.machinery'), val: machineryCostRaw, set: setMachineryCostRaw },
                  { label: t('calc.cost.transportMisc'), val: transportMiscCostRaw, set: setTransportMiscCostRaw },
                ].map((field) => (
                  <div key={field.label} className="space-y-1">
                    <label className="block text-xs font-medium text-ink-primary">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={field.val}
                      onChange={(e) => field.set(e.target.value)}
                      placeholder="0"
                      className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {costError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{costError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md">
                  <Calculator className="h-4 w-4" />
                  <span>{t('calc.calculateBtn')}</span>
                </Button>
                <Button type="button" variant="outline" size="md" onClick={handleResetCost}>
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('calc.resetBtn')}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 space-y-4 bg-surface-muted/40">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.cost.total')}
            </h3>

            {costResult ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 p-4">
                  <p className="text-xs text-forest-900">{t('calc.cost.total')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950">
                    {formatCalculatorInr(costResult.totalCost)}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between">
                    <span className="text-xs text-ink-secondary">
                      {t('calc.cost.perSelected', { unit: selectedUnitLabel })}
                    </span>
                    <span className="font-display text-sm font-bold text-ink-primary">
                      {formatCalculatorInr(costResult.costPerSelectedUnit)} / {selectedUnitLabel}
                    </span>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between">
                    <span className="text-xs text-ink-secondary">{t('calc.cost.perAcre')}</span>
                    <span className="font-display text-sm font-bold text-ink-primary">
                      {formatCalculatorInr(costResult.costPerAcre)} / {t('calc.unitAcre')}
                    </span>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between">
                    <span className="text-xs text-ink-secondary">{t('calc.cost.perHectare')}</span>
                    <span className="font-display text-sm font-bold text-ink-primary">
                      {formatCalculatorInr(costResult.costPerHectare)} / {t('calc.unitHectare')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary leading-relaxed">
                {t('calc.disclaimer')}
              </p>
            )}
          </Card>
        </div>
      )}

      {/* B. Seed Requirement Calculator */}
      {activeTab === 'seed' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.seed')}
            </h3>

            <form onSubmit={handleCalculateSeed} noValidate className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-primary">
                  {t('calc.seed.selectRef')}
                </label>
                <select
                  value={seedRefId}
                  onChange={(e) => handleSeedRefChange(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                >
                  <option value="">{t('calc.seed.customCrop')}</option>
                  {SEED_RATE_REFERENCES.map((ref) => (
                    <option key={ref.id} value={ref.id}>
                      {language === 'hi' ? ref.labelHi : ref.labelEn} ({ref.rangeLabel})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSeedRef && (
                <div className="flex items-start gap-2 rounded-xl border border-agri-500/30 bg-agri-50/60 p-3 text-xs text-forest-900">
                  <Info className="h-4 w-4 mt-0.5 shrink-0 text-agri-600" />
                  <span>
                    {t('calc.seed.sourceNote', {
                      range: selectedSeedRef.rangeLabel,
                      source: selectedSeedRef.source,
                    })}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.seed.rateLabel')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    value={seedRateRaw}
                    onChange={(e) => setSeedRateRaw(e.target.value)}
                    placeholder="40"
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.seed.rateUnit')}
                  </label>
                  <select
                    value={seedRateUnit}
                    onChange={(e) => setSeedRateUnit(e.target.value as RateAreaUnit)}
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  >
                    <option value="acre">{t('calc.seed.kgPerAcre')}</option>
                    <option value="hectare">{t('calc.seed.kgPerHectare')}</option>
                  </select>
                </div>
              </div>

              {seedError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{seedError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md">
                  <Calculator className="h-4 w-4" />
                  <span>{t('calc.calculateBtn')}</span>
                </Button>
                <Button type="button" variant="outline" size="md" onClick={handleResetSeed}>
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('calc.resetBtn')}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 space-y-4 bg-surface-muted/40">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.seed.totalRequired')}
            </h3>

            {seedResult ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 p-4">
                  <p className="text-xs text-forest-900">{t('calc.seed.totalRequired')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950">
                    {seedResult.totalSeedKg} kg
                  </p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.seed.perAcre')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {seedResult.seedKgPerAcre} {t('calc.seed.kgPerAcre')}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.seed.perHectare')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {seedResult.seedKgPerHectare} {t('calc.seed.kgPerHectare')}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary leading-relaxed">
                {t('calc.disclaimer')}
              </p>
            )}
          </Card>
        </div>
      )}

      {/* C. Fertilizer Requirement Calculator */}
      {activeTab === 'fertilizer' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.fertilizer')}
            </h3>

            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <span>{t('calc.fert.disclaimer')}</span>
            </div>

            <form onSubmit={handleCalculateFertilizer} noValidate className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-primary">
                  {t('calc.fert.typeLabel')}
                </label>
                <select
                  value={fertType}
                  onChange={(e) => setFertType(e.target.value as FertilizerTypeId)}
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                >
                  <option value="urea">{t('calc.fert.urea')}</option>
                  <option value="dap">{t('calc.fert.dap')}</option>
                  <option value="mop">{t('calc.fert.mop')}</option>
                  <option value="ssp">{t('calc.fert.ssp')}</option>
                  <option value="npk">{t('calc.fert.npk')}</option>
                  <option value="custom">{t('calc.fert.custom')}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.fert.rateLabel')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    value={fertRateRaw}
                    onChange={(e) => setFertRateRaw(e.target.value)}
                    placeholder="50"
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.seed.rateUnit')}
                  </label>
                  <select
                    value={fertRateUnit}
                    onChange={(e) => setFertRateUnit(e.target.value as RateAreaUnit)}
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  >
                    <option value="acre">{t('calc.seed.kgPerAcre')}</option>
                    <option value="hectare">{t('calc.seed.kgPerHectare')}</option>
                  </select>
                </div>
              </div>

              {fertError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{fertError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md">
                  <Calculator className="h-4 w-4" />
                  <span>{t('calc.calculateBtn')}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleResetFertilizer}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('calc.resetBtn')}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 space-y-4 bg-surface-muted/40">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.fert.totalRequired')}
            </h3>

            {fertResult ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 p-4">
                  <p className="text-xs text-forest-900">{t('calc.fert.totalRequired')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950">
                    {fertResult.totalKg} kg
                  </p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.fert.bags50')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {fertResult.bags50Kg}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary leading-relaxed">
                {t('calc.fert.disclaimer')}
              </p>
            )}
          </Card>
        </div>
      )}

      {/* D. Yield Estimator */}
      {activeTab === 'yield' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.yield')}
            </h3>

            <form onSubmit={handleCalculateYield} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.yield.rateLabel')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={expectedYieldRaw}
                    onChange={(e) => setExpectedYieldRaw(e.target.value)}
                    placeholder="18"
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.seed.rateUnit')}
                  </label>
                  <select
                    value={yieldUnit}
                    onChange={(e) => setYieldUnit(e.target.value as RateAreaUnit)}
                    className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                  >
                    <option value="acre">{t('calc.yield.qtlPerAcre')}</option>
                    <option value="hectare">{t('calc.yield.qtlPerHectare')}</option>
                  </select>
                </div>
              </div>

              {yieldError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{yieldError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md">
                  <Calculator className="h-4 w-4" />
                  <span>{t('calc.calculateBtn')}</span>
                </Button>
                <Button type="button" variant="outline" size="md" onClick={handleResetYield}>
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('calc.resetBtn')}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 space-y-4 bg-surface-muted/40">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.yield.totalProd')}
            </h3>

            {yieldResult ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-agri-500/30 bg-agri-50/70 p-4">
                  <p className="text-xs text-forest-900">{t('calc.yield.totalProd')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950">
                    {yieldResult.totalProductionQuintals} qtl
                  </p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.yield.perAcre')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {yieldResult.productionPerAcre} {t('calc.yield.qtlPerAcre')}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.yield.perHectare')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {yieldResult.productionPerHectare} {t('calc.yield.qtlPerHectare')}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary leading-relaxed">
                {t('calc.disclaimer')}
              </p>
            )}
          </Card>
        </div>
      )}

      {/* E. Profit & Revenue Calculator */}
      {activeTab === 'profit' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <Card className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.profit')}
            </h3>

            <form onSubmit={handleCalculateProfit} noValidate className="space-y-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.profit.totalProd')} <span className="text-red-600">*</span>
                  </label>
                  {yieldResult && (
                    <button
                      type="button"
                      onClick={() =>
                        setProfitProdRaw(String(yieldResult.totalProductionQuintals))
                      }
                      className="text-[11px] font-semibold text-forest-800 hover:underline cursor-pointer"
                    >
                      {t('calc.profit.useYieldFromTab', {
                        qty: yieldResult.totalProductionQuintals,
                      })}
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={profitProdRaw}
                  onChange={(e) => setProfitProdRaw(e.target.value)}
                  placeholder="20"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-primary">
                  {t('calc.profit.sellingPrice')} <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={sellingPriceRaw}
                  onChange={(e) => setSellingPriceRaw(e.target.value)}
                  placeholder="2400"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-ink-primary">
                    {t('calc.profit.totalCost')}
                  </label>
                  {costResult && (
                    <button
                      type="button"
                      onClick={() => setProfitCostRaw(String(costResult.totalCost))}
                      className="text-[11px] font-semibold text-forest-800 hover:underline cursor-pointer"
                    >
                      {t('calc.profit.useCostFromTab', {
                        amount: formatCalculatorInr(costResult.totalCost),
                      })}
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={profitCostRaw}
                  onChange={(e) => setProfitCostRaw(e.target.value)}
                  placeholder="18000"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
              </div>

              {profitError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{profitError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md">
                  <Calculator className="h-4 w-4" />
                  <span>{t('calc.calculateBtn')}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleResetProfit}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('calc.resetBtn')}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 space-y-4 bg-surface-muted/40">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('calc.tab.profit')}
            </h3>

            {profitResult ? (
              <div className="space-y-2.5">
                <div
                  className={cn(
                    'rounded-xl border p-4',
                    profitResult.isProfit
                      ? 'border-agri-500/30 bg-agri-50/70'
                      : 'border-red-200 bg-red-50/70'
                  )}
                >
                  <p className="text-xs font-medium text-ink-secondary">
                    {profitResult.isProfit
                      ? t('calc.profit.netProfit')
                      : t('calc.profit.netLoss')}
                  </p>
                  <p
                    className={cn(
                      'mt-1 font-display text-2xl font-bold',
                      profitResult.isProfit ? 'text-forest-950' : 'text-red-800'
                    )}
                  >
                    {formatCalculatorInr(Math.abs(profitResult.netProfitOrLoss))}
                  </p>
                </div>

                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.profit.grossRevenue')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {formatCalculatorInr(profitResult.grossRevenue)}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.profit.totalExpenditure')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {formatCalculatorInr(profitResult.totalCultivationCost)}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.profit.revenuePerAcre')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {formatCalculatorInr(profitResult.revenuePerAcre)} / {t('calc.unitAcre')}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.profit.profitPerAcre')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {formatCalculatorInr(profitResult.profitPerAcre)} / {t('calc.unitAcre')}
                  </span>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{t('calc.profit.breakEven')}</span>
                  <span className="font-display font-bold text-ink-primary">
                    {profitResult.breakEvenPricePerQuintal !== null
                      ? `${formatCalculatorInr(profitResult.breakEvenPricePerQuintal)} / qtl`
                      : t('calc.profit.breakEvenZero')}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-secondary leading-relaxed">
                {t('calc.disclaimer')}
              </p>
            )}
          </Card>
        </div>
      )}

      <p className="text-[11px] text-ink-muted px-1">{t('calc.disclaimer')}</p>
    </div>
  );
}
