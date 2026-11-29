import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AUTHORITATIVE_EVIDENCE_REGISTRY } from '../src/data/scientificEvidenceRegistry';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch8-stpp-glycolic-pine-oil-2026-11-29.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 4, 'batch 8 must contain exactly three candidate groups');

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
assert(rows.every(row => row.length === 16), 'batch 8 ledger must have exactly 16 columns');
assert.deepEqual(rows[0], [
  'candidate_group_id','cas_number','inci_name','catalog_record_count','ingredient_ids','catalog_classes',
  'identity_source_1','identity_source_2','identity_source_3','identity_source_4','identity_disposition',
  'routing_disposition','active_matter_disposition','hlb_cmc_disposition','grade_disposition','notes'
]);

const groups = [
  { id: 'MICG-095', cas: '7758-29-4', ids: ['stpp-94','stpp-94-tech','stpp-94-pure','stpp-94-sol'], source: 'fao.org' },
  { id: 'MICG-096', cas: '79-14-1', ids: ['glycolic-acid-70'], source: 'pubchem.ncbi.nlm.nih.gov' },
  { id: 'MICG-097', cas: '8002-09-3', ids: ['pine-oil-85'], source: 'cdxapps.epa.gov' }
];

for (const group of groups) {
  const row = rows.find(candidate => candidate[0] === group.id);
  assert(row, group.id + ' must exist in evidence ledger');
  assert.equal(row[1], group.cas, group.id + ' CAS must be in the explicit CAS column');
  assert(group.ids.every(id => row[4].split(';').includes(id)), group.id + ' must enumerate every catalog variant');
  assert(row.slice(6, 10).some(source => source.includes(group.source)), group.id + ' must cite the designated identity source');
  for (const id of group.ids) {
    assert.equal(resolveFunctionalRouting(id), null, id + ' is a non-surfactant and must not receive a surfactant functional route');
    assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must never count toward active surfactant totals');
  }
}

const stppEvidence = AUTHORITATIVE_EVIDENCE_REGISTRY['EVID-STPP-94-SPEC'];
assert(stppEvidence, 'STPP capacity evidence record must remain discoverable for crosswalk audit');
assert.equal(stppEvidence.ingredientId, 'stpp-granular-94');
assert(!groups[0].ids.includes(stppEvidence.ingredientId), 'STPP commercial capacity evidence must not silently bind to stpp-94 catalog variants');
assert.equal(validateFunctionalRoutingAgainstCatalog().length, 0, 'functional routing must remain internally consistent');

const stppRow = rows.find(row => row[0] === 'MICG-095')!;
const glycolicRow = rows.find(row => row[0] === 'MICG-096')!;
const pineRow = rows.find(row => row[0] === 'MICG-097')!;
assert(stppRow[15].includes('phosphate-free'), 'STPP phosphate-free incompatibility must be recorded');
assert(glycolicRow[15].includes('70%') && glycolicRow[15].includes('lot'), 'glycolic acid assay/lot uncertainty must be explicit');
assert(pineRow[15].includes('varying') && pineRow[15].includes('85%'), 'pine-oil UVCB composition variability and 85% uncertainty must be explicit');

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 8 PASS');
console.log(JSON.stringify({ candidateGroups: 3, catalogVariants: 6, supplierLotGradesVerified: 0, concentrationClaimsVerified: 0, surfactantRoutingDecisionsAdded: 0, activeSurfactantEligible: 0, stppEvidenceCrosswalkMismatchDetected: true }, null, 2));
