import assert from 'node:assert/strict';
import { evaluateCandidateFormulation } from '../src/utils/optimization/multiObjectiveOptimizer';

const baseIngredients = [
  { id: 'sles', name: 'SLES 70%', percentage: 10, activeMatterPct: 70, activeMatterInputSource: 'USER_ENTERED', category: 'Anionic Surfactant', role: 'Anionic Surfactant' },
  { id: 'water', name: 'Deionized Water', percentage: 90, activeMatterPct: 0, category: 'Solvent / Carrier', role: 'Solvent' },
] as any[];

const unknownPrice = evaluateCandidateFormulation(
  baseIngredients.map((ingredient) => ({ ...ingredient })),
  'LAUNDRY_LIQUID',
  [],
  'PHASE5B1-OPTIMIZER-UNKNOWN-PRICE',
  100,
  { waterHardnessPpm: 150, washVolumeL: 10, washDoseGrams: 50 },
);
assert.equal(unknownPrice.boundedCostEvidence.status, 'INSUFFICIENT_DATA');
assert.equal(unknownPrice.boundedCostEvidence.totalCostNominalPerKg, null);
assert.equal(unknownPrice.boundedCostEvidence.releaseEligible, false);
assert.equal(unknownPrice.objectives.costStatus, 'UNKNOWN');
assert.equal(unknownPrice.objectives.costPerKg, undefined);

const fullyPriced = evaluateCandidateFormulation(
  baseIngredients.map((ingredient, index) => ({ ...ingredient, costPerKg: index === 0 ? 100 : 0.5 })),
  'LAUNDRY_LIQUID',
  [],
  'PHASE5B1-OPTIMIZER-FULL-PRICE',
  100,
  { waterHardnessPpm: 150, washVolumeL: 10, washDoseGrams: 50 },
);
assert.equal(fullyPriced.boundedCostEvidence.status, 'COMPLETE');
assert.equal(fullyPriced.boundedCostEvidence.totalCostNominalPerKg, 10.45);
assert.equal(fullyPriced.boundedCostEvidence.releaseEligible, false);
assert.equal(fullyPriced.objectives.costStatus, 'KNOWN');
assert.equal(fullyPriced.objectives.costPerKg, 10.45);

console.log('PHASE 5B-1 OPTIMIZER BOUNDED COST EVIDENCE TEST PASS');
