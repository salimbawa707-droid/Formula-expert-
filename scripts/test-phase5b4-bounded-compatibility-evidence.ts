import assert from 'node:assert/strict';
import { buildBoundedCompatibilityEvidence } from '../src/utils/boundedCompatibilityEvidence';

const mechanism = {
  compatibilityStatusSemantic: 'REQUIRES_COMPATIBILITY_TEST',
  evidenceStatus: 'UNKNOWN',
  alerts: [{ id: 'ionic-1', severity: 'High', mechanism: 'IONIC', message: 'Rule-detected ionic conflict.' }]
};
const valid = buildBoundedCompatibilityEvidence({
  category: 'LAUNDRY_LIQUID',
  ingredients: [
    { id: 'sles-70', name: 'SLES 70', percentage: 5, evidenceClass: 'SUPPLIER_SPECIFIED' },
    { id: 'capb-30-uni', name: 'CAPB', percentage: 2, evidenceClass: 'CATALOG_DEFAULT' }
  ],
  compatibilityResult: mechanism
});
assert.equal(valid.status, 'SCREENING_ONLY');
assert.equal(valid.categoryContext, 'RECOGNIZED');
assert.equal(valid.ingredientIdentity, 'RESOLVED');
assert.equal(valid.mechanismFindings.length, 1);
assert.equal(valid.mechanismStatus, 'REQUIRES_COMPATIBILITY_TEST');
assert.equal(valid.quantitativeUncertaintyRange, null);
assert.equal(valid.releaseEligible, false);
assert.equal(valid.empiricalValidationStatus, 'NOT_VALIDATED');
assert.equal(valid.ingredientEvidenceClasses[0].evidenceClass, 'SUPPLIER_SPECIFIED');
assert.equal(valid.ingredientEvidenceClasses[1].evidenceClass, 'CATALOG_DEFAULT');

const unknownIdentity = buildBoundedCompatibilityEvidence({
  category: 'LAUNDRY_LIQUID',
  ingredients: [{ id: 'not-in-registry-xyz', name: 'Unlisted ingredient', percentage: 1 }],
  compatibilityResult: mechanism
});
assert.equal(unknownIdentity.status, 'INSUFFICIENT_DATA');
assert.equal(unknownIdentity.ingredientIdentity, 'UNRESOLVED');
assert(unknownIdentity.missingData.some(x => x.includes('not resolved')));

const unknownCategory = buildBoundedCompatibilityEvidence({
  category: 'NOT_A_REAL_CATEGORY',
  ingredients: [{ id: 'sles-70', name: 'SLES 70', percentage: 5 }],
  compatibilityResult: mechanism
});
assert.equal(unknownCategory.status, 'INSUFFICIENT_DATA');
assert.equal(unknownCategory.categoryContext, 'UNKNOWN');
assert.equal(unknownCategory.categoryId, null);

const empty = buildBoundedCompatibilityEvidence({ category: null, ingredients: [], compatibilityResult: null });
assert.equal(empty.status, 'INSUFFICIENT_DATA');
assert.equal(empty.ingredientIdentity, 'NO_ACTIVE_INGREDIENTS');
assert.equal(empty.mechanismFindings.length, 0);

console.log('PHASE 5B-4 BOUNDED COMPATIBILITY EVIDENCE TESTS PASS');
