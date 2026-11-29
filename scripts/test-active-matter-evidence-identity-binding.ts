import { validateActiveMatter } from '../src/utils/activeMatterValidation';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const validGLDA = validateActiveMatter({
  value: 47,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'glda-47',
  commercialGradeId: 'GLDA-47-S',
  evidenceId: 'EVID-GLDA-47-SPEC',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(validGLDA.status === 'INSUFFICIENT_DATA' && !validGLDA.verified && validGLDA.blockingReasons.includes('SCIENTIFIC_EVIDENCE_NOT_APPROVED_FOR_QUANTITATIVE_USE'), 'Exact identity must still fail closed while evidence has AI-only review');

const wrongIngredient = validateActiveMatter({
  value: 94,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'stpp-94',
  commercialGradeId: 'GLDA-47-S',
  evidenceId: 'EVID-GLDA-47-SPEC',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(wrongIngredient.status === 'INSUFFICIENT_DATA' && wrongIngredient.blockingReasons.includes('SCIENTIFIC_EVIDENCE_INGREDIENT_ID_MISMATCH'), 'Evidence for GLDA must not validate STPP');

const wrongGrade = validateActiveMatter({
  value: 47,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'glda-47',
  commercialGradeId: 'GLDA-47-LIQUID',
  evidenceId: 'EVID-GLDA-47-SPEC',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(wrongGrade.status === 'INSUFFICIENT_DATA' && wrongGrade.blockingReasons.includes('SCIENTIFIC_EVIDENCE_COMMERCIAL_GRADE_ID_MISMATCH'), 'A different commercial grade must be blocked');

const wrongBasis = validateActiveMatter({
  value: 47,
  provenance: 'MEASURED',
  ingredientId: 'glda-47',
  commercialGradeId: 'GLDA-47-S',
  evidenceId: 'EVID-GLDA-47-SPEC',
  basis: 'ACTIVE_MATERIAL'
});
assert(wrongBasis.status === 'INSUFFICIENT_DATA' && wrongBasis.blockingReasons.includes('SCIENTIFIC_EVIDENCE_CAPACITY_BASIS_MISMATCH'), 'Active-material basis must not inherit commercial-product evidence');

const missingGrade = validateActiveMatter({
  value: 47,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'glda-47',
  evidenceId: 'EVID-GLDA-47-SPEC',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(missingGrade.status === 'INSUFFICIENT_DATA' && missingGrade.blockingReasons.includes('COMMERCIAL_GRADE_ID_REQUIRED_FOR_EVIDENCE_VALIDATION'), 'Missing grade must fail closed');

const stppCrosswalkMismatch = validateActiveMatter({
  value: 94,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'stpp-94',
  commercialGradeId: 'STPP-94-GRANULAR',
  evidenceId: 'EVID-STPP-94-SPEC',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(stppCrosswalkMismatch.status === 'INSUFFICIENT_DATA' && stppCrosswalkMismatch.blockingReasons.includes('SCIENTIFIC_EVIDENCE_INGREDIENT_ID_MISMATCH'), 'STPP capacity record must not transfer to stpp-94 without an exact identity crosswalk');

const unregistered = validateActiveMatter({
  value: 47,
  provenance: 'SUPPLIER_REPORTED',
  ingredientId: 'glda-47',
  commercialGradeId: 'GLDA-47-S',
  evidenceId: 'not-registered',
  basis: 'COMMERCIAL_PRODUCT'
});
assert(unregistered.status === 'INSUFFICIENT_DATA', 'Unregistered evidence must fail closed');

console.log('ACTIVE MATTER EVIDENCE IDENTITY BINDING TEST PASS');
console.log(JSON.stringify({ cases: 7, exactIdentityStillBlockedPendingSourceVerification: 1, ingredientGradeBasisMismatchesBlocked: 5, unregisteredEvidenceBlocked: 1 }, null, 2));
