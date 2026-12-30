import assert from 'node:assert/strict';
import { scanPhase5B1CallSites } from './audit-phase5b1-callsite-inventory';

const entries = scanPhase5B1CallSites();
assert(entries.length > 0, 'AST inventory must discover production call-sites');
assert(entries.every((entry) => entry.file.startsWith('src/')), 'Inventory paths must be repository-relative source paths');
assert(entries.every((entry) => entry.status !== undefined), 'Every discovered consumer must receive an explicit review status');

const activeMatterConsumers = entries.filter((entry) =>
  [...entry.legacy, ...entry.bounded].some((use) =>
    ['calculateActiveMatter', 'calculateActiveSurfactants', 'calculateRawSurfactants', 'buildBoundedActiveMatterReport', 'calculateBoundedActiveMatter'].includes(use.exportedName)
  )
);
const costConsumers = entries.filter((entry) =>
  [...entry.legacy, ...entry.bounded].some((use) =>
    ['calculateFormulaCost', 'calculateBatchCost', 'calculateCommercialMarginChain', 'buildBoundedCostReport', 'calculateBoundedFormulaCost'].includes(use.exportedName)
  )
);
assert(activeMatterConsumers.some((entry) => entry.file === 'src/utils/analysisWorkflowEngine.ts'));
assert(costConsumers.some((entry) => entry.file === 'src/utils/analysisWorkflowEngine.ts'));
assert(activeMatterConsumers.some((entry) => entry.file === 'src/utils/cleaningPerformanceEngine.ts'));
assert(entries.every((entry) => entry.legacy.length + entry.bounded.length > 0));

console.log('PHASE 5B-1 AST ACTIVE MATTER / COST CALL-SITE INVENTORY TEST PASS');
