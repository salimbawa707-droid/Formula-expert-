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
  if (!isPlainRecord(input.dimensions) || Object.keys(input.dimensions).length !== DIMENSION_IDS.length ||
      DIMENSION_IDS.some((id) => !(id in input.dimensions!))) return null;

  const dimensions = {} as Record<PaperAppraisalDimensionId, PaperAppraisalDimensionInput>;
  const blockers: string[] = [];
  let weighted = 0;
  let ratedWeight = 0;
  let completeCount = 0;

  for (const definition of PAPER_APPRAISAL_DIMENSIONS) {
    const raw = input.dimensions[definition.id];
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
