export const CROP_OPTIONS = [
  'Wheat',
  'Rice',
  'Maize',
  'Mustard',
  'Chickpea',
  'Tomato',
  'Potato',
  'Other',
] as const;

export type CropOption = (typeof CROP_OPTIONS)[number];

export const GROWTH_STAGE_OPTIONS = [
  'Seedling / Emergence',
  'Vegetative Growth',
  'Flowering / Heading',
  'Grain / Fruit Filling',
  'Maturity / Pre-Harvest',
] as const;

export const SYMPTOM_EXAMPLES = [
  'Yellowing along lower leaf tips',
  'Brown spots on leaves after rain',
  'White powdery coating on upper leaves',
  'Wilting plants despite moist soil',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

export type ImageValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export function validateCropImage(file: File): ImageValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = file.type ? ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase()) : false;

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error:
        'Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty. Please choose a valid crop photo.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Image is too large (${sizeMb} MB). Please upload a photo under 5 MB.`,
    };
  }

  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface CropAnalysisInput {
  crop: CropOption;
  growthStage: string;
  location: string;
  symptoms: string;
  imageFileName: string | null;
}

export interface DemoAnalysisResult {
  bannerLabel: 'DEMO RESULT — NOT AN AI DIAGNOSIS';
  crop: string;
  growthStage: string;
  location: string;
  imageAttached: boolean;
  imageFileName: string | null;
  sampleObservation: string;
  illustrativeCauses: string[];
  preventiveSuggestions: string[];
  expertRecommendation: string;
}

export function buildDemoCropAnalysis(
  input: CropAnalysisInput
): DemoAnalysisResult {
  const normalizedSymptoms = input.symptoms.trim().toLowerCase();
  const stageText = input.growthStage || 'Not specified';
  const locationText = input.location.trim() || 'Not specified';

  let sampleObservation = `Sample review for ${input.crop} (${stageText} stage): `;
  let illustrativeCauses: string[];
  let preventiveSuggestions: string[];

  if (
    normalizedSymptoms.includes('yellow') ||
    normalizedSymptoms.includes('pale')
  ) {
    sampleObservation +=
      'Reported leaf yellowing pattern is commonly tracked for nutrient balance, root-zone aeration, or early moisture stress.';
    illustrativeCauses = [
      'Illustrative possibility: Nitrogen or micronutrient (zinc/iron) deficiency in active growth.',
      'Illustrative possibility: Temporary waterlogging or uneven irrigation affecting root uptake.',
      'Illustrative possibility: Early-stage foliar stress or sap-sucking pest pressure.',
    ];
    preventiveSuggestions = [
      'Check topsoil drainage and avoid standing water around the root zone.',
      'Compare affected patches with healthy rows before applying any top-dressing.',
      'Keep a photo log over 3–4 days to see whether yellowing spreads to newer leaves.',
    ];
  } else if (
    normalizedSymptoms.includes('spot') ||
    normalizedSymptoms.includes('blight') ||
    normalizedSymptoms.includes('rust')
  ) {
    sampleObservation +=
      'Reported leaf spotting or lesion symptoms are typically evaluated for foliar fungal/bacterial activity or humidity-driven stress.';
    illustrativeCauses = [
      'Illustrative possibility: Leaf spot or blight encouraged by prolonged leaf wetness or morning dew.',
      'Illustrative possibility: Dense canopy spacing restricting airflow between plants.',
      'Illustrative possibility: Residue-borne spores from an earlier crop cycle.',
    ];
    preventiveSuggestions = [
      'Avoid overhead irrigation late in the evening so leaves dry before nightfall.',
      'Remove heavily damaged lower leaves carefully if spread is localized.',
      'Inspect neighbouring plants after rain or heavy dew to track progression.',
    ];
  } else if (
    normalizedSymptoms.includes('powder') ||
    normalizedSymptoms.includes('white')
  ) {
    sampleObservation +=
      'Reported whitish surface coating is commonly checked for powdery mildew or surface residue patterns.';
    illustrativeCauses = [
      'Illustrative possibility: Powdery mildew developing under cool nights and dry-to-mild days.',
      'Illustrative possibility: Shaded lower canopy with limited air circulation.',
      'Illustrative possibility: Dust or spray residue on leaf surfaces (non-disease).',
    ];
    preventiveSuggestions = [
      'Inspect both upper and lower leaf surfaces in daylight to confirm whether it wipes off.',
      'Maintain clean field borders and avoid excessive nitrogen top-dressing.',
      'Consult local extension guidance before selecting any targeted spray.',
    ];
  } else if (normalizedSymptoms.includes('wilt')) {
    sampleObservation +=
      'Reported wilting despite adequate moisture is typically checked for root-zone, stem-base, or soil-borne vascular stress.';
    illustrativeCauses = [
      'Illustrative possibility: Root or collar rot triggered by poor drainage or soil compaction.',
      'Illustrative possibility: Soil-borne wilt pressure in warm or uneven moisture conditions.',
      'Illustrative possibility: Root-feeding insect damage below the soil line.',
    ];
    preventiveSuggestions = [
      'Gently inspect the stem base and roots of one affected plant for discoloration.',
      'Improve field drainage channels and avoid over-irrigating affected patches.',
      'Avoid moving soil from wilted patches to healthy plots on tools or footwear.',
    ];
  } else {
    sampleObservation += input.symptoms.trim()
      ? `Recorded farmer description ("${input.symptoms.trim()}") for structured demonstration review.`
      : 'Photo preview attached for demonstration workflow; no symptom text was entered.';
    illustrativeCauses = [
      'Illustrative possibility: Localized moisture, soil fertility, or weather-related crop stress.',
      'Illustrative possibility: Early-stage pest or foliar issue requiring closer inspection of leaf undersides.',
      'Illustrative possibility: Normal stage-specific leaf aging on lower older foliage.',
    ];
    preventiveSuggestions = [
      'Inspect 5–10 plants across different parts of the plot (center and edges) to check spread.',
      'Note recent irrigation, fertilizer, or spray dates alongside field photos.',
      'Ensure clean drainage and balanced field sanitation during active growth.',
    ];
  }

  return {
    bannerLabel: 'DEMO RESULT — NOT AN AI DIAGNOSIS',
    crop: input.crop,
    growthStage: stageText,
    location: locationText,
    imageAttached: Boolean(input.imageFileName),
    imageFileName: input.imageFileName,
    sampleObservation,
    illustrativeCauses,
    preventiveSuggestions,
    expertRecommendation:
      'For confirmed diagnosis and safe treatment dosages, please consult a qualified agricultural officer or your nearest Krishi Vigyan Kendra (KVK) with a fresh plant sample.',
  };
}
