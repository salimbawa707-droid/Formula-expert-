/**
 * Phase 4B bounded autonomy engine.
 *
 * This module plans and runs deterministic software-side audit tasks. It never
 * manufactures supplier documents, lot assays, laboratory measurements, or
 * verification states. External evidence tasks remain explicitly blocked until
 * real source material is supplied and checked.
 */

export type Phase4BTaskStatus = 'READY' | 'BLOCKED' | 'COMPLETED' | 'FAILED';
export type Phase4BTaskKind =
  | 'IDENTITY_RECONCILIATION'
  | 'SOURCE_CONFLICT_TRIAGE'
  | 'EXACT_GRADE_SDS_ACQUISITION'
  | 'MATCHING_LOT_COA_ACQUISITION'
  | 'FORMULA_APPLICABILITY_REVIEW'
  | 'PHASE4B_CLOSURE_REVIEW';

export interface Phase4BEvidenceState {
  catalogIngredientCount: number;
  unresolvedIdentityCount: number;
  unresolvedSourceConflictCount: number;
  verifiedExactGradeSdsCount: number;
  verifiedMatchingLotCoaCount: number;
  formulaApplicabilityValidatedCount: number;
  requiredFormulaApplicabilityCount: number;
}

export interface Phase4BTask {
  id: Phase4BTaskKind;
  title: string;
  status: Phase4BTaskStatus;
  automatable: boolean;
  blocker: string | null;
  dependsOn: Phase4BTaskKind[];
}

export interface Phase4BPlan {
  tasks: Phase4BTask[];
  closureReady: boolean;
  blockers: string[];
}

export interface Phase4BTaskExecution {
  status: 'COMPLETED' | 'BLOCKED' | 'FAILED';
  summary: string;
  evidenceRefs?: string[];
}

export type Phase4BTaskHandler = () => Promise<Phase4BTaskExecution>;

const COUNT_FIELDS: Array<keyof Phase4BEvidenceState> = [
  'catalogIngredientCount',
  'unresolvedIdentityCount',
  'unresolvedSourceConflictCount',
  'verifiedExactGradeSdsCount',
  'verifiedMatchingLotCoaCount',
  'formulaApplicabilityValidatedCount',
  'requiredFormulaApplicabilityCount'
];

function validateEvidenceState(state: Phase4BEvidenceState): void {
  for (const field of COUNT_FIELDS) {
    const value = state[field];
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new Error(`Phase 4B evidence count "${field}" must be a non-negative safe integer.`);
    }
  }
  if (state.unresolvedIdentityCount > state.catalogIngredientCount) {
    throw new Error('Unresolved identity count cannot exceed catalog ingredient count.');
  }
  if (state.verifiedExactGradeSdsCount > state.catalogIngredientCount ||
      state.verifiedMatchingLotCoaCount > state.catalogIngredientCount) {
    throw new Error('Verified supplier document counts cannot exceed catalog ingredient count.');
  }
  if (state.formulaApplicabilityValidatedCount > state.requiredFormulaApplicabilityCount) {
    throw new Error('Validated formula applicability count cannot exceed the required count.');
  }
}

export function buildPhase4BPlan(state: Phase4BEvidenceState): Phase4BPlan {
  validateEvidenceState(state);
  const tasks: Phase4BTask[] = [];

  tasks.push({
    id: 'IDENTITY_RECONCILIATION',
    title: 'Reconcile canonical ingredient identities and unresolved routes',
    status: state.catalogIngredientCount === 0
      ? 'BLOCKED'
      : state.unresolvedIdentityCount > 0 ? 'READY' : 'COMPLETED',
    automatable: true,
    blocker: state.catalogIngredientCount === 0 ? 'No catalog inventory was supplied.' : null,
    dependsOn: []
  });

  tasks.push({
    id: 'SOURCE_CONFLICT_TRIAGE',
    title: 'Triage source conflicts without averaging or silently choosing a value',
    status: state.unresolvedSourceConflictCount > 0 ? 'READY' : 'COMPLETED',
    automatable: true,
    blocker: null,
    dependsOn: ['IDENTITY_RECONCILIATION']
  });

  tasks.push({
    id: 'EXACT_GRADE_SDS_ACQUISITION',
    title: 'Obtain and verify current SDS for each exact commercial supplier grade',
    status: state.verifiedExactGradeSdsCount >= state.catalogIngredientCount && state.catalogIngredientCount > 0 ? 'COMPLETED' : 'BLOCKED',
    automatable: false,
    blocker: state.verifiedExactGradeSdsCount >= state.catalogIngredientCount && state.catalogIngredientCount > 0
      ? null
      : 'Real supplier/manufacturer SDS documents for every catalog ingredient are required; software cannot create or verify them.',
    dependsOn: ['IDENTITY_RECONCILIATION']
  });

  tasks.push({
    id: 'MATCHING_LOT_COA_ACQUISITION',
    title: 'Obtain and verify CoA documents matching the received supplier lots',
    status: state.verifiedMatchingLotCoaCount >= state.catalogIngredientCount && state.catalogIngredientCount > 0 ? 'COMPLETED' : 'BLOCKED',
    automatable: false,
    blocker: state.verifiedMatchingLotCoaCount >= state.catalogIngredientCount && state.catalogIngredientCount > 0
      ? null
      : 'Actual received-lot CoA documents for every catalog ingredient, with methods, units, results and limits, are required.',
    dependsOn: ['EXACT_GRADE_SDS_ACQUISITION']
  });

  const applicabilityComplete =
    state.formulaApplicabilityValidatedCount === state.requiredFormulaApplicabilityCount;
  tasks.push({
    id: 'FORMULA_APPLICABILITY_REVIEW',
    title: 'Review formula-specific applicability and matched experimental evidence',
    status: applicabilityComplete && state.requiredFormulaApplicabilityCount > 0 ? 'COMPLETED' : 'BLOCKED',
    automatable: false,
    blocker: applicabilityComplete && state.requiredFormulaApplicabilityCount > 0
      ? null
      : 'Formula-specific evidence and applicable measured results are required; identity/SDS/CoA alone are insufficient.',
    dependsOn: ['EXACT_GRADE_SDS_ACQUISITION', 'MATCHING_LOT_COA_ACQUISITION']
  });

  const allEvidenceComplete =
    state.catalogIngredientCount > 0 &&
    state.unresolvedIdentityCount === 0 &&
    state.unresolvedSourceConflictCount === 0 &&
    state.verifiedExactGradeSdsCount >= state.catalogIngredientCount &&
    state.verifiedMatchingLotCoaCount >= state.catalogIngredientCount &&
    applicabilityComplete &&
    state.requiredFormulaApplicabilityCount > 0;
  tasks.push({
    id: 'PHASE4B_CLOSURE_REVIEW',
    title: 'Evaluate Phase 4B closure criteria',
    status: allEvidenceComplete ? 'READY' : 'BLOCKED',
    automatable: true,
    blocker: allEvidenceComplete ? null : 'One or more identity, conflict, exact-grade SDS, matching-lot CoA or formula-applicability gates remain open.',
    dependsOn: [
      'IDENTITY_RECONCILIATION',
      'SOURCE_CONFLICT_TRIAGE',
      'EXACT_GRADE_SDS_ACQUISITION',
      'MATCHING_LOT_COA_ACQUISITION',
      'FORMULA_APPLICABILITY_REVIEW'
    ]
  });

  const blockers = tasks.filter(task => task.status === 'BLOCKED').map(task => `${task.id}: ${task.blocker}`);
  return { tasks, closureReady: allEvidenceComplete, blockers };
}

/**
 * Execute only READY tasks explicitly marked automatable. External-evidence
 * acquisition and empirical review can never be run by this generic runner.
 */
export async function runPhase4BAutomation(
  evidenceState: Phase4BEvidenceState,
  handlers: Partial<Record<Phase4BTaskKind, Phase4BTaskHandler>>
): Promise<Phase4BPlan> {
  // Rebuild the plan from validated evidence at the execution boundary.
  // Never trust a caller-supplied/mutable plan: otherwise a forged READY
  // closure task could be marked COMPLETED without satisfying evidence gates.
  const plan = buildPhase4BPlan(evidenceState);
  const tasks = plan.tasks.map(task => ({ ...task }));
  for (const task of tasks) {
    if (task.status !== 'READY' || !task.automatable) continue;
    const handler = handlers[task.id];
    if (!handler) continue;
    try {
      const result = await handler();
      task.status = result.status;
      task.blocker = result.status === 'COMPLETED' ? null : result.summary;
      if (result.status === 'COMPLETED' && !result.summary.trim()) {
        task.status = 'FAILED';
        task.blocker = 'Automation handler returned an empty completion summary.';
      }
    } catch (error) {
      task.status = 'FAILED';
      task.blocker = error instanceof Error ? error.message : 'Unknown automation failure.';
    }
  }
  const closureTask = tasks.find(task => task.id === 'PHASE4B_CLOSURE_REVIEW');
  const closureReady = Boolean(closureTask && closureTask.status === 'COMPLETED');
  return {
    tasks,
    closureReady,
    blockers: tasks.filter(task => task.status === 'BLOCKED' || task.status === 'FAILED')
      .map(task => `${task.id}: ${task.blocker || task.status}`)
  };
}
