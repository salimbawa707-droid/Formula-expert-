import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch17-pvp-k30-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 17 must contain exactly one candidate group');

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
assert.equal(cells[0], 'MICG-108');
assert.equal(cells[1], '9003-39-8');
assert.equal(cells[2], 'PVP');
assert.equal(cells[4], 'pvp-k30;pvp-k30-tech;pvp-k30-pure;pvp-k30-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_SOLUBLE_POLYVINYLPYRROLIDONE_PVP');
assert.equal(cells[11], 'WATER_SOLUBLE_POLYMER_DYE_TRANSFER_INHIBITOR_NOT_SURFACTANT');
assert(cells[15].toLowerCase().includes('k-value'));
assert(cells[15].toLowerCase().includes('anionic surfactants'));

const expectedDefaults: Record<string, number> = {
  'pvp-k30': 100,
  'pvp-k30-tech': 100,
  'pvp-k30-pure': 100,
  'pvp-k30-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9003-39-8');
  assert.equal(ingredient.inciName, 'PVP');
  assert.equal(ingredient.category, 'Polymer & Thickener');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not a polymer-solids assay');
  assert.equal(resolveFunctionalRouting(id), null);
  assert.equal(isIngredientSurfactantByRouting({ id }), false);
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH17_PVP_K30_2026-12-08.md', 'utf8');
assert(report.includes('0 matching-lot CoAs verified'));
assert(report.includes('Kollidon 30'));
assert(report.includes('Luviskol K30'));
assert(report.includes('anionic surfactants'));
assert(report.includes('activeDefault: 50'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 17 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, pvpIdentityCandidateSupported: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
