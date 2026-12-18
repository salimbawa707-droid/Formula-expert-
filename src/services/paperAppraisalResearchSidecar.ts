import {
  assessPaperApplicability,
  validatePaperAppraisal
} from './paperAppraisalContract.ts';
import type {
  PaperApplicabilityResult,
  PaperAppraisalResult
} from './paperAppraisalContract.ts';

export interface PaperAppraisalSidecarRecord {
  paperRef: string;
  appraisal: PaperAppraisalResult;
  applicability: PaperApplicabilityResult;
}

export interface PaperAppraisalSidecar {
  status: 'PAPER_APPRAISAL_CONTEXT_ONLY';
  records: PaperAppraisalSidecarRecord[];
  disclosures: {
    sourceIdentityVerified: false;
    sourceContentVerified: false;
    ingredientPropertiesVerified: false;
    supplierGradeVerified: false;
    calculationReadinessChanged: false;
    laboratoryValidation: false;
  };
}

/**
 * Converts optional paper metadata into a bounded, validated sidecar.
 * The result is deliberately separate from ingredient parameters and evidence.
 * It cannot establish source authenticity, property truth, supplier grade,
 * efficacy, or laboratory validation.
 */
export function buildPaperAppraisalSidecar(input: unknown): PaperAppraisalSidecar | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 10) return null;
  const records: PaperAppraisalSidecarRecord[] = [];

  for (const raw of input) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const record = raw as Record<string, unknown>;
    if (Object.keys(record).some((key) => !['paperRef', 'appraisal', 'applicability'].includes(key)) ||
        typeof record.paperRef !== 'string' || !record.paperRef.trim() || record.paperRef.length > 200) {
      return null;
    }
    const appraisal = validatePaperAppraisal(record.appraisal);
    const applicability = assessPaperApplicability(record.applicability);
    if (!appraisal || !applicability) return null;
    records.push({
      paperRef: record.paperRef.trim(),
      appraisal,
      applicability
    });
  }

  return {
    status: 'PAPER_APPRAISAL_CONTEXT_ONLY',
    records,
    disclosures: {
      sourceIdentityVerified: false,
      sourceContentVerified: false,
      ingredientPropertiesVerified: false,
      supplierGradeVerified: false,
      calculationReadinessChanged: false,
      laboratoryValidation: false
    }
  };
}
