import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch22-styrene-acrylates-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 22 must contain exactly one candidate group');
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
assert.equal(cells.length, 16);
assert.equal(cells[0], 'MICG-113');
assert.equal(cells[1], '9010-92-8');
assert.equal(cells[2], 'Styrene/Acrylates Copolymer');
assert.equal(cells[4], 'opacifier-emulsion-30;opacifier-emulsion-30-tech;opacifier-emulsion-30-pure;opacifier-emulsion-30-sol');
assert(cells[10].includes('COUNTERION_AMBIGUITY'));
assert(cells[11].includes('NOT_PRIMARY_SURFACTANT'));
assert(cells[12].includes('NOT_VERIFIED'));
assert(cells[13].includes('NOT_APPLICABLE'));

const expectedDefaults: Record<string, number> = {
  'opacifier-emulsion-30': 30,
  'opacifier-emulsion-30-tech': 30,
  'opacifier-emulsion-30-pure': 30,
  'opacifier-emulsion-30-sol': 15
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9010-92-8');
  assert.equal(ingredient.inciName, 'Styrene/Acrylates Copolymer');
  assert.equal(ingredient.category, 'Additive & Performance');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not polymer-solids or lot assay evidence');
  assert.equal(ingredient.hlb, null, 'no HLB is assigned to this polymeric opacifier');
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
const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH22_STYRENE_ACRYLATES_2026-12-26.md', 'utf8');
assert(report.includes('cannot be resolved from CAS plus INCI alone'));
assert(report.includes('0/4 grades'));
assert(report.includes('not as LAS, SLES, AOS'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 22 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, familyIdentitySupported: 1, exactCommercialIdentityResolved: 0, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, hlbCmcEligible: 0, formulaApprovals: 0 }, null, 2));
