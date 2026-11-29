import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch7-citric-water-sulfate-2026-11-29.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 4, 'batch 7 must contain exactly three candidate groups');
function countCsvColumns(line: string): number {
  let quoted = false, columns = 1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"' && line[i + 1] === '"') { i++; continue; }
    if (line[i] === '"') quoted = !quoted;
    else if (line[i] === ',' && !quoted) columns++;
  }
  assert.equal(quoted, false, 'CSV row must not contain unterminated quoted field');
  return columns;
}
assert(lines.every(line => countCsvColumns(line) === 16), 'batch 7 ledger must have 16 columns');
const groups = [
 { ids: ['citric-acid-uni','citric-acid-uni-tech','citric-acid-uni-pure','citric-acid-uni-sol'], cas: '77-92-9', source: 'fao.org' },
 { ids: ['dm-water','dm-water-tech','dm-water-pure','dm-water-sol'], cas: '7732-18-5', source: 'thermofisher.com' },
 { ids: ['sodium-sulfate-uni','sodium-sulfate-uni-tech','sodium-sulfate-uni-pure','sodium-sulfate-uni-sol'], cas: '7757-82-6', source: 'fao.org' }
];
for (const group of groups) {
 const row = lines.find(line => line.split(',', 3)[1] === group.cas);
 assert(row, group.cas + ' must exist in evidence ledger');
 assert(row.includes(group.source), group.cas + ' must cite an authoritative identity/specification source');
 for (const id of group.ids) {
  assert.equal(resolveFunctionalRouting(id), null, id + ' is a non-surfactant and must not receive a surfactant functional route');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must never count toward active surfactant totals');
 }
}
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), []);
assert(lines[2].includes('activeDefault 50 is conceptually inconsistent with water as solvent'), 'water solution variant must be flagged for data-model correction');
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 7 PASS');
console.log(JSON.stringify({ candidateGroups: 3, catalogVariants: 12, surfactantRoutingDecisionsAdded: 0, activeSurfactantEligible: 0, supplierLotGradesVerified: 0, concentrationClaimsVerified: 0 }, null, 2));
