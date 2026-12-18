import assert from 'node:assert/strict';
import { buildPhase4BEvidenceSnapshot } from './phase4bEvidenceSnapshot';

const identities = [
  { ingredientId: 'a', identityCoverageStatus: 'EXACT_CAS_INCI_SSOT_MATCH' },
  { ingredientId: 'b', identityCoverageStatus: 'CAS_INCI_CONFLICT_OR_AMBIGUOUS' }
];
const suppliers = [
  {
    ingredientId: 'a',
    identityCrosswalkStatus: 'EXACT_CAS_INCI_SSOT_MATCH',
    identityRouteStatus: 'ROUTED' as const,
    supplierSdsState: 'VERIFIED_FOR_EXACT_GRADE',
    lotCoAState: 'NOT_PROVIDED',
    formulaApplicabilityState: 'NOT_TESTED',
    namedFormulaId: null
  },
  {
    ingredientId: 'b',
    identityCrosswalkStatus: 'CAS_INCI_CONFLICT_OR_AMBIGUOUS',
    identityRouteStatus: 'BLOCKED' as const,
    supplierSdsState: 'NOT_PROVIDED',
    lotCoAState: 'NOT_PROVIDED',
    formulaApplicabilityState: 'SCREENING_ONLY',
    namedFormulaId: 'formula-1'
  }
];
const queue = [
  { ingredientId: 'a', supplierSdsState: 'VERIFIED_FOR_EXACT_GRADE', matchingLotCoAState: 'NOT_PROVIDED' },
  { ingredientId: 'b', supplierSdsState: 'NOT_PROVIDED', matchingLotCoAState: 'NOT_PROVIDED' }
];

const snapshot = buildPhase4BEvidenceSnapshot(identities, suppliers, queue);
assert.equal(snapshot.evidenceState.catalogIngredientCount, 2);
assert.equal(snapshot.evidenceState.unresolvedIdentityCount, 1);
assert.equal(snapshot.evidenceState.unresolvedSourceConflictCount, 1);
assert.equal(snapshot.evidenceState.verifiedExactGradeSdsCount, 1);
assert.equal(snapshot.evidenceState.verifiedMatchingLotCoaCount, 0);
assert.equal(snapshot.evidenceState.formulaApplicabilityValidatedCount, 0);
assert.equal(snapshot.evidenceState.requiredFormulaApplicabilityCount, 1);
assert.equal(snapshot.integrity.documentQueueMatchesSupplierGate, true);

assert.throws(() => buildPhase4BEvidenceSnapshot(
  identities,
  suppliers,
  [{ ...queue[0] }, { ...queue[1], supplierSdsState: 'VERIFIED_FOR_EXACT_GRADE' }]
), /do not match the supplier evidence gate/);

assert.throws(() => buildPhase4BEvidenceSnapshot(
  identities,
  suppliers,
  [queue[0], { ...queue[1], ingredientId: 'a' }]
), /duplicate ingredient IDs/);

assert.throws(() => buildPhase4BEvidenceSnapshot(
  [{ ...identities[0], identityCoverageStatus: 'NO_EXACT_SSOT_MATCH' }, identities[1]],
  suppliers,
  queue
), /Identity coverage states do not match/);

console.log('phase4bEvidenceSnapshot.test: PASS');
