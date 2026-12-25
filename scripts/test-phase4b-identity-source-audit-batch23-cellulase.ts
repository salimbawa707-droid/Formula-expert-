import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch23-cellulase-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 23 must contain exactly one candidate group');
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
assert.equal(cells[0], 'MICG-114');
assert.equal(cells[1], '9012-54-8');
assert.equal(cells[2], 'Cellulase');
assert.equal(cells[4], 'cellulase-liquid;cellulase-liquid-tech;cellulase-liquid-pure;cellulase-liquid-sol');
assert(cells[11].includes('ACTIVITY_FAMILY_SUPPORTED'));
assert(cells[12].includes('NOT_PRIMARY_SURFACTANT'));
assert(cells[13].includes('NOT_ACTIVITY_UNITS'));
assert(cells[14].includes('NEVER_COUNT'));
assert(cells[15].includes('NOT_APPLICABLE'));

const expectedDefaults: Record<string, number> = {
  'cellulase-liquid': 100,
  'cellulase-liquid-tech': 100,
  'cellulase-liquid-pure': 100,
  'cellulase-liquid-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9012-54-8');
  assert.equal(ingredient.inciName, 'Cellulase');
  assert.equal(ingredient.category, 'Enzymes');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not cellulase activity or lot potency evidence');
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
const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH23_CELLULASE_2026-12-26.md', 'utf8');
assert(report.includes('CAS identifies an activity family, not one universal protein'));
assert(report.includes('not cellulase activity units'));
assert(report.includes('CU, EBU, CMCU, ECU'));
assert(report.includes('never add enzyme mass or protein mass'));
assert(report.includes('Supplier-grade verification: 0/4'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 23 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, activityFamilyIdentitySupported: 1, exactCommercialPreparationResolved: 0, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, activityAssaysVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
