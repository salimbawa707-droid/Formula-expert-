import assert from 'node:assert/strict';
import { evaluatePHScenarios } from '../src/domain/ph/phScenarioEvaluation';
import { mergePHWarnings } from '../src/domain/ph/phDiagnostics';

const common = {
  totalMassKg: 100,
  evidenceRefs: ['test-fixture:citric-acid-sodium-citrate-buffer-v1'],
  options: { temperatureC: 25, activityModel: 'ideal' as const, maxIterations: 60, tolerance: 1e-8 }
};
const scenarios = [
  {
    ...common, scenarioId: 'acid-low', label: 'Lower acid loading',
    ingredients: [
      { name: 'Water', rawPercent: 97.8, activePercent: 0 },
      { name: 'Citric Acid Anhydrous', rawPercent: 0.2, activePercent: 100 },
      { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
    ]
  },
  {
    ...common, scenarioId: 'acid-nominal', label: 'Nominal acid loading',
    ingredients: [
      { name: 'Water', rawPercent: 97.7, activePercent: 0 },
      { name: 'Citric Acid Anhydrous', rawPercent: 0.3, activePercent: 100 },
      { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
    ]
  },
  {
    ...common, scenarioId: 'acid-high', label: 'Higher acid loading',
    ingredients: [
      { name: 'Water', rawPercent: 97.6, activePercent: 0 },
      { name: 'Citric Acid Anhydrous', rawPercent: 0.4, activePercent: 100 },
      { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
    ]
  }
];

const result = evaluatePHScenarios(scenarios);
assert.equal(result.status, 'SAMPLED_ENVELOPE_READY', JSON.stringify(result.scenarios));
assert.equal(result.seedInvariant, true);
assert.equal(result.scenarios.length, 3);
assert(result.envelope !== null);
assert(result.envelope!.minimumPH <= result.envelope!.maximumPH);
assert(result.scenarios.every(s => s.status === 'CONVERGED' && s.seedSpreadPH !== null && s.seedSpreadPH <= 0.01));
assert.equal(result.releaseEligible, false);
assert.equal(result.envelopeSemantics, 'SAMPLED_SCENARIO_ENVELOPE_NOT_GUARANTEED_BOUND');

assert(result.scenarios.every(s => s.runs.every(r => r.pH !== null && Number.isFinite(r.pH))));
assert(result.scenarios.every(s => s.seedSpreadPH !== null && s.seedSpreadPH <= 0.0001));

// Mass-balance failures must be rejected before PHEngineV2 can silently enlarge
// the effective batch mass or invent an implicit-water remainder.
const underfilled = evaluatePHScenarios([
  scenarios[0],
  { ...scenarios[1], ingredients: [
    { name: 'Water', rawPercent: 97.7, activePercent: 0 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.3, activePercent: 100 },
    { name: 'Sodium Citrate', rawPercent: 1.5, activePercent: 100 }
  ] }
]);
assert.equal(underfilled.status, 'INVALID_INPUT');
assert.equal(underfilled.envelope, null);
assert(underfilled.warnings.some(w => /masses sum to 99.5 kg/.test(w)));

const conflictingMassBasis = evaluatePHScenarios([
  scenarios[0],
  { ...scenarios[1], ingredients: [
    { name: 'Water', rawPercent: 97.7, rawKg: 97.7, activePercent: 0 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.3, activePercent: 100 },
    { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
  ] }
]);
assert.equal(conflictingMassBasis.status, 'INVALID_INPUT');
assert(conflictingMassBasis.warnings.some(w => /exactly one mass basis/.test(w)));



const unknown = evaluatePHScenarios([
  { ...common, scenarioId: 'known', label: 'Known buffer', ingredients: scenarios[0].ingredients },
  { ...common, scenarioId: 'unknown', label: 'Unknown material included', ingredients: [
    ...scenarios[1].ingredients.map((ingredient, index) => index === 0
      ? { ...ingredient, rawPercent: 97.6 }
      : ingredient),
    { name: 'Unregistered proprietary additive', rawPercent: 0.1, activePercent: 100 }
  ] }
]);
assert.equal(unknown.status, 'INCOMPLETE_SCENARIOS');
assert.equal(unknown.envelope, null);
assert.equal(unknown.scenarios[1].status, 'INSUFFICIENT_DATA');

const mismatchedBasis = evaluatePHScenarios([
  scenarios[0],
  { ...scenarios[1], totalMassKg: 50 }
]);
assert.equal(mismatchedBasis.status, 'INVALID_INPUT');
assert.equal(mismatchedBasis.envelope, null);


const invalidCategory = evaluatePHScenarios([
  { ...common, scenarioId: 'invalid-category-low', label: 'Unknown category — lower loading', options: { ...common.options, productCategory: 'NOT_A_REAL_PRODUCT_CATEGORY' }, ingredients: scenarios[0].ingredients },
  { ...common, scenarioId: 'invalid-category-high', label: 'Unknown category — higher loading', options: { ...common.options, productCategory: 'NOT_A_REAL_PRODUCT_CATEGORY' }, ingredients: scenarios[1].ingredients }
]);
assert.equal(invalidCategory.status, 'INCOMPLETE_SCENARIOS');
assert.equal(invalidCategory.envelope, null);
assert(invalidCategory.scenarios.every(s => s.status === 'INVALID_FORMULA'));
assert(invalidCategory.scenarios.every(s => s.warnings.some(w => /Unrecognized product category/.test(w))));

// A numerical non-convergence in any seed must suppress the entire scenario envelope.
const nonConverged = evaluatePHScenarios([
  { ...common, scenarioId: 'nonconverged-low', label: 'Low loading, forced solver stop', options: { ...common.options, maxIterations: 0 }, ingredients: scenarios[0].ingredients },
  { ...common, scenarioId: 'nonconverged-high', label: 'High loading, forced solver stop', options: { ...common.options, maxIterations: 0 }, ingredients: scenarios[1].ingredients }
]);
assert.equal(nonConverged.status, 'INCOMPLETE_SCENARIOS');
assert.equal(nonConverged.envelope, null);
assert(nonConverged.scenarios.every(s => s.status === 'NON_CONVERGED' && s.pH === null));
assert(nonConverged.scenarios.every(s => s.runs.every(r => !r.converged && r.pH === null)));

// Repeated ingredient rows are intentionally retained as additive mass inputs;
// this evaluator has no process-stage semantics that would justify deduplication.
// The mass-balance gate must count both rows, not silently collapse identity labels.
const duplicateRows = evaluatePHScenarios([
  { ...common, scenarioId: 'duplicate-row-low', label: 'Same material split across two additions', ingredients: [
    { name: 'Water', rawPercent: 97.8, activePercent: 0 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.1, activePercent: 100 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.1, activePercent: 100 },
    { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
  ] },
  { ...common, scenarioId: 'duplicate-row-high', label: 'Higher acid split across two additions', ingredients: [
    { name: 'Water', rawPercent: 97.7, activePercent: 0 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.15, activePercent: 100 },
    { name: 'Citric Acid Anhydrous', rawPercent: 0.15, activePercent: 100 },
    { name: 'Sodium Citrate', rawPercent: 2, activePercent: 100 }
  ] }
]);
assert.equal(duplicateRows.status, 'SAMPLED_ENVELOPE_READY');
assert(duplicateRows.scenarios.every(s => s.status === 'CONVERGED'));

const merged = mergePHWarnings(
  ['No identified acid/base or secondary buffer chemistry is present; solvent-water equilibrium is not accepted as a formulation pH result.'],
  ['PH_ACTIVE_SPECIES_UNAVAILABLE: No recognized acid/base/buffer contributor is present; neutral pH is not inferred.']
);
assert.equal(merged.length, 2);
assert(merged[0].startsWith('No identified acid/base'));
assert(merged[1].startsWith('PH_ACTIVE_SPECIES_UNAVAILABLE'));
assert.equal(mergePHWarnings(['duplicate', 'keep'], ['duplicate']).length, 2);

console.log('PHASE 5B-2 PHEngineV2 SCENARIO / INITIAL-GUESS / WARNING REGRESSIONS PASS');
