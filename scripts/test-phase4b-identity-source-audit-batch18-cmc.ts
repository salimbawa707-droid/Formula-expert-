import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch18-cmc-cellulose-gum-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 18 must contain exactly one candidate group');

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
assert.equal(cells[0], 'MICG-109');
assert.equal(cells[1], '9004-32-4');
assert.equal(cells[2], 'Cellulose Gum');
assert.equal(cells[4], 'cmc-technical;cmc-technical-tech;cmc-technical-pure;cmc-technical-sol');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_SODIUM_CARBOXYMETHYL_CELLULOSE_CAS_9004_32_4');
assert.equal(cells[11], 'ANIONIC_POLYMERIC_DISPERSANT_AND_ANTI_REDEPOSITION_AGENT_NOT_SURFACTANT');
assert(cells[15].toLowerCase().includes('degree of substitution'));
assert(cells[15].includes('activeDefault 50'));

const expectedDefaults: Record<string, number> = {
  'cmc-technical': 100,
  'cmc-technical-tech': 100,
  'cmc-technical-pure': 100,
  'cmc-technical-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9004-32-4');
  assert.equal(ingredient.inciName, 'Cellulose Gum');
  assert.equal(ingredient.category, 'Polymer & Thickener');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not a polymer-solids or lot assay');
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have an explicit polymeric dispersant route');
  assert.equal(route.role, 'POLYMERIC_DISPERSANT');
  assert.equal(route.routingClass, 'ANIONIC');
  assert.equal(route.chargeBehavior, 'FIXED_ANIONIC');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not count as primary surfactant active matter');
}

assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), [], 'functional routing must remain internally consistent');
const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH18_CMC_CELLULOSE_GUM_2026-12-08.md', 'utf8');
assert(report.includes('0 matching-lot CoAs verified'));
assert(report.includes('degree of substitution'));
assert(report.includes('not a primary detergent surfactant'));
assert(report.includes('activeDefault: 50'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 18 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, identityCandidateSupported: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, hlbCmcEligible: 0, formulaApprovals: 0 }, null, 2));
