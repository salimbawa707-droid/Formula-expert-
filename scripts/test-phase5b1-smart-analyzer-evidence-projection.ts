import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('src/components/SmartFormulaAnalyzerPro.tsx', 'utf8');
assert.match(source, /calculateBatchCostReport/);
assert.match(source, /const costEvidenceReport = calculateBatchCostReport\(ingredients, 1\)/);
assert.match(source, /const costReport = costEvidenceReport\.authoritativeCost/);
assert.match(source, /activeMatterEvidence: boundedActiveMatter/);
assert.match(source, /boundedEvidence: costEvidenceReport\.boundedEvidence/);
assert.doesNotMatch(source, /import \{ calculateFormulaCost \} from ["']\.\.\/utils\/costingEngine["']/);

console.log('PHASE 5B-1 SMART ANALYZER EVIDENCE PROJECTION CONTRACT PASS');
