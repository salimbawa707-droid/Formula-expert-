import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch21-polysorbate80-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 21 must contain exactly one candidate group');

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

const cells = parseCsvRow(lines[1]);
assert.equal(cells.length, 16);
assert.equal(cells[0], 'MICG-112');
assert.equal(cells[1], '9005-65-6');
assert.equal(cells[2], 'Polysorbate 80');
assert.equal(cells[4], 'polysorbate-80;polysorbate-80-tech;polysorbate-80-pure;polysorbate-80-sol');
assert(cells[10].includes('MIXTURE'));
assert(cells[12].includes('NOT_SUPPLIER_ASSAYS'));
assert(cells[13].includes('CMC_NOT_ASSIGNED'));

const expectedDefaults: Record<string, number> = {
  'polysorbate-80': 100,
  'polysorbate-80-tech': 100,
  'polysorbate-80-pure': 100,
  'polysorbate-80-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9005-65-6');
  assert.equal(ingredient.inciName, 'Polysorbate 80');
  assert.equal(ingredient.category, 'Nonionic Surfactant');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not supplier assay or lot content');
  assert.equal(ingredient.hlb, 15.0, 'catalog HLB is nominal reference, not grade identity evidence');
  assert.equal(resolveFunctionalRouting(id), null, 'do not silently infer a production route from identity research');
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH21_POLYSORBATE_80_2026-12-26.md', 'utf8');
assert(report.includes('mixture of partial esters of fatty acids, mainly oleic acid'));
assert(report.includes('50 default does not prove 50% Polysorbate 80 solids'));
assert(report.includes('HLB 15.0 is a nominal formulation descriptor'));
assert(report.includes('No formula approval'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), [], 'existing functional routing must remain internally consistent');

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 21 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, identityCandidateSupported: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, supplierLotAssaysVerified: 0, explicitFunctionalRoutesAdded: 0, formulaApprovals: 0 }, null, 2));
