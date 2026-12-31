import assert from 'node:assert/strict';
import {
  validateIngredientEvidenceSubmission,
  selectIngredientParameterEvidence,
  type IngredientEvidenceCandidate,
  type IngredientEvidenceSubmission
} from '../src/services/supplierIngredientEvidenceIntake.ts';

const submission: IngredientEvidenceSubmission = {
  ingredientId: 'sles-70',
  exactIdentity: 'Sodium Laureth Sulfate',
  commercialGradeId: 'SLES-70-PASTE',
  supplierName: 'Example supplier',
  manufacturerName: 'Example manufacturer',
  productCode: 'SLES70',
  documentType: 'COA',
  documentNumber: 'COA-2026-001',
  revision: 'Rev 1',
  issuedAt: '2026-12-20',
  lotNumber: 'LOT-123',
  fileName: 'coa.pdf',
  mediaType: 'application/pdf',
  sizeBytes: 1024,
  sha256: 'a'.repeat(64),
  storageReference: 'private://evidence/coa-001',
  parameters: [{
    property: 'activeMatter',
    value: 70.1,
    unit: '% w/w',
    basis: 'as supplied',
    methodId: 'ISO-XXXX (placeholder method identifier supplied by test fixture)',
    resultKind: 'MEASURED_RESULT'
  }]
};

const accepted = validateIngredientEvidenceSubmission(submission, {
  recordId: 'EVID-001',
  receivedAt: '2026-12-31T10:00:00Z'
});
assert.equal(accepted.acceptedForReview, true);
assert.equal(accepted.record?.reviewState, 'USER_SUBMITTED_UNVERIFIED');
assert.equal(accepted.record?.limitations.length, 4);

const noLot = validateIngredientEvidenceSubmission({
  ...submission,
  lotNumber: ''
}, { recordId: 'EVID-002', receivedAt: '2026-12-31T10:00:00Z' });
assert.equal(noLot.acceptedForReview, false);
assert(noLot.errors.includes('COA_LOT_NUMBER_REQUIRED'));

const specLimitInCoa = validateIngredientEvidenceSubmission({
  ...submission,
  parameters: [{ ...submission.parameters[0], resultKind: 'SPECIFICATION_LIMIT' }]
}, { recordId: 'EVID-003', receivedAt: '2026-12-31T10:00:00Z' });
assert.equal(specLimitInCoa.acceptedForReview, false);
assert(specLimitInCoa.errors.includes('COA_PARAMETER_0_MUST_BE_MEASURED_RESULT'));

const impossibleDate = validateIngredientEvidenceSubmission({
  ...submission, issuedAt: '2026-02-30'
}, { recordId: 'EVID-004', receivedAt: '2026-12-31T10:00:00Z' });
assert.equal(impossibleDate.acceptedForReview, false);
assert(impossibleDate.errors.includes('DOCUMENT_ISSUED_DATE_INVALID'));

const malformedReceiptDate = validateIngredientEvidenceSubmission(submission, {
  recordId: 'EVID-005', receivedAt: 'not-a-date'
});
assert.equal(malformedReceiptDate.acceptedForReview, false);
assert(malformedReceiptDate.errors.includes('RECEIVED_AT_INVALID'));

const candidates: IngredientEvidenceCandidate[] = [
  {
    ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
    property: 'activeMatter', value: 70, unit: '% w/w', basis: 'as supplied',
    methodId: 'supplier TDS method', origin: 'MANUFACTURER_PUBLICATION',
    reviewState: 'REFERENCE_ONLY', recordId: 'REF-1'
  },
  {
    ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
    property: 'activeMatter', value: 69.8, unit: '% w/w', basis: 'as supplied',
    methodId: 'method-1', origin: 'USER_SUPPLIER_UPLOAD',
    reviewState: 'USER_SUBMITTED_UNVERIFIED', lotNumber: 'LOT-123', recordId: 'USER-1'
  },
  {
    ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
    property: 'activeMatter', value: 70.2, unit: '% w/w', basis: 'as supplied',
    methodId: 'method-2', origin: 'USER_SUPPLIER_UPLOAD',
    reviewState: 'VERIFIED_FOR_MATCHING_LOT', lotNumber: 'LOT-123', recordId: 'COA-1'
  }
];

const verifiedLot = selectIngredientParameterEvidence(candidates, {
  ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
  lotNumber: 'LOT-123', property: 'activeMatter'
});
assert.equal(verifiedLot.status, 'VERIFIED_MATCHING_LOT');
assert.equal(verifiedLot.calculationUse, 'AUTHORITATIVE_INPUT');
assert.equal(verifiedLot.candidate?.recordId, 'COA-1');

const referenceFirst = selectIngredientParameterEvidence(candidates.slice(0, 2), {
  ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
  lotNumber: 'LOT-123', property: 'activeMatter'
});
assert.equal(referenceFirst.status, 'REFERENCE_ONLY');
assert.equal(referenceFirst.calculationUse, 'REFERENCE_SCREENING_ONLY');

const provisional = selectIngredientParameterEvidence(candidates.slice(0, 2), {
  ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
  lotNumber: 'LOT-123', property: 'activeMatter',
  allowUnverifiedUserInput: true
});
assert.equal(provisional.status, 'USER_SUBMITTED_UNVERIFIED');
assert.equal(provisional.calculationUse, 'PROVISIONAL_USER_INPUT');

const mismatch = selectIngredientParameterEvidence(candidates, {
  ingredientId: 'sles-70', commercialGradeId: 'SLES-70-PASTE',
  lotNumber: 'LOT-999', property: 'activeMatter'
});
assert.equal(mismatch.status, 'REFERENCE_ONLY');
assert.notEqual(mismatch.status, 'VERIFIED_MATCHING_LOT');

const wrongGrade = selectIngredientParameterEvidence(candidates, {
  ingredientId: 'sles-70', commercialGradeId: 'SLES-28-LIQUID',
  lotNumber: 'LOT-123', property: 'activeMatter'
});
assert.equal(wrongGrade.status, 'NO_APPLICABLE_EVIDENCE');

console.log('SUPPLIER INGREDIENT EVIDENCE INTAKE TEST PASS');
