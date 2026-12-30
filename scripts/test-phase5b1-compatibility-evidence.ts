import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('src/utils/compatibilityEngine.ts', 'utf8');
assert.match(source, /import \{ buildBoundedActiveMatterReport \} from '\.\/boundedFormulaAdapter'/);
assert.match(source, /boundedActiveMatterEvidence\?: ReturnType<typeof buildBoundedActiveMatterReport>/);
assert.match(source, /const boundedActiveMatterEvidence = buildBoundedActiveMatterReport\(safeIngs\)/);
assert.match(source, /return \{\s*boundedActiveMatterEvidence,\s*compatible,\s*compatibilityScore,/);
assert.match(source, /const totalActiveSurfactant = calculateActiveSurfactants\(safeIngs\)/);
console.log('PHASE 5B-1 COMPATIBILITY BOUNDED EVIDENCE PROJECTION CONTRACT PASS');
