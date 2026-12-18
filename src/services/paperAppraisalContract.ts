export const PAPER_APPRAISAL_DIMENSIONS = [
  { id: 'material_identity_and_scope', weight: 15, critical: true },
  { id: 'study_design', weight: 15, critical: true },
  { id: 'methods_and_conditions', weight: 15, critical: true },
  { id: 'data_completeness', weight: 15, critical: true },
  { id: 'analysis_and_statistics', weight: 15, critical: true },
  { id: 'results_traceability', weight: 10, critical: true },
  { id: 'limitations_and_bias', weight: 10, critical: false },
  { id: 'reproducibility', weight: 5, critical: false }
] as const;

export type PaperAppraisalDimensionId = typeof PAPER_APPRAISAL_DIMENSIONS[number]['id'];

export interface PaperAppraisalDimensionInput {
  score: number | null;
  rationale: string;
  evidenceRefs: string[];
  gaps: string[];
}

export interface PaperAppraisalInput {
  title: string;
  doi: string | null;
  publicationYear: number | null;
  materialScope: string;
  studyType: 'EXPERIMENTAL' | 'REVIEW' | 'MODELLING' | 'STANDARD' | 'PATENT' | 'OTHER';
  dimensions: Record<PaperAppraisalDimensionId, PaperAppraisalDimensionInput>;
  conflictsOfInterest: string | null;
  fundingDisclosure: string | null;
  rightsStatus: 'OPEN_LICENSE_VERIFIED' | 'ACCESS_ONLY' | 'REVIEW_PENDING' | 'RESTRICTED' | 'UNKNOWN';
  reviewerVersion: string;
}

export interface PaperAppraisalResult {
  status: 'APPRAISAL_CANDIDATE_NOT_SOURCE_VERIFIED';
  score: number | null;
  scoreScale: 'WEIGHTED_METHOD_QUALITY_SCREEN_0_TO_100';
  completenessPercent: number;
  dimensions: Record<PaperAppraisalDimensionId, PaperAppraisalDimensionInput>;
  blockers: string[];
  rightsStatus: 'OPEN_LICENSE_VERIFIED' | 'ACCESS_ONLY' | 'REVIEW_PENDING' | 'RESTRICTED' | 'UNKNOWN';
  disclosures: {
    sourceIdentityVerified: false;
    sourceContentVerified: false;
    rightsCleared: boolean;
    laboratoryValidation: false;
  };
}

const MAX_TEXT = 1200;
const MAX_REFS = 12;
const MAX_GAPS = 12;
const DIMENSION_IDS = PAPER_APPRAISAL_DIMENSIONS.map((d) => d.id);
const ALLOWED_TOP_LEVEL = new Set([
  'title', 'doi', 'publicationYear', 'materialScope', 'studyType',
  'dimensions', 'conflictsOfInterest', 'fundingDisclosure', 'rightsStatus',
  'reviewerVersion'
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function boundedString(value: unknown, max = MAX_TEXT): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function cleanOptionalText(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== 'string' || value.length > MAX_TEXT) return undefined;
  return value.trim() || null;
}

/**
 * Validates an appraisal record and computes a transparent weighted method-quality
 * screen. This score is not paper truth, evidence authenticity, ingredient efficacy,
 * safety, formula performance, or laboratory validation.
 */
export function validatePaperAppraisal(input: unknown): PaperAppraisalResult | null {
  if (!isPlainRecord(input)) return null;
  if (Object.keys(input).some((key) => !ALLOWED_TOP_LEVEL.has(key))) return null;
  if (!boundedString(input.title, 500) || !boundedString(input.materialScope, 500) ||
      !boundedString(input.reviewerVersion, 100)) return null;

  const studyTypes = ['EXPERIMENTAL', 'REVIEW', 'MODELLING', 'STANDARD', 'PATENT', 'OTHER'];
  const rightsStatuses = ['OPEN_LICENSE_VERIFIED', 'ACCESS_ONLY', 'REVIEW_PENDING', 'RESTRICTED', 'UNKNOWN'];
  if (!studyTypes.includes(String(input.studyType)) || !rightsStatuses.includes(String(input.rightsStatus))) return null;
  if (input.doi !== null && (!boundedString(input.doi, 200) || !/^10\.\d{4,9}\//.test(input.doi))) return null;
  if (input.publicationYear !== null &&
      (!Number.isInteger(input.publicationYear) || (input.publicationYear as number) < 1600 ||
       (input.publicationYear as number) > new Date().getUTCFullYear() + 1)) return null;

  const conflictsOfInterest = cleanOptionalText(input.conflictsOfInterest);
  const fundingDisclosure = cleanOptionalText(input.fundingDisclosure);
  if (conflictsOfInterest === undefined || fundingDisclosure === undefined) return null;
  if (!isPlainRecord(input.dimensions)) return null;
  const dimensionsInput = input.dimensions;
  if (Object.keys(dimensionsInput).length !== DIMENSION_IDS.length ||
      DIMENSION_IDS.some((id) => !(id in dimensionsInput))) return null;

  const dimensions = {} as Record<PaperAppraisalDimensionId, PaperAppraisalDimensionInput>;
  const blockers: string[] = [];
  let weighted = 0;
  let ratedWeight = 0;
  let completeCount = 0;

  for (const definition of PAPER_APPRAISAL_DIMENSIONS) {
    const raw = dimensionsInput[definition.id];
    if (!isPlainRecord(raw) ||
        Object.keys(raw).some((key) => !['score', 'rationale', 'evidenceRefs', 'gaps'].includes(key)) ||
        !(raw.score === null || (Number.isInteger(raw.score) && (raw.score as number) >= 0 && (raw.score as number) <= 4)) ||
        !boundedString(raw.rationale) ||
        !Array.isArray(raw.evidenceRefs) || raw.evidenceRefs.length > MAX_REFS ||
        raw.evidenceRefs.some((ref) => !boundedString(ref, 200)) ||
        !Array.isArray(raw.gaps) || raw.gaps.length > MAX_GAPS ||
        raw.gaps.some((gap) => !boundedString(gap, 500))) return null;

    const score = raw.score as number | null;
    const evidenceRefs = [...new Set(raw.evidenceRefs as string[])];
    const gaps = [...(raw.gaps as string[])];
    dimensions[definition.id] = {
      score,
      rationale: raw.rationale.trim(),
      evidenceRefs,
      gaps
    };

    if (score !== null && evidenceRefs.length > 0) {
      weighted += (score / 4) * definition.weight;
      ratedWeight += definition.weight;
      completeCount++;
    } else {
      blockers.push(`${definition.id}: score or evidence reference missing.`);
      if (definition.critical) blockers.push(`${definition.id}: critical appraisal dimension incomplete.`);
    }
    if (gaps.length > 0) blockers.push(`${definition.id}: ${gaps.length} documented gap(s).`);
  }

  const criticalIncomplete = PAPER_APPRAISAL_DIMENSIONS.some((d) =>
    d.critical && (dimensions[d.id].score === null || dimensions[d.id].evidenceRefs.length === 0)
  );
  const allRated = ratedWeight === 100;
  const score = allRated && !criticalIncomplete
    ? Math.round(weighted * 100) / 100
    : null;
  const completenessPercent = Math.round((completeCount / PAPER_APPRAISAL_DIMENSIONS.length) * 100);

  return {
    status: 'APPRAISAL_CANDIDATE_NOT_SOURCE_VERIFIED',
    score,
    scoreScale: 'WEIGHTED_METHOD_QUALITY_SCREEN_0_TO_100',
    completenessPercent,
    dimensions,
    blockers,
    rightsStatus: input.rightsStatus as PaperAppraisalResult['rightsStatus'],
    disclosures: {
      sourceIdentityVerified: false,
      sourceContentVerified: false,
      rightsCleared: false,
      laboratoryValidation: false
    }
  };
}


export type ApplicabilityMatch = 'MATCH' | 'PARTIAL' | 'MISMATCH' | 'UNKNOWN';

export interface PaperApplicabilityInput {
  paperIngredientIdentity: string | null;
  targetIngredientIdentity: string;
  paperCommercialGrade: string | null;
  targetCommercialGrade: string | null;
  paperApplication: string | null;
  targetApplication: string;
  paperMatrix: string | null;
  targetMatrix: string;
  paperWaterHardnessPpm: number | null;
  targetWaterHardnessPpm: number | null;
  paperPh: number | null;
  targetPh: number | null;
  paperTemperatureC: number | null;
  targetTemperatureC: number | null;
  evidenceRefs: string[];
}

export interface PaperApplicabilityResult {
  status: 'APPLICABILITY_SCREEN_ONLY';
  overall: 'DIRECTLY_RELEVANT' | 'CONDITIONALLY_RELEVANT' | 'NOT_ESTABLISHED';
  dimensions: Record<string, ApplicabilityMatch>;
  blockers: string[];
  disclosures: {
    chemicalIdentityVerified: false;
    performanceTransferValidated: false;
    laboratoryValidation: false;
  };
}

function normalizeComparableText(value: string | null): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function compareText(paper: string | null, target: string): ApplicabilityMatch {
  const p = normalizeComparableText(paper);
  const t = normalizeComparableText(target);
  if (!p) return 'UNKNOWN';
  return p === t ? 'MATCH' : 'MISMATCH';
}

function compareNumeric(
  paper: number | null,
  target: number | null,
  tolerance: number
): ApplicabilityMatch {
  if (paper === null || target === null || !Number.isFinite(paper) || !Number.isFinite(target)) return 'UNKNOWN';
  return Math.abs(paper - target) <= tolerance ? 'MATCH' : 'PARTIAL';
}

/**
 * Screens whether a paper's stated test context resembles the target ingredient
 * use case. It deliberately does not infer equivalence or predict performance.
 * Numeric tolerances are screening bands, not validated scientific equivalence limits.
 */
export function assessPaperApplicability(input: unknown): PaperApplicabilityResult | null {
  if (!isPlainRecord(input)) return null;
  const allowed = [
    'paperIngredientIdentity', 'targetIngredientIdentity', 'paperCommercialGrade',
    'targetCommercialGrade', 'paperApplication', 'targetApplication', 'paperMatrix',
    'targetMatrix', 'paperWaterHardnessPpm', 'targetWaterHardnessPpm', 'paperPh',
    'targetPh', 'paperTemperatureC', 'targetTemperatureC', 'evidenceRefs'
  ];
  if (Object.keys(input).some((key) => !allowed.includes(key))) return null;
  const requiredText = ['targetIngredientIdentity', 'targetApplication', 'targetMatrix'];
  if (requiredText.some((key) => !boundedString(input[key], 200))) return null;
  const optionalText = ['paperIngredientIdentity', 'paperCommercialGrade', 'targetCommercialGrade',
    'paperApplication', 'paperMatrix'];
  if (optionalText.some((key) => input[key] !== null && !boundedString(input[key], 200))) return null;
  const numeric = ['paperWaterHardnessPpm', 'targetWaterHardnessPpm', 'paperPh', 'targetPh',
    'paperTemperatureC', 'targetTemperatureC'];
  if (numeric.some((key) => input[key] !== null &&
      (typeof input[key] !== 'number' || !Number.isFinite(input[key])))) return null;
  if (input.paperPh !== null && ((input.paperPh as number) < 0 || (input.paperPh as number) > 14)) return null;
  if (input.targetPh !== null && ((input.targetPh as number) < 0 || (input.targetPh as number) > 14)) return null;
  if (input.paperWaterHardnessPpm !== null && (input.paperWaterHardnessPpm as number) < 0) return null;
  if (input.targetWaterHardnessPpm !== null && (input.targetWaterHardnessPpm as number) < 0) return null;
  if (input.paperTemperatureC !== null && (input.paperTemperatureC as number) < -20) return null;
  if (input.targetTemperatureC !== null && (input.targetTemperatureC as number) < -20) return null;
  if (!Array.isArray(input.evidenceRefs) || input.evidenceRefs.length > MAX_REFS ||
      input.evidenceRefs.some((ref) => !boundedString(ref, 200))) return null;

  const dimensions: Record<string, ApplicabilityMatch> = {
    ingredientIdentity: compareText(input.paperIngredientIdentity as string | null, input.targetIngredientIdentity as string),
    commercialGrade: compareText(input.paperCommercialGrade as string | null, input.targetCommercialGrade as string | null ?? ''),
    application: compareText(input.paperApplication as string | null, input.targetApplication as string),
    matrix: compareText(input.paperMatrix as string | null, input.targetMatrix as string),
    waterHardness: compareNumeric(input.paperWaterHardnessPpm as number | null, input.targetWaterHardnessPpm as number | null, 50),
    pH: compareNumeric(input.paperPh as number | null, input.targetPh as number | null, 0.5),
    temperature: compareNumeric(input.paperTemperatureC as number | null, input.targetTemperatureC as number | null, 5)
  };
  const blockers: string[] = [];
  for (const [dimension, match] of Object.entries(dimensions)) {
    if (match === 'UNKNOWN') blockers.push(`${dimension}: paper or target condition not documented.`);
    if (match === 'MISMATCH') blockers.push(`${dimension}: paper context does not match target context.`);
    if (match === 'PARTIAL') blockers.push(`${dimension}: condition differs beyond the screening tolerance; transfer is uncertain.`);
  }
  const identity = dimensions.ingredientIdentity;
  const core = [dimensions.application, dimensions.matrix, dimensions.commercialGrade];
  const overall = identity === 'MATCH' && core.every((value) => value === 'MATCH') &&
      Object.values(dimensions).every((value) => value === 'MATCH') && input.evidenceRefs.length > 0
    ? 'DIRECTLY_RELEVANT'
    : identity === 'MISMATCH' || core.includes('MISMATCH')
      ? 'NOT_ESTABLISHED'
      : 'CONDITIONALLY_RELEVANT';

  if (input.evidenceRefs.length === 0) blockers.push('No paper section/page evidence references supplied.');
  return {
    status: 'APPLICABILITY_SCREEN_ONLY',
    overall,
    dimensions,
    blockers,
    disclosures: {
      chemicalIdentityVerified: false,
      performanceTransferValidated: false,
      laboratoryValidation: false
    }
  };
}
