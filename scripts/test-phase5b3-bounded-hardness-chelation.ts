import assert from 'node:assert/strict';
import { calculateBoundedHardnessChelation } from '../src/utils/preliminaryBoundedHardnessChelation';

const input = {
  waterHardnessMgLCaCO3: { nominal: 300, lower: 280, upper: 320, unit: 'mg/L as CaCO3', basis: 'measured total hardness scenario', evidenceClass: 'MEASURED' as const, sourceRef: 'lab-report:water-01' },
  washVolumeL: { nominal: 10, lower: 9, upper: 11, unit: 'L', basis: 'wash liquor volume', evidenceClass: 'USER_ENTERED' as const },
  detergentDoseG: { nominal: 20, lower: 18, upper: 22, unit: 'g', basis: 'detergent dose scenario', evidenceClass: 'USER_ENTERED' as const },
  safetyMarginPct: { nominal: 25, lower: 20, upper: 30, unit: '%', basis: 'explicit engineering scenario margin', evidenceClass: 'USER_ENTERED' as const },
  chelators: [{
    id: 'GLDA-47', rawPercent: 2,
    capacityMgCaCO3PerG: { nominal: 137, lower: 130, upper: 140, unit: 'mg CaCO3/g product', basis: 'commercial-product capacity; comparator scenario only', evidenceClass: 'PUBLISHED_REFERENCE' as const, sourceRef: 'benchmark:GLDA47' },
    model: 'STOICHIOMETRIC_SOLUBLE' as const
  }]
};
const report = calculateBoundedHardnessChelation(input);
assert.equal(report.status, 'COMPLETE');
assert.equal(report.sufficiency, 'ROBUSTLY_INSUFFICIENT');
assert.equal(report.hardnessLoadMgCaCO3?.nominal, 3000);
assert.equal(report.requiredCapacityMgCaCO3?.nominal, 3750);
assert.ok(Math.abs((report.availableCapacityMgCaCO3?.nominal ?? NaN) - 54.8) < 1e-9);
assert.ok(Math.abs((report.capacityDeficitMgCaCO3?.nominal ?? NaN) - 3695.2) < 1e-9);
assert.equal(report.releaseEligible, false);
assert.equal(report.empiricalValidationStatus, 'NOT_VALIDATED');

const unknown = calculateBoundedHardnessChelation({ ...input, waterHardnessMgLCaCO3: null });
assert.equal(unknown.status, 'INSUFFICIENT_DATA');
assert.equal(unknown.sufficiency, 'NOT_EVALUATED');
assert(unknown.missingInputs.includes('water hardness'));
assert.equal(unknown.requiredCapacityMgCaCO3, null);

const missingCapacity = calculateBoundedHardnessChelation({ ...input, chelators: [{ ...input.chelators[0], capacityMgCaCO3PerG: null }] });
assert.equal(missingCapacity.status, 'INSUFFICIENT_DATA');
assert.equal(missingCapacity.availableCapacityMgCaCO3, null);

const nonStoich = calculateBoundedHardnessChelation({ ...input, chelators: [
  { ...input.chelators[0], model: 'NON_STOICHIOMETRIC' as const },
]});
assert.equal(nonStoich.status, 'COMPLETE');
assert.equal(nonStoich.availableCapacityMgCaCO3?.nominal, 0);
assert.deepEqual(nonStoich.excludedNonStoichiometricIngredients, ['GLDA-47']);

const excludedHedp = calculateBoundedHardnessChelation({ ...input, chelators: [
  { ...input.chelators[0], id: 'HEDP', model: 'NON_STOICHIOMETRIC' as const },
]});
assert.equal(excludedHedp.availableCapacityMgCaCO3?.nominal, 0);
assert.deepEqual(excludedHedp.excludedNonStoichiometricIngredients, ['HEDP']);

const invalidMargin = calculateBoundedHardnessChelation({ ...input, safetyMarginPct: { ...input.safetyMarginPct, nominal: -5 } });
assert.equal(invalidMargin.status, 'INVALID_INPUT');
assert.equal(invalidMargin.releaseEligible, false);

const invalidPercent = calculateBoundedHardnessChelation({ ...input, chelators: [{ ...input.chelators[0], rawPercent: 101 }] });
assert.equal(invalidPercent.status, 'INVALID_INPUT');

const noChelators = calculateBoundedHardnessChelation({ ...input, chelators: [] });
assert.equal(noChelators.status, 'COMPLETE');
assert.equal(noChelators.availableCapacityMgCaCO3?.nominal, 0);
assert.equal(noChelators.sufficiency, 'ROBUSTLY_INSUFFICIENT');

const zeroHardness = calculateBoundedHardnessChelation({ ...input,
  waterHardnessMgLCaCO3: { nominal: 0, unit: 'mg/L as CaCO3', basis: 'measured zero hardness', evidenceClass: 'MEASURED' as const, sourceRef: 'lab-report:zero-hardness' }
});
assert.equal(zeroHardness.status, 'COMPLETE');
assert.equal(zeroHardness.hardnessLoadMgCaCO3?.nominal, 0);
assert.equal(zeroHardness.sufficiency, 'ROBUSTLY_SUFFICIENT');

console.log('PHASE 5B-3 BOUNDED HARDNESS / CHELATION TESTS PASS');
