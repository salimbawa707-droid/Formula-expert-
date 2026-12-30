import assert from 'node:assert/strict';
import { normalizePersistedFormulaIngredient, toOptionalFormulaPercentage } from '../src/utils/persistedFormulaHydration';

const missing = normalizePersistedFormulaIngredient({ name: 'SLES' }, 0);
assert(Number.isNaN(missing.percentage), 'missing percentage must remain unknown');
assert(Number.isNaN(missing.percent), 'legacy percent alias must not become zero');

const blank = normalizePersistedFormulaIngredient({ name: 'LABSA', percentage: '  ' }, 1);
assert(Number.isNaN(blank.percentage), 'blank percentage must remain unknown');

const explicitZero = normalizePersistedFormulaIngredient({ name: 'Water', percentage: 0 }, 2);
assert.equal(explicitZero.percentage, 0, 'explicit zero percentage must be preserved');
assert.equal(explicitZero.percent, 0, 'explicit zero legacy alias must be preserved');

const legacyAlias = normalizePersistedFormulaIngredient({ name: 'Salt', percent: '12.5' }, 3);
assert.equal(legacyAlias.percentage, 12.5, 'legacy percent value must be preserved');

const explicit = normalizePersistedFormulaIngredient({
  name: 'SLES 70%',
  percentageInFormula: '8',
  activeMatterPct: '70',
  hlb: '12.3',
  costPerKg: '100',
}, 4);
assert.equal(explicit.percentage, 8);
assert.equal(explicit.activeMatterPct, 70);
assert.equal(explicit.activePercent, 70);
assert.equal(explicit.hlbValue, 12.3);
assert.equal(explicit.costPerKg, 100);

const blankOptional = normalizePersistedFormulaIngredient({
  name: 'Unknown',
  percentage: 5,
  activeMatterPct: '',
  costPerKg: '',
}, 5);
assert.equal(blankOptional.activeMatterPct, undefined, 'blank assay must remain unavailable');
assert.equal(blankOptional.costPerKg, null, 'blank cost must remain unavailable');

console.log('PERSISTED FORMULA HYDRATION REGRESSION PASS');

assert.equal(toOptionalFormulaPercentage(undefined), null, 'missing AI-context percentage must remain unknown');
assert.equal(toOptionalFormulaPercentage(null), null, 'null AI-context percentage must remain unknown');
assert.equal(toOptionalFormulaPercentage('  '), null, 'blank AI-context percentage must remain unknown');
assert.equal(toOptionalFormulaPercentage('not-a-number'), null, 'malformed AI-context percentage must remain unknown');
assert.equal(toOptionalFormulaPercentage(0), 0, 'explicit zero AI-context percentage must be preserved');
assert.equal(toOptionalFormulaPercentage('12.5'), 12.5, 'numeric string AI-context percentage must be normalized');

