import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch19-hpmc-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 19 must contain exactly one candidate group');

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
assert.equal(cells[0], 'MICG-110');
assert.equal(cells[1], '9004-65-3');
assert.equal(cells[2], 'Hydroxypropyl Methylcellulose');
assert.equal(cells[4], 'hpmc-100k;hpmc-100k-tech;hpmc-100k-pure;hpmc-100k-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_HYPROMELLOSE_HPMC_CAS_9004_65_3');
assert.equal(cells[11], 'NONIONIC_CELLULOSE_ETHER_POLYMER_THICKENER_NOT_PRIMARY_SURFACTANT');
assert(cells[14].includes('TDS_SDS'));
assert(cells[15].includes('100000-cps'));
assert(cells[15].includes('activeDefault 50'));

const expectedDefaults: Record<string, number> = {
  'hpmc-100k': 100,
  'hpmc-100k-tech': 100,
  'hpmc-100k-pure': 100,
  'hpmc-100k-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9004-65-3');
  assert.equal(ingredient.inciName, 'Hydroxypropyl Methylcellulose');
  assert.equal(ingredient.category, 'Polymer & Thickener');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not polymer assay or verified solution solids');
  assert.equal(resolveFunctionalRouting(id), null, 'HPMC must not be misrouted as a primary surfactant');
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not count as primary surfactant active matter');
}

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH19_HPMC_2026-12-26.md', 'utf8');
assert(report.includes('0 matching-lot CoAs verified'));
assert(report.includes('substitution type'));
assert(report.includes('100,000 cps'));
assert(report.includes('50% is not verified HPMC solids'));
assert(report.includes('not a primary detergent surfactant'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 19 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, hpmcIdentityCandidateSupported: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, hlbCmcEligible: 0, formulaApprovals: 0 }, null, 2));
