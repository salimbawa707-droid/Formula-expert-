import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFormulaIntelligenceRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch6-silicone-hcl-salt-2026-11-29.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 4, 'batch 6 must contain exactly three candidate groups');
function countCsvColumns(line: string): number {
  let quoted = false;
  let columns = 1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"' && line[i + 1] === '"') { i++; continue; }
    if (line[i] === '"') quoted = !quoted;
    else if (line[i] === ',' && !quoted) columns++;
  }
  assert.equal(quoted, false, 'CSV row must not contain an unterminated quoted field');
  return columns;
}
assert(lines.every(line => countCsvColumns(line) === 16), 'batch 6 ledger must retain 16 columns');

const groups = [
  { ids: ['amino-silicone-emulsion'], cas: '71750-79-3', source: 'echa.europa.eu' },
  { ids: ['hcl-33-uni'], cas: '7647-01-0', source: 'pubchem.ncbi.nlm.nih.gov' },
  { ids: ['sodium-chloride-uni','sodium-chloride-uni-tech','sodium-chloride-uni-pure','sodium-chloride-uni-sol'], cas: '7647-14-5', source: 'pubchem.ncbi.nlm.nih.gov' }
];
for (const group of groups) for (const id of group.ids) {
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have an explicit evidence-gated route');
  assert.equal(route.routingClass, 'BLOCKED');
  assert.equal(route.role, 'IDENTITY_UNRESOLVED');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  assert(route.identityScope.includes(group.cas));
  assert(route.sourceUrls.some(url => url.includes(group.source)));
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must never count as detergent surfactant');
  const intelligence = resolveFormulaIntelligenceRouting(id);
  assert(intelligence);
  assert.equal(intelligence.identityBlocked, true);
  assert.equal(intelligence.chargeLabel, 'Unresolved — blocked');
}
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), []);
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 6 PASS');
console.log(JSON.stringify({ candidateGroups: 3, catalogVariants: 6, supplierGradeApprovals: 0, lotAssaysVerified: 0, activeMatterEligible: 0, hlbEligible: 0, pureComponentCmcEligible: 0 }, null, 2));
