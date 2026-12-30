import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const formulator = readFileSync('src/components/AIFormulator.tsx', 'utf8');
const panel = readFileSync('src/components/BoundedFormulaEvidencePanel.tsx', 'utf8');

assert.match(formulator, /calculateBatchCostReport\(ingredients, batchSizeKg\)/);
assert.match(formulator, /const formulaCost: FormulaCostReport = formulaCostEvidence\.authoritativeCost/);
assert.match(formulator, /activeMatterReport=\{totals\.activeMatterEvidence\}/);
assert.match(formulator, /costReport=\{formulaCostEvidence\.boundedEvidence\}/);
assert.match(formulator, /activeMatterEvidence: boundedActiveMatter/);
assert.match(panel, /activeMatterReport\?: ReturnType<typeof buildBoundedActiveMatterReport>/);
assert.match(panel, /costReport\?: ReturnType<typeof buildBoundedCostReport>/);
assert.match(panel, /activeMatterReport \?\? buildBoundedActiveMatterReport\(ingredients\)/);
assert.match(panel, /costReport \?\? buildBoundedCostReport\(ingredients, batchSizeKg\)/);

console.log('PHASE 5B-1 AI FORMULATOR SHARED EVIDENCE SNAPSHOT CONTRACT PASS');
