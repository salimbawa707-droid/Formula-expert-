import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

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

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch13-triacylglycerol-lipase-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 13 must contain exactly one candidate group');
const cells = parseCsvRow(lines[1]);
assert.equal(cells.length, 16);
assert.equal(cells[0], 'MICG-104');
assert.equal(cells[1], '9001-62-1');
assert.equal(cells[4], 'lipase-liquid;lipase-liquid-tech;lipase-liquid-pure;lipase-liquid-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_ENZYME_CLASS');
assert.equal(cells[11], 'TRIACYLGLYCEROL_LIPASE_EC_3_1_1_3_ENZYME_NOT_SURFACTANT');
assert(cells[15].toLowerCase().includes('supplier-defined unit'), 'lipase activity must use the exact supplier-defined activity unit');
assert(cells[14].includes('MATCHING_LOT_ACTIVITY_COA'), 'grade disposition must explicitly require a matching-lot activity CoA');

const expectedDefaults: Record<string, number> = {
  'lipase-liquid': 100,
  'lipase-liquid-tech': 100,
  'lipase-liquid-pure': 100,
  'lipase-liquid-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9001-62-1');
  assert.equal(ingredient.inciName, 'Triacylglycerol Lipase');
  assert.equal(ingredient.category, 'Enzymes');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not enzyme potency');
  assert.equal(resolveFunctionalRouting(id), null, id + ' must not be assigned a primary surfactant route');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not contribute to surfactant active matter');
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH13_TRIACYLGLYCEROL_LIPASE_2026-12-08.md', 'utf8');
assert(report.includes('0 matching-lot activity CoAs verified'));
assert(report.includes('activity is not surfactant active matter'));
assert(report.includes('activeDefault values of 100'));
assert(report.includes('50 on the solution variant'));
assert(report.includes('respiratory sensitization H334'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 13 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, enzymeClassIdentitySupported: 1, supplierGradesVerified: 0, matchingLotActivityCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
