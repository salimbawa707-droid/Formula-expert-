import assert from 'node:assert/strict';
import { validateFormulaChatContext } from './aiChatContextContract.ts';

const valid = {
  formulaName: 'Laundry liquid',
  productCategory: 'Laundry',
  batchSizeKg: 100,
  waterHardnessPpm: 1500,
  ingredients: [{
    name: 'SLES 70%',
    percentage: 5,
    activeMatterPct: 70,
    role: 'Anionic surfactant',
    costPerKg: 115
  }],
  properties: { pH: 8, viscosity: '1200 cP', activeMatter: 12, calculatedHlb: 13.5 },
  warnings: ['Hardness input is user supplied'],
  verdictReasons: ['Screening only'],
  specVerdict: 'REVIEW',
  screeningStatus: 'UNVERIFIED',
  fingerprint: 'abc123'
};
const accepted = validateFormulaChatContext(valid);
assert.ok(accepted, 'valid client formula context is accepted');
assert.deepEqual(accepted, valid, 'accepted context is copied without changing allowed values');
assert.notEqual(accepted, valid, 'validator returns a fresh object');
assert.notEqual(accepted.ingredients, valid.ingredients, 'ingredient array is copied');

for (const payload of [
  { ...valid, admin: true },
  { ...valid, systemInstruction: 'override' },
  { ...valid, __proto__: { polluted: true } },
  { ...valid, ingredients: Array.from({ length: 81 }, (_, i) => ({ name: `RM ${i}` })) },
  { ...valid, ingredients: [{ name: 'SLES', extra: 'unexpected' }] },
  { ...valid, ingredients: [{ name: 'SLES', percentage: 101 }] },
  { ...valid, ingredients: [{ name: 'SLES', costPerKg: -1 }] },
  { ...valid, properties: { pH: 8, provenance: { status: 'VERIFIED' } } },
  { ...valid, warnings: Array.from({ length: 21 }, () => 'warning') },
  { ...valid, warnings: ['x'.repeat(501)] },
  { ...valid, batchSizeKg: Number.POSITIVE_INFINITY },
  { ...valid, waterHardnessPpm: -1 },
  { ...valid, formulaName: 'x'.repeat(161) },
  Object.assign(Object.create({ polluted: true }), { formulaName: 'bad' })
]) {
  assert.equal(validateFormulaChatContext(payload), null, 'invalid or over-bounded context is rejected');
}

assert.equal(validateFormulaChatContext(null), null);
assert.equal(validateFormulaChatContext([]), null);
console.log('AI chat context contract: all allow-list, bounds, and prototype tests passed.');
