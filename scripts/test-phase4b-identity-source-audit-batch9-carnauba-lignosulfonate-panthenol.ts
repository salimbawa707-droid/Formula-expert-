import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch9-carnauba-lignosulfonate-panthenol-2026-12-05.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 4, 'batch 9 must contain exactly three candidate groups');

function parseCsvRow(line: string): string[] {
  const cells: string[] = [];
  let value = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && quoted && line[i + 1] === '"') { value += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { cells.push(value); value = ''; }
    else value += ch;
  }
  assert.equal(quoted, false, 'CSV row must not contain unterminated quotes');
  cells.push(value);
  return cells;
}
const rows = lines.map(parseCsvRow);
assert(rows.every(row => row.length === 16), 'batch 9 ledger must have exactly 16 columns');
assert.deepEqual(rows[0], [
  'candidate_group_id','cas_number','inci_name','catalog_record_count','ingredient_ids','catalog_classes',
  'identity_source_1','identity_source_2','identity_source_3','identity_source_4','identity_disposition',
  'routing_disposition','active_matter_disposition','hlb_cmc_disposition','grade_disposition','notes'
]);

const groups = [
  { id: 'MICG-098', cas: '8015-86-9', ids: ['carnauba-wax-emulsion'], source: 'precision.fda.gov' },
  { id: 'MICG-099', cas: '8061-51-6', ids: ['lignosulfonate-na','lignosulfonate-na-tech','lignosulfonate-na-pure','lignosulfonate-na-sol'], source: 'pubchem.ncbi.nlm.nih.gov' },
  { id: 'MICG-100', cas: '81-13-0', ids: ['d-panthenol'], source: 'tcichemicals.com' }
];
for (const group of groups) {
  const row = rows.find(candidate => candidate[0] === group.id);
  assert(row, group.id + ' must exist in evidence ledger');
  assert.equal(row[1], group.cas, group.id + ' CAS must be in the explicit CAS column');
  assert(group.ids.every(id => row[4].split(';').includes(id)), group.id + ' must enumerate every catalog variant');
  assert(row.slice(6, 10).some(source => source.includes(group.source)), group.id + ' must cite the designated identity source');
}
const ligno = resolveFunctionalRouting('lignosulfonate-na');
assert.equal(ligno?.role, 'POLYMERIC_DISPERSANT');
assert.equal(ligno?.routingClass, 'ANIONIC');
assert.equal(ligno?.activeMatterEligible, false);
assert.equal(ligno?.hlbEligible, false);
assert.equal(ligno?.pureComponentCmcEligible, false);
for (const id of groups[0].ids.concat(groups[2].ids)) {
  assert.equal(resolveFunctionalRouting(id), null, id + ' must not receive a surfactant functional route');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not count toward active surfactant totals');
}
for (const id of groups[1].ids) {
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' polymeric dispersant must not count as primary surfactant');
}
assert.equal(rows[1][15].includes('microemulsion') && rows[1][15].includes('lot'), true, 'carnauba microemulsion grade and lot uncertainty must be explicit');
assert.equal(rows[2][15].toLowerCase().includes('polymeric dispersant') && rows[2][15].toLowerCase().includes('active matter'), true, 'lignosulfonate functional distinction must be explicit');
assert.equal(rows[3][15].includes('99%') && rows[3][15].includes('assay basis'), true, 'panthenol assay uncertainty must be explicit');
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), [], 'functional routing must remain internally consistent');

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 9 PASS');
console.log(JSON.stringify({ candidateGroups: 3, catalogVariants: 6, identityCandidatesSupported: 3, supplierLotGradesVerified: 0, lotAssaysVerified: 0, primarySurfactantActiveMatterEligible: 0, hlbCmcEligible: 0 }, null, 2));
