import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch24-subtilisin-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 24 must contain exactly one candidate group');
function parseCsvRow(line: string): string[] {
  const cells: string[] = []; let value = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && quoted && line[i + 1] === '"') { value += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { cells.push(value); value = ''; }
    else value += ch;
  }
  assert.equal(quoted, false, 'CSV row must not contain unterminated quotes');
  cells.push(value); return cells;
}
const cells = parseCsvRow(lines[1]);
assert.equal(cells.length, 18);
assert.equal(cells[0], 'MICG-115');
assert.equal(cells[1], '9014-01-1');
assert.equal(cells[2], 'Subtilisin');
assert.equal(cells[4], 'protease-liquid;protease-liquid-tech;protease-liquid-pure;protease-liquid-sol');
assert(cells[11].includes('SUBTILISIN_FAMILY_SUPPORTED'));
assert(cells[12].includes('NOT_SURFACTANT'));
assert(cells[13].includes('NOT_ENZYME_ACTIVITY'));
assert(cells[14].includes('NEVER_COUNT'));
assert(cells[15].includes('NOT_APPLICABLE'));

const expectedDefaults: Record<string, number> = {
  'protease-liquid': 100,
  'protease-liquid-tech': 100,
  'protease-liquid-pure': 100,
  'protease-liquid-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9014-01-1');
  assert.equal(ingredient.inciName, 'Subtilisin');
  assert.equal(ingredient.category, 'Enzymes');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not protease activity, protein assay or lot potency evidence');
  assert.equal(ingredient.hlb, null, 'HLB is not applicable to an enzyme preparation');
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have explicit fail-closed identity routing');
  assert.equal(route.routingClass, 'BLOCKED');
  assert.equal(route.role, 'IDENTITY_UNRESOLVED');
  assert.equal(route.chargeBehavior, 'UNRESOLVED');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must never count as primary surfactant active matter');
}
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), [], 'functional routing must remain internally consistent');
const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH24_SUBTILISIN_2026-12-26.md', 'utf8');
assert(report.includes('EC 3.4.21.62 is an enzyme family/activity designation'));
assert(report.includes('Savinase / Alcalase'));
assert(report.includes('casein'));
assert(report.includes('Kunitz units'));
assert(report.includes('respiratory sensitization'));
assert(report.includes('Supplier-grade verification: 0/4'));
assert(report.includes('No exact detergent-grade enzyme activity'));
assert(report.includes('No dose-response, wash-condition benefit'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 24 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, subtilisinFamilyIdentitySupported: 1, exactCommercialProductResolved: 0, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, activityAssaysVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
