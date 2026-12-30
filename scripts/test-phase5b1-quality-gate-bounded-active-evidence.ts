import assert from 'node:assert/strict';
import { evaluateScientificQualityGate } from '../src/utils/scientificQualityGateEngine';

const pointAssumption = evaluateScientificQualityGate({
  productCategory: 'LAUNDRY_LIQUID',
  ingredients: [
    { id: 'sles', name: 'SLES 70%', category: 'Anionic Surfactant', percentage: 10, activeMatterPct: 70 } as any,
    { id: 'water', name: 'Water', category: 'Solvent', percentage: 90, activeMatterPct: 0 } as any,
  ],
});

assert.equal(pointAssumption.activeMatterResult.totalSurfactantActivePct, 7);
assert.equal(pointAssumption.activeMatterResult.totalActiveMatterPct, 7);
assert.equal(pointAssumption.activeMatterResult.boundedEvidence.status, 'COMPLETE');
assert.equal(pointAssumption.activeMatterResult.boundedEvidence.releaseEligible, false);
assert(pointAssumption.activeMatterResult.boundedEvidence.provenance.some(
  (entry: any) => entry.evidenceClass === 'USER_ENTERED' || entry.evidenceClass === 'CATALOG_DEFAULT'
));
// Legacy quality gate must still reject unverified active matter as release-grade evidence.
assert(pointAssumption.blockingIssues.some(issue => issue.code === 'ERR_ACTIVE_MATTER_EVIDENCE_NOT_RELEASE_GRADE'));

const unknownAssay = evaluateScientificQualityGate({
  productCategory: 'LAUNDRY_LIQUID',
  ingredients: [
    { id: 'unknown-surfactant', name: 'Unverified surfactant grade', category: 'Anionic Surfactant', percentage: 10 } as any,
    { id: 'water', name: 'Water', category: 'Solvent', percentage: 90, activeMatterPct: 0 } as any,
  ],
});
assert.equal(unknownAssay.activeMatterResult.boundedEvidence.status, 'INSUFFICIENT_DATA');
assert.equal(unknownAssay.activeMatterResult.boundedEvidence.unknownRawPercent, 10);
assert.equal(unknownAssay.activeMatterResult.boundedEvidence.releaseEligible, false);
assert.equal(Number.isNaN(unknownAssay.activeMatterResult.totalSurfactantActivePct), true);
assert(unknownAssay.blockingIssues.some(issue => issue.code === 'ERR_SURFACTANT_ACTIVE_MATTER_UNKNOWN'));

console.log('PHASE 5B-1 QUALITY GATE BOUNDED ACTIVE EVIDENCE REGRESSIONS PASS');
