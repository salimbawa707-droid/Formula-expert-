/**
 * Supplier ingredient evidence intake boundary.
 *
 * User uploads are always unverified on intake. Only a separate review action
 * may promote a record to exact-grade or matching-lot verified evidence.
 * This module stores metadata/contracts only; it does not authenticate a PDF,
 * certify a supplier, or replace document review.
 */

export type IngredientEvidenceDocumentType = 'TDS' | 'SDS' | 'COA' | 'OTHER';
export type IngredientEvidenceReviewState =
  | 'USER_SUBMITTED_UNVERIFIED'
  | 'REFERENCE_ONLY'
  | 'VERIFIED_FOR_EXACT_GRADE'
  | 'VERIFIED_FOR_MATCHING_LOT'
  | 'REJECTED_OR_MISMATCHED';

export type IngredientEvidenceOrigin =
  | 'USER_SUPPLIER_UPLOAD'
  | 'MANUFACTURER_PUBLICATION'
  | 'INTERNATIONAL_STANDARD'
  | 'SECONDARY_LITERATURE'
  | 'INDUSTRY_TYPICAL_RANGE';

export interface IngredientEvidenceParameter {
  property: string;
  value: number | string;
  unit: string;
  basis: string;
  methodId: string;
  methodRevision?: string;
  testConditions?: string;
  resultKind: 'MEASURED_RESULT' | 'SPECIFICATION_LIMIT' | 'TYPICAL_VALUE';
}

export interface IngredientEvidenceSubmission {
  ingredientId: string;
  exactIdentity: string;
  commercialGradeId: string;
  supplierName: string;
  manufacturerName: string;
  productCode: string;
  documentType: IngredientEvidenceDocumentType;
  documentNumber: string;
  revision: string;
  issuedAt: string;
  lotNumber?: string;
  fileName: string;
  mediaType: string;
  sizeBytes: number;
  sha256: string;
  storageReference: string;
  parameters: IngredientEvidenceParameter[];
}

export interface IngredientEvidenceRecord extends IngredientEvidenceSubmission {
  recordId: string;
  origin: 'USER_SUPPLIER_UPLOAD';
  reviewState: 'USER_SUBMITTED_UNVERIFIED';
  receivedAt: string;
  limitations: string[];
}

export interface IngredientEvidenceValidation {
  acceptedForReview: boolean;
  errors: string[];
  record: IngredientEvidenceRecord | null;
}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidDate(value: string): boolean {
  if (!clean(value)) return false;
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return false;
  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    return parsed.toISOString().slice(0, 10) === value;
  }
  return /^\\d{4}-\\d{2}-\\d{2}T/.test(value);
}

/**
 * Validate metadata before a user-uploaded document enters the review queue.
 * A successful result means intake metadata is complete, not that the document
 * or any numeric result has been scientifically verified.
 */
export function validateIngredientEvidenceSubmission(
  input: IngredientEvidenceSubmission,
  context: { recordId: string; receivedAt: string }
): IngredientEvidenceValidation {
  const errors: string[] = [];
  const required: Array<[string, unknown]> = [
    ['ingredientId', input?.ingredientId],
    ['exactIdentity', input?.exactIdentity],
    ['commercialGradeId', input?.commercialGradeId],
    ['supplierName', input?.supplierName],
    ['manufacturerName', input?.manufacturerName],
    ['productCode', input?.productCode],
    ['documentNumber', input?.documentNumber],
    ['revision', input?.revision],
    ['fileName', input?.fileName],
    ['mediaType', input?.mediaType],
    ['storageReference', input?.storageReference]
  ];
  for (const [field, value] of required) {
    if (!clean(value)) errors.push(`${field.toUpperCase()}_REQUIRED`);
  }

  if (!['TDS', 'SDS', 'COA', 'OTHER'].includes(input?.documentType)) {
    errors.push('DOCUMENT_TYPE_INVALID');
  }
  if (!isValidDate(input?.issuedAt)) errors.push('DOCUMENT_ISSUED_DATE_INVALID');
  if (!Number.isInteger(input?.sizeBytes) || input.sizeBytes <= 0) errors.push('FILE_SIZE_INVALID');
  if (!/^[a-f0-9]{64}$/i.test(clean(input?.sha256))) errors.push('FILE_SHA256_INVALID');
  if (!Array.isArray(input?.parameters)) errors.push('PARAMETERS_MUST_BE_ARRAY');

  const parameters = Array.isArray(input?.parameters) ? input.parameters : [];
  if (input?.documentType === 'COA' && !clean(input?.lotNumber)) {
    errors.push('COA_LOT_NUMBER_REQUIRED');
  }
  if (input?.documentType === 'COA' && parameters.length === 0) {
    errors.push('COA_MEASURED_RESULTS_REQUIRED');
  }

  parameters.forEach((parameter, index) => {
    if (!clean(parameter?.property)) errors.push(`PARAMETER_${index}_PROPERTY_REQUIRED`);
    if (!(typeof parameter?.value === 'number' && Number.isFinite(parameter.value)) &&
        !clean(parameter?.value)) errors.push(`PARAMETER_${index}_VALUE_INVALID`);
    if (!clean(parameter?.unit)) errors.push(`PARAMETER_${index}_UNIT_REQUIRED`);
    if (!clean(parameter?.basis)) errors.push(`PARAMETER_${index}_BASIS_REQUIRED`);
    if (!clean(parameter?.methodId)) errors.push(`PARAMETER_${index}_METHOD_REQUIRED`);
    if (!['MEASURED_RESULT', 'SPECIFICATION_LIMIT', 'TYPICAL_VALUE'].includes(parameter?.resultKind)) {
      errors.push(`PARAMETER_${index}_RESULT_KIND_INVALID`);
    }
    if (input?.documentType === 'COA' && parameter?.resultKind !== 'MEASURED_RESULT') {
      errors.push(`COA_PARAMETER_${index}_MUST_BE_MEASURED_RESULT`);
    }
  });

  if (errors.length || !clean(context?.recordId) || !isValidDate(context?.receivedAt)) {
    if (!clean(context?.recordId)) errors.push('RECORD_ID_REQUIRED');
    if (!isValidDate(context?.receivedAt)) errors.push('RECEIVED_AT_INVALID');
    return { acceptedForReview: false, errors, record: null };
  }

  const record: IngredientEvidenceRecord = {
    ...input,
    ingredientId: clean(input.ingredientId),
    exactIdentity: clean(input.exactIdentity),
    commercialGradeId: clean(input.commercialGradeId),
    supplierName: clean(input.supplierName),
    manufacturerName: clean(input.manufacturerName),
    productCode: clean(input.productCode),
    documentNumber: clean(input.documentNumber),
    revision: clean(input.revision),
    issuedAt: clean(input.issuedAt),
    lotNumber: clean(input.lotNumber) || undefined,
    fileName: clean(input.fileName),
    mediaType: clean(input.mediaType),
    storageReference: clean(input.storageReference),
    sha256: clean(input.sha256).toLowerCase(),
    recordId: clean(context.recordId),
    receivedAt: clean(context.receivedAt),
    origin: 'USER_SUPPLIER_UPLOAD',
    reviewState: 'USER_SUBMITTED_UNVERIFIED',
    limitations: [
      'Document authenticity and issuer identity have not yet been reviewed.',
      'Ingredient identity and commercial-grade match have not yet been confirmed.',
      'Numeric values are user-submitted and must not be treated as verified assay results.',
      ...(input.documentType === 'COA'
        ? ['Lot-specific verification remains pending independent document and method review.']
        : ['This document cannot establish a received-lot assay.'])
    ]
  };
  return { acceptedForReview: true, errors: [], record };
}

export interface IngredientEvidenceCandidate {
  ingredientId: string;
  commercialGradeId: string;
  lotNumber?: string;
  property: string;
  value: number | string;
  unit: string;
  basis: string;
  methodId: string;
  origin: IngredientEvidenceOrigin;
  reviewState: IngredientEvidenceReviewState;
  recordId: string;
}

export interface IngredientEvidenceSelection {
  candidate: IngredientEvidenceCandidate | null;
  status: 'VERIFIED_MATCHING_LOT' | 'VERIFIED_EXACT_GRADE' | 'REFERENCE_ONLY'
    | 'USER_SUBMITTED_UNVERIFIED' | 'NO_APPLICABLE_EVIDENCE';
  calculationUse: 'AUTHORITATIVE_INPUT' | 'REFERENCE_SCREENING_ONLY'
    | 'PROVISIONAL_USER_INPUT' | 'WITHHELD';
  reason: string;
}

/**
 * Evidence precedence is explicit and conservative:
 * matching-lot verified > exact-grade verified > reference-only.
 * Unverified user submissions are excluded unless a caller explicitly opts
 * into provisional screening; they never become authoritative inputs.
 */
export function selectIngredientParameterEvidence(
  candidates: readonly IngredientEvidenceCandidate[],
  target: {
    ingredientId: string;
    commercialGradeId: string;
    lotNumber?: string;
    property: string;
    allowUnverifiedUserInput?: boolean;
  }
): IngredientEvidenceSelection {
  const matching = candidates.filter(item =>
    item.ingredientId === target.ingredientId &&
    item.commercialGradeId === target.commercialGradeId &&
    item.property === target.property
  );

  const lot = matching.find(item =>
    item.reviewState === 'VERIFIED_FOR_MATCHING_LOT' &&
    Boolean(target.lotNumber) && item.lotNumber === target.lotNumber
  );
  if (lot) return {
    candidate: lot, status: 'VERIFIED_MATCHING_LOT',
    calculationUse: 'AUTHORITATIVE_INPUT',
    reason: 'Verified evidence is tied to the exact ingredient, grade and received lot.'
  };

  const grade = matching.find(item => item.reviewState === 'VERIFIED_FOR_EXACT_GRADE');
  if (grade) return {
    candidate: grade, status: 'VERIFIED_EXACT_GRADE',
    calculationUse: 'AUTHORITATIVE_INPUT',
    reason: 'Verified exact-grade reference; it is not a received-lot assay.'
  };

  const submitted = matching.find(item =>
    item.reviewState === 'USER_SUBMITTED_UNVERIFIED' &&
    item.origin === 'USER_SUPPLIER_UPLOAD'
  );
  if (submitted && target.allowUnverifiedUserInput) return {
    candidate: submitted, status: 'USER_SUBMITTED_UNVERIFIED',
    calculationUse: 'PROVISIONAL_USER_INPUT',
    reason: 'Explicitly enabled provisional user input; verification is still pending.'
  };

  const reference = matching.find(item =>
    item.reviewState === 'REFERENCE_ONLY' &&
    item.origin !== 'USER_SUPPLIER_UPLOAD'
  );
  if (reference) return {
    candidate: reference, status: 'REFERENCE_ONLY',
    calculationUse: 'REFERENCE_SCREENING_ONLY',
    reason: 'Applicable published reference only; not supplier- or lot-verified.'
  };

  return {
    candidate: null, status: 'NO_APPLICABLE_EVIDENCE',
    calculationUse: 'WITHHELD',
    reason: submitted
      ? 'Unverified user submission was withheld; enable provisional screening only when appropriate.'
      : 'No applicable evidence matches the exact ingredient, grade and property.'
  };
}
