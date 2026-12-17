/**
 * ============================================================================
 * AUTHORITATIVE ACTIVE MATTER VALIDATION GUARD (ZIP 68 REMEDIATION)
 * ============================================================================
 * Evidence is eligible only when its canonical ingredient, commercial grade,
 * and calculation basis exactly match the submitted material identity.
 * ============================================================================
 */

import { getScientificEvidenceRecord, lookupScientificEvidenceRecord } from '../data/scientificEvidenceRegistry.ts';

export type ScientificProvenance =
  | 'MEASURED'
  | 'SUPPLIER_REPORTED'
  | 'DERIVED'
  | 'USER_OVERRIDE'
  | 'MODEL_PREDICTED'
  | 'ESTIMATED'
  | 'UNKNOWN'
  | 'UNAVAILABLE';

export interface ActiveMatterInput {
  value: number | null;
  provenance: ScientificProvenance;
  ingredientId: string;
  commercialGradeId?: string | null;
  evidenceId?: string | null;
  basis: 'COMMERCIAL_PRODUCT' | 'ACTIVE_MATERIAL' | null;
}

export interface ActiveMatterValidation {
  value: number | null;
  status: 'VALID' | 'INSUFFICIENT_DATA' | 'INVALID';
  provenance: ScientificProvenance;
  verified: boolean;
  blockingReasons: string[];
}

export interface ActiveMatterResult {
  value: number | null;
  status: 'VALID' | 'INSUFFICIENT_DATA' | 'INVALID';
  verified: boolean;
  provenance: ScientificProvenance | null;
  missingIngredientIds: string[];
  blockingReasons: string[];
}

const EVIDENCE_REQUIRED_PROVENANCE: ScientificProvenance[] = ['SUPPLIER_REPORTED', 'MEASURED'];

function validateEvidenceIdentity(input: ActiveMatterInput): string[] {
  const reasons: string[] = [];
  if (!input.evidenceId?.trim()) {
    reasons.push(input.provenance === 'MEASURED' ? 'MEASUREMENT_EVIDENCE_REQUIRED' : 'SUPPLIER_EVIDENCE_REQUIRED');
    return reasons;
  }

  const record = getScientificEvidenceRecord(input.evidenceId);
  if (!record) {
    reasons.push(`SCIENTIFIC_EVIDENCE_NOT_FOUND: ${input.evidenceId}`);
    return reasons;
  }
  if (!lookupScientificEvidenceRecord(input.evidenceId)) {
    reasons.push('SCIENTIFIC_EVIDENCE_NOT_APPROVED_FOR_QUANTITATIVE_USE');
  }

  if (!input.ingredientId?.trim() || record.ingredientId !== input.ingredientId.trim()) {
    reasons.push('SCIENTIFIC_EVIDENCE_INGREDIENT_ID_MISMATCH');
  }
  if (!input.commercialGradeId?.trim()) {
    reasons.push('COMMERCIAL_GRADE_ID_REQUIRED_FOR_EVIDENCE_VALIDATION');
  } else if (record.commercialGradeId !== input.commercialGradeId.trim()) {
    reasons.push('SCIENTIFIC_EVIDENCE_COMMERCIAL_GRADE_ID_MISMATCH');
  }
  if (!input.basis) {
    reasons.push('SCIENTIFIC_EVIDENCE_CAPACITY_BASIS_REQUIRED');
  } else if (record.capacityBasis !== input.basis) {
    reasons.push('SCIENTIFIC_EVIDENCE_CAPACITY_BASIS_MISMATCH');
  }
  return reasons;
}

/**
 * Validates an active matter input with strict provenance and identity checks.
 * A registered evidence ID alone is never sufficient: ingredient, grade and
 * basis must all match the registry record exactly, and the record must be
 * independently source/grade verified before quantitative use.
 */
export function validateActiveMatter(input: ActiveMatterInput): ActiveMatterValidation {
  const reasons: string[] = [];

  if (
    typeof input.value !== 'number' ||
    !Number.isFinite(input.value) ||
    input.value < 0 ||
    input.value > 100
  ) {
    return {
      value: null,
      status: 'INSUFFICIENT_DATA',
      provenance: input.provenance,
      verified: false,
      blockingReasons: ['ACTIVE_MATTER_VALUE_UNAVAILABLE_OR_INVALID']
    };
  }

  if (!input.ingredientId || !input.ingredientId.trim()) {
    reasons.push('INGREDIENT_ID_REQUIRED');
  }

  if (
    input.provenance === 'UNKNOWN' ||
    input.provenance === 'UNAVAILABLE' ||
    input.provenance === 'ESTIMATED' ||
    input.provenance === 'MODEL_PREDICTED'
  ) {
    reasons.push('PROVENANCE_NOT_ELIGIBLE_FOR_VERIFIED_CALCULATION');
  }

  if (EVIDENCE_REQUIRED_PROVENANCE.includes(input.provenance)) {
    reasons.push(...validateEvidenceIdentity(input));
  }

  if (input.provenance === 'USER_OVERRIDE') {
    return {
      value: input.value,
      status: 'INSUFFICIENT_DATA',
      provenance: input.provenance,
      verified: false,
      blockingReasons: ['USER_OVERRIDE_NOT_ELIGIBLE_FOR_VERIFIED_CALCULATION']
    };
  }

  if (reasons.length > 0) {
    return {
      value: input.value,
      status: 'INSUFFICIENT_DATA',
      provenance: input.provenance,
      verified: false,
      blockingReasons: [...new Set(reasons)]
    };
  }

  return {
    value: input.value,
    status: 'VALID',
    provenance: input.provenance,
    verified: true,
    blockingReasons: []
  };
}

export class ActiveMatterResultObject implements ActiveMatterResult {
  value: number | null;
  status: 'VALID' | 'INSUFFICIENT_DATA' | 'INVALID';
  verified: boolean;
  provenance: ScientificProvenance | null;
  missingIngredientIds: string[];
  blockingReasons: string[];

  constructor(init: {
    value: number | null;
    status: 'VALID' | 'INSUFFICIENT_DATA' | 'INVALID';
    verified: boolean;
    provenance: ScientificProvenance | null;
    missingIngredientIds: string[];
    blockingReasons: string[];
  }) {
    this.value = init.value;
    this.status = init.status;
    this.verified = init.verified;
    this.provenance = init.provenance;
    this.missingIngredientIds = init.missingIngredientIds;
    this.blockingReasons = init.blockingReasons;
  }

  valueOf(): number {
    return this.value ?? 0;
  }

  toString(): string {
    return this.value !== null ? `${this.value}` : 'INSUFFICIENT_DATA';
  }
}
