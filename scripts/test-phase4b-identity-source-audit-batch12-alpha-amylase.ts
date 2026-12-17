import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch12-alpha-amylase-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 12 must contain exactly one candidate group');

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
assert.equal(cells.length, 16, 'batch 12 ledger must have exactly 16 columns');
assert.equal(cells[0], 'MICG-103');
assert.equal(cells[1], '9000-90-2');
assert.equal(cells[4], 'amylase-liquid;amylase-liquid-tech;amylase-liquid-pure;amylase-liquid-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_ENZYME_CLASS');
assert.equal(cells[11], 'ALPHA_AMYLASE_ENZYME_NOT_SURFACTANT_OR_CLEANSING_ACTIVE');
assert(cells[15].toLowerCase().includes('activity units'));
assert(cells[14].includes('MATCHING_LOT_COA'), 'grade disposition must explicitly require a matching-lot CoA');

const expectedDefaults: Record<string, number> = { 'amylase-liquid': 100, 'amylase-liquid-tech': 100, 'amylase-liquid-pure': 100, 'amylase-liquid-sol': 50 };
const ids = Object.keys(expectedDefaults);
for (const id of ids) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9000-90-2');
  assert.equal(ingredient.inciName, 'Alpha-Amylase');
  assert.equal(ingredient.category, 'Enzymes');
  assert.equal(ingredient.activeDefault, expectedDefaults[id], 'catalog default must remain visible but is not enzyme potency');
  assert.equal(resolveFunctionalRouting(id), null, id + ' must not be assigned a primary surfactant route');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not contribute to surfactant active matter');
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH12_ALPHA_AMYLASE_2026-12-08.md', 'utf8');
assert(report.includes('0 matching-lot activity CoAs verified'));
assert(report.includes('Enzyme mass fraction and enzyme activity are different quantities'));
assert(report.includes('activeDefault 100'));
assert(report.includes('50 on the solution variant'));
assert(report.includes('respiratory sensitization (H334)'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 12 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, enzymeClassIdentitySupported: 1, supplierGradesVerified: 0, matchingLotActivityCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
