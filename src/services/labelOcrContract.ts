export const LABEL_OCR_ROLES = [
  'Surfactant',
  'Builder',
  'Neutralizer',
  'Chelant',
  'Preservative',
  'Rheology Modifier',
  'Solvent',
  'Fragrance',
  'Colorant',
  'Other',
] as const;

export interface LabelOcrExtraction {
  ingredientName: string | null;
  tradeName: string | null;
  casNumber: string | null;
  activeAssayPercentage: number | null;
  densityGml: number | null;
  pHValue: number | null;
  supplier: string | null;
  lotNumber: string | null;
  inciName: string | null;
  recommendedRole: typeof LABEL_OCR_ROLES[number] | null;
  hazardGHS: string[];
  chemicalFormula: string | null;
  storageConditions: string | null;
  extractedRawText: string | null;
}

const STRING_LIMITS: Record<string, number> = {
  ingredientName: 240,
  tradeName: 160,
  casNumber: 40,
  supplier: 200,
  lotNumber: 120,
  inciName: 200,
  chemicalFormula: 120,
  storageConditions: 500,
  extractedRawText: 4000,
};

function readVisibleString(value: unknown, maxLength: number): string | null | undefined {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || value.length > maxLength) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function readBoundedNumber(value: unknown, min: number, max: number): number | null | undefined {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) return undefined;
  return value;
}

/**
 * Validates the model response as a transcription candidate, not as verified
 * chemical evidence. Missing values remain null; this function never infers
 * chemistry, grade, assay, pH, density, CAS, or hazard classifications.
 */
export function validateLabelOcrExtraction(input: unknown): LabelOcrExtraction | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  const allowedKeys = new Set([
    ...Object.keys(STRING_LIMITS),
    'activeAssayPercentage',
    'densityGml',
    'pHValue',
    'recommendedRole',
    'hazardGHS',
  ]);
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) return null;

  const strings: Record<string, string | null> = {};
  for (const [key, limit] of Object.entries(STRING_LIMITS)) {
    const parsed = readVisibleString(value[key], limit);
    if (parsed === undefined) return null;
    strings[key] = parsed;
  }

  const activeAssayPercentage = readBoundedNumber(value.activeAssayPercentage, 0, 100);
  const densityGml = readBoundedNumber(value.densityGml, 0.000001, 100);
  const pHValue = readBoundedNumber(value.pHValue, 0, 14);
  if (activeAssayPercentage === undefined || densityGml === undefined || pHValue === undefined) return null;

  let recommendedRole: LabelOcrExtraction['recommendedRole'] = null;
  if (value.recommendedRole !== null && value.recommendedRole !== undefined && value.recommendedRole !== '') {
    if (typeof value.recommendedRole !== 'string' ||
      !LABEL_OCR_ROLES.includes(value.recommendedRole as typeof LABEL_OCR_ROLES[number])) return null;
    recommendedRole = value.recommendedRole as LabelOcrExtraction['recommendedRole'];
  }

  let hazardGHS: string[] = [];
  if (value.hazardGHS !== null && value.hazardGHS !== undefined) {
    if (!Array.isArray(value.hazardGHS) || value.hazardGHS.length > 30 ||
      value.hazardGHS.some((item) => typeof item !== 'string' || item.length > 160 || !item.trim())) return null;
    hazardGHS = value.hazardGHS.map((item) => (item as string).trim());
  }

  const result: LabelOcrExtraction = {
    ingredientName: strings.ingredientName,
    tradeName: strings.tradeName,
    casNumber: strings.casNumber,
    activeAssayPercentage,
    densityGml,
    pHValue,
    supplier: strings.supplier,
    lotNumber: strings.lotNumber,
    inciName: strings.inciName,
    recommendedRole,
    hazardGHS,
    chemicalFormula: strings.chemicalFormula,
    storageConditions: strings.storageConditions,
    extractedRawText: strings.extractedRawText,
  };

  const hasExtractedEvidence = Object.entries(result).some(([key, item]) =>
    key === 'hazardGHS' ? (item as string[]).length > 0 : item !== null && item !== undefined
  );
  return hasExtractedEvidence ? result : null;
}
