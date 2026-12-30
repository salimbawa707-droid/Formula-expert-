import assert from 'node:assert/strict';
import { calculateBatchCost, calculateBatchCostReport } from '../src/utils/calculators';

const priced = [
  { id: 'sles', name: 'SLES 70%', percentage: 10, costPerKg: 100, activeMatterPct: 70 } as any,
  { id: 'water', name: 'Water', percentage: 90, costPerKg: 0.5, activeMatterPct: 0 } as any,
];
const pricedReport = calculateBatchCostReport(priced, 100);
assert.equal(pricedReport.authoritativeCost.isComplete, true);
assert.equal(pricedReport.boundedEvidence.status, 'COMPLETE');
assert.equal(pricedReport.boundedEvidence.releaseEligible, false);
assert.equal(calculateBatchCost(priced, 100), pricedReport.authoritativeCost.totalBatchCost);

const partial = [
  { id: 'sles', name: 'SLES 70%', percentage: 10, costPerKg: 100, activeMatterPct: 70 } as any,
  { id: 'water', name: 'Water', percentage: 90, activeMatterPct: 0 } as any,
];
const partialReport = calculateBatchCostReport(partial, 100);
assert.equal(partialReport.authoritativeCost.isComplete, false);
assert.equal(partialReport.boundedEvidence.status, 'INSUFFICIENT_DATA');
assert.equal(partialReport.boundedEvidence.nominalTotalCostPerKg, null);
assert.equal(partialReport.boundedEvidence.releaseEligible, false);
assert.equal(Number.isNaN(calculateBatchCost(partial, 100)), true);

console.log('PHASE 5B-1 CALCULATOR COST EVIDENCE WRAPPER REGRESSIONS PASS');
