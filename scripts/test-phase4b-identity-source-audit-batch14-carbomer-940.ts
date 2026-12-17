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

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch14-carbomer-940-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 14 must contain exactly one candidate group');
const cells = parseCsvRow(lines[1]);
assert.equal(cells.length, 16, 'batch 14 ledger must have exactly 16 columns');
assert.equal(cells[0], 'MICG-105');
assert.equal(cells[1], '9003-01-4');
assert.equal(cells[2], 'Carbomer');
assert.equal(cells[4], 'carbomer-940;carbomer-940-tech;carbomer-940-pure;carbomer-940-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_CROSS_LINKED_POLYACRYLIC_ACID_CARBOMER_FAMILY');
assert.equal(cells[11], 'POLYMERIC_RHEOLOGY_MODIFIER_NOT_SURFACTANT');
assert.equal(cells[12], 'NOT_ELIGIBLE_FOR_SURFACTANT_ACTIVE_MATTER_POLYMER_SOLIDS_REQUIRE_EXACT_GRADE_ASSAY');
assert(cells[15].toLowerCase().includes('matching lot coa'));
assert(cells[15].toLowerCase().includes('does not verify'));
assert(cells[15].toLowerCase().includes('unverified defaults'));

const expectedDefaults: Record<string, number> = {
  'carbomer-940': 100,
  'carbomer-940-tech': 100,
  'carbomer-940-pure': 100,
  'carbomer-940-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9003-01-4');
  assert.equal(ingredient.inciName, 'Carbomer');
  assert.equal(ingredient.category, 'Polymer & Thickener');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not a polymer-solids assay');
  assert.equal(resolveFunctionalRouting(id), null, id + ' must not be assigned a primary surfactant route');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not contribute to surfactant active matter');
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH14_CARBOMER_940_2026-12-08.md', 'utf8');
assert(report.includes('0 matching-lot CoAs verified'));
assert(report.includes('activeDefault: 100'));
assert(report.includes('activeDefault: 50'));
assert(report.includes('not evidence that the supplied solution contains 50% polymer solids'));
assert(report.includes('Polymer solids are not surfactant active matter'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 14 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, polymerFamilyIdentityCandidateSupported: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
