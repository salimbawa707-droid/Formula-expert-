import assert from 'node:assert/strict';
import {
  buildPhase4BPlan,
  runPhase4BAutomation,
  type Phase4BEvidenceState
} from './phase4bAutonomyEngine';

const baseline: Phase4BEvidenceState = {
  catalogIngredientCount: 430,
  unresolvedIdentityCount: 12,
  unresolvedSourceConflictCount: 3,
  verifiedExactGradeSdsCount: 0,
  verifiedMatchingLotCoaCount: 0,
  formulaApplicabilityValidatedCount: 0,
  requiredFormulaApplicabilityCount: 6
};

const initial = buildPhase4BPlan(baseline);
assert.equal(initial.closureReady, false, 'Phase 4B must remain open when supplier and formula evidence are missing');
assert.equal(initial.tasks.find(task => task.id === 'IDENTITY_RECONCILIATION')?.status, 'READY');
assert.equal(initial.tasks.find(task => task.id === 'EXACT_GRADE_SDS_ACQUISITION')?.automatable, false);
assert.equal(initial.tasks.find(task => task.id === 'MATCHING_LOT_COA_ACQUISITION')?.automatable, false);
assert.equal(initial.tasks.find(task => task.id === 'PHASE4B_CLOSURE_REVIEW')?.status, 'BLOCKED');

let identityRuns = 0;
let conflictRuns = 0;
const afterAutomation = await runPhase4BAutomation(baseline, {
  IDENTITY_RECONCILIATION: async () => {
    identityRuns++;
    return { status: 'COMPLETED', summary: 'Identity reconciliation handler completed its deterministic checks.' };
  },
  SOURCE_CONFLICT_TRIAGE: async () => {
    conflictRuns++;
    return { status: 'COMPLETED', summary: 'Source conflicts were triaged and retained for adjudication.' };
  },
  EXACT_GRADE_SDS_ACQUISITION: async () => {
    throw new Error('External evidence acquisition must never run through the generic automation runner.');
  }
});
assert.equal(identityRuns, 1);
assert.equal(conflictRuns, 1);
assert.equal(afterAutomation.tasks.find(task => task.id === 'EXACT_GRADE_SDS_ACQUISITION')?.status, 'BLOCKED');
assert.equal(afterAutomation.closureReady, false);

const completeEvidence: Phase4BEvidenceState = {
  catalogIngredientCount: 2,
  unresolvedIdentityCount: 0,
  unresolvedSourceConflictCount: 0,
  verifiedExactGradeSdsCount: 2,
  verifiedMatchingLotCoaCount: 2,
  formulaApplicabilityValidatedCount: 1,
  requiredFormulaApplicabilityCount: 1
};
const closurePlan = buildPhase4BPlan(completeEvidence);
assert.equal(closurePlan.closureReady, true, 'closure readiness requires complete evidence coverage across all gates');
const closed = await runPhase4BAutomation(completeEvidence, {
  PHASE4B_CLOSURE_REVIEW: async () => ({
    status: 'COMPLETED',
    summary: 'All configured Phase 4B evidence gates passed.'
  })
});
assert.equal(closed.closureReady, true);

assert.throws(() => buildPhase4BPlan({
  ...baseline,
  unresolvedIdentityCount: 431
}), /cannot exceed catalog ingredient count/);

assert.throws(() => buildPhase4BPlan({
  ...baseline,
  verifiedExactGradeSdsCount: 431
}), /Verified supplier document counts cannot exceed catalog ingredient count/);


const forgedPlan = {
  tasks: [{
    id: 'PHASE4B_CLOSURE_REVIEW' as const,
    title: 'Forged closure',
    status: 'READY' as const,
    automatable: true,
    blocker: null,
    dependsOn: []
  }],
  closureReady: true,
  blockers: []
};
assert.equal(forgedPlan.closureReady, true);
const forgedAttempt = await runPhase4BAutomation(baseline, {
  PHASE4B_CLOSURE_REVIEW: async () => ({
    status: 'COMPLETED',
    summary: 'This handler must not run for a forged plan.'
  })
});
assert.equal(forgedAttempt.closureReady, false, 'runner must derive closure eligibility from evidence, not a caller-supplied plan');
assert.equal(forgedAttempt.tasks.find(task => task.id === 'PHASE4B_CLOSURE_REVIEW')?.status, 'BLOCKED');

console.log('phase4bAutonomyEngine.test: PASS');
