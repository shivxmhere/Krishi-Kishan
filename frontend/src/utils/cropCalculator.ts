export type LandUnit = 'acre' | 'hectare' | 'bigha';
export type RateAreaUnit = 'acre' | 'hectare';

export type BighaPresetId =
  | 'up_bihar_mp_rajasthan_pucca'
  | 'punjab_haryana_kaccha'
  | 'assam_wb'
  | 'gujarat'
  | 'custom';

export interface BighaPreset {
  id: BighaPresetId;
  acresPerBigha: number | null;
}

export const ACRES_PER_HECTARE = 2.4710538147;

export const BIGHA_PRESETS: BighaPreset[] = [
  { id: 'up_bihar_mp_rajasthan_pucca', acresPerBigha: 0.625 },
  { id: 'punjab_haryana_kaccha', acresPerBigha: 0.25 },
  { id: 'assam_wb', acresPerBigha: 0.3306 },
  { id: 'gujarat', acresPerBigha: 0.4 },
  { id: 'custom', acresPerBigha: null },
];

const STATE_TO_BIGHA_PRESET: Record<string, BighaPresetId> = {
  'uttar pradesh': 'up_bihar_mp_rajasthan_pucca',
  up: 'up_bihar_mp_rajasthan_pucca',
  bihar: 'up_bihar_mp_rajasthan_pucca',
  'madhya pradesh': 'up_bihar_mp_rajasthan_pucca',
  mp: 'up_bihar_mp_rajasthan_pucca',
  rajasthan: 'up_bihar_mp_rajasthan_pucca',
  punjab: 'punjab_haryana_kaccha',
  haryana: 'punjab_haryana_kaccha',
  assam: 'assam_wb',
  'west bengal': 'assam_wb',
  gujarat: 'gujarat',
};

export function inferBighaPresetFromState(
  stateName: string | null | undefined
): BighaPresetId | '' {
  const normalized = (stateName ?? '').trim().toLowerCase();
  if (!normalized) return '';
  return STATE_TO_BIGHA_PRESET[normalized] ?? '';
}

export function resolveAcresPerBigha(
  presetId: BighaPresetId | '',
  customFactor: number | null
): number | null {
  if (!presetId) return null;
  if (presetId === 'custom') {
    if (
      customFactor === null ||
      !Number.isFinite(customFactor) ||
      customFactor <= 0
    ) {
      return null;
    }
    return customFactor;
  }
  const found = BIGHA_PRESETS.find((p) => p.id === presetId);
  return found?.acresPerBigha ?? null;
}

export interface ConvertedArea {
  acres: number;
  hectares: number;
  selectedUnit: LandUnit;
  selectedArea: number;
}

export function convertAreaToCanonical(
  area: number,
  unit: LandUnit,
  acresPerBigha: number | null
): ConvertedArea | null {
  if (!Number.isFinite(area) || area <= 0) return null;

  let acres: number;
  if (unit === 'acre') {
    acres = area;
  } else if (unit === 'hectare') {
    acres = area * ACRES_PER_HECTARE;
  } else {
    if (
      acresPerBigha === null ||
      !Number.isFinite(acresPerBigha) ||
      acresPerBigha <= 0
    ) {
      return null;
    }
    acres = area * acresPerBigha;
  }

  return {
    acres,
    hectares: acres / ACRES_PER_HECTARE,
    selectedUnit: unit,
    selectedArea: area,
  };
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function roundQuantity(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

const INR_CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCalculatorInr(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return INR_CURRENCY_FORMATTER.format(roundCurrency(value));
}

// --- A. Crop Cost Calculator ---

export interface CropCostInput {
  area: ConvertedArea;
  seedCost: number;
  fertilizerCost: number;
  pesticideCost: number;
  labourCost: number;
  irrigationCost: number;
  machineryCost: number;
  transportMiscCost: number;
}

export interface CropCostResult {
  totalCost: number;
  costPerSelectedUnit: number;
  costPerAcre: number;
  costPerHectare: number;
}

export function calculateCropCost(input: CropCostInput): CropCostResult {
  const expenses = [
    input.seedCost,
    input.fertilizerCost,
    input.pesticideCost,
    input.labourCost,
    input.irrigationCost,
    input.machineryCost,
    input.transportMiscCost,
  ];

  for (const val of expenses) {
    if (!Number.isFinite(val) || val < 0) {
      throw new Error('All expense amounts must be zero or positive numbers.');
    }
  }

  const totalCost = roundCurrency(expenses.reduce((sum, v) => sum + v, 0));
  return {
    totalCost,
    costPerSelectedUnit: roundCurrency(totalCost / input.area.selectedArea),
    costPerAcre: roundCurrency(totalCost / input.area.acres),
    costPerHectare: roundCurrency(totalCost / input.area.hectares),
  };
}

// --- B. Seed Requirement Calculator ---

export interface SeedRateReference {
  id: string;
  labelEn: string;
  labelHi: string;
  rateKgPerHectare: number;
  rangeLabel: string;
  source: string;
}

export const SEED_RATE_REFERENCES: SeedRateReference[] = [
  {
    id: 'wheat',
    labelEn: 'Wheat (Timely irrigated)',
    labelHi: 'गेहूँ (समय पर सिंचित)',
    rateKgPerHectare: 100,
    rangeLabel: '100–125 kg/ha',
    source: 'ICAR–IIWBR Package of Practices',
  },
  {
    id: 'rice_transplanted',
    labelEn: 'Paddy / Rice (Transplanted)',
    labelHi: 'धान (रोपाई विधि)',
    rateKgPerHectare: 20,
    rangeLabel: '20–25 kg/ha',
    source: 'ICAR–NRRI Package of Practices',
  },
  {
    id: 'maize',
    labelEn: 'Maize (Kharif / Rabi)',
    labelHi: 'मक्का',
    rateKgPerHectare: 20,
    rangeLabel: '18–20 kg/ha',
    source: 'ICAR–IIMR Package of Practices',
  },
  {
    id: 'mustard',
    labelEn: 'Mustard (Rabi)',
    labelHi: 'सरसों',
    rateKgPerHectare: 5,
    rangeLabel: '4–5 kg/ha',
    source: 'ICAR–DRMR Package of Practices',
  },
  {
    id: 'chickpea',
    labelEn: 'Chickpea / Gram (Desi)',
    labelHi: 'चना (देसी)',
    rateKgPerHectare: 75,
    rangeLabel: '75–80 kg/ha',
    source: 'ICAR–IIPR Package of Practices',
  },
];

export interface SeedRequirementInput {
  area: ConvertedArea;
  rate: number;
  rateUnit: RateAreaUnit;
}

export interface SeedRequirementResult {
  totalSeedKg: number;
  seedKgPerAcre: number;
  seedKgPerHectare: number;
}

export function calculateSeedRequirement(
  input: SeedRequirementInput
): SeedRequirementResult {
  if (!Number.isFinite(input.rate) || input.rate <= 0) {
    throw new Error('Seed rate must be a positive number.');
  }

  const totalSeedKg =
    input.rateUnit === 'acre'
      ? input.area.acres * input.rate
      : input.area.hectares * input.rate;

  return {
    totalSeedKg: roundQuantity(totalSeedKg),
    seedKgPerAcre: roundQuantity(totalSeedKg / input.area.acres),
    seedKgPerHectare: roundQuantity(totalSeedKg / input.area.hectares),
  };
}

// --- C. Fertilizer Requirement Calculator ---

export type FertilizerTypeId = 'urea' | 'dap' | 'mop' | 'ssp' | 'npk' | 'custom';

export interface FertilizerRequirementInput {
  area: ConvertedArea;
  rate: number;
  rateUnit: RateAreaUnit;
}

export interface FertilizerRequirementResult {
  totalKg: number;
  bags50Kg: number;
  kgPerAcre: number;
  kgPerHectare: number;
}

export function calculateFertilizerRequirement(
  input: FertilizerRequirementInput
): FertilizerRequirementResult {
  if (!Number.isFinite(input.rate) || input.rate <= 0) {
    throw new Error('Fertilizer application rate must be a positive number.');
  }

  const totalKg =
    input.rateUnit === 'acre'
      ? input.area.acres * input.rate
      : input.area.hectares * input.rate;

  return {
    totalKg: roundQuantity(totalKg),
    bags50Kg: roundQuantity(totalKg / 50),
    kgPerAcre: roundQuantity(totalKg / input.area.acres),
    kgPerHectare: roundQuantity(totalKg / input.area.hectares),
  };
}

// --- D. Yield Estimator ---

export interface YieldEstimateInput {
  area: ConvertedArea;
  expectedYield: number;
  yieldUnit: RateAreaUnit;
}

export interface YieldEstimateResult {
  totalProductionQuintals: number;
  productionPerAcre: number;
  productionPerHectare: number;
}

export function calculateYieldEstimate(
  input: YieldEstimateInput
): YieldEstimateResult {
  if (!Number.isFinite(input.expectedYield) || input.expectedYield < 0) {
    throw new Error('Expected yield must be zero or positive.');
  }

  const totalProductionQuintals =
    input.yieldUnit === 'acre'
      ? input.area.acres * input.expectedYield
      : input.area.hectares * input.expectedYield;

  return {
    totalProductionQuintals: roundQuantity(totalProductionQuintals),
    productionPerAcre: roundQuantity(
      totalProductionQuintals / input.area.acres
    ),
    productionPerHectare: roundQuantity(
      totalProductionQuintals / input.area.hectares
    ),
  };
}

// --- E. Profit & Revenue Calculator ---

export interface ProfitRevenueInput {
  totalProductionQuintals: number;
  sellingPricePerQuintal: number;
  totalCultivationCost: number;
  areaInAcres: number;
}

export interface ProfitRevenueResult {
  grossRevenue: number;
  totalCultivationCost: number;
  netProfitOrLoss: number;
  isProfit: boolean;
  revenuePerAcre: number;
  profitPerAcre: number;
  breakEvenPricePerQuintal: number | null;
}

export function calculateProfitAndRevenue(
  input: ProfitRevenueInput
): ProfitRevenueResult {
  if (
    !Number.isFinite(input.totalProductionQuintals) ||
    input.totalProductionQuintals < 0 ||
    !Number.isFinite(input.sellingPricePerQuintal) ||
    input.sellingPricePerQuintal < 0 ||
    !Number.isFinite(input.totalCultivationCost) ||
    input.totalCultivationCost < 0 ||
    !Number.isFinite(input.areaInAcres) ||
    input.areaInAcres <= 0
  ) {
    throw new Error('Production, price, and cost must be non-negative and area positive.');
  }

  const grossRevenue = roundCurrency(
    input.totalProductionQuintals * input.sellingPricePerQuintal
  );
  const totalCost = roundCurrency(input.totalCultivationCost);
  const netProfitOrLoss = roundCurrency(grossRevenue - totalCost);

  return {
    grossRevenue,
    totalCultivationCost: totalCost,
    netProfitOrLoss,
    isProfit: netProfitOrLoss >= 0,
    revenuePerAcre: roundCurrency(grossRevenue / input.areaInAcres),
    profitPerAcre: roundCurrency(netProfitOrLoss / input.areaInAcres),
    breakEvenPricePerQuintal:
      input.totalProductionQuintals > 0
        ? roundCurrency(totalCost / input.totalProductionQuintals)
        : null,
  };
}
