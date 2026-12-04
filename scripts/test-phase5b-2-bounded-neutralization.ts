import assert from 'node:assert/strict';
import { runPhase5b2BoundedNeutralizationTestSuite } from '../src/utils/__tests__/phase5b2BoundedNeutralization.regression.test';

const summary = runPhase5b2BoundedNeutralizationTestSuite();

for (const result of summary.results) {
  if (!result.passed) {
    console.error(`[FAIL] [${result.group}] ${result.name}: ${result.message}`);
  }
}

assert.equal(summary.failed, 0, `Phase 5B-2 bounded neutralization had ${summary.failed} failed assertion(s).`);
assert(summary.total > 0, 'Phase 5B-2 suite must execute at least one assertion.');

console.log(`PHASE 5B-2 BOUNDED NEUTRALIZATION REGRESSION PASS (${summary.passed}/${summary.total})`);
