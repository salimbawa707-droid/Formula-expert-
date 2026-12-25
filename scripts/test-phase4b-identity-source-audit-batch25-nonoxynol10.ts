import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch25-nonoxynol10-2026-12-26.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 25 must contain exactly one candidate group');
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
assert.equal(cells[0], 'MICG-116');
assert.equal(cells[1], '9016-45-9');
assert.equal(cells[2], 'Nonoxynol-10');
assert.equal(cells[4], 'np-10;np-10-tech;np-10-pure;np-10-sol');
assert(cells[11].includes('NONIONIC_NPE_FAMILY_SUPPORTED'));
assert(cells[12].includes('EXACT_GRADE_UNRESOLVED'));
assert(cells[13].includes('NOT_VERIFIED'));
assert(cells[14].includes('DO_NOT_CREDIT'));
assert(cells[15].includes('UNVERIFIED'));

const expectedDefaults: Record<string, number> = {
  'np-10': 100,
  'np-10-tech': 100,
  'np-10-pure': 100,
  'np-10-sol': 50
};
for (const [id, expectedDefault] of Object.entries(expectedDefaults)) {
  const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === id);
  assert(ingredient, id + ' must exist in canonical catalog');
  assert.equal(ingredient.casNumber, '9016-45-9');
  assert.equal(ingredient.inciName, 'Nonoxynol-10');
  assert.equal(ingredient.category, 'Nonionic Surfactant');
  assert.equal(ingredient.activeDefault, expectedDefault, 'catalog default is not supplier assay or matching-lot active matter evidence');
  assert.equal(ingredient.hlb, 13.3, 'catalog HLB is an unverified screening estimate, not a measured supplier property');
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have explicit fail-closed identity routing');
  assert.equal(route.routingClass, 'BLOCKED');
  assert.equal(route.role, 'IDENTITY_UNRESOLVED');
  assert.equal(route.chargeBehavior, 'UNRESOLVED');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not receive active-matter credit until exact grade evidence is resolved');
}
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), [], 'functional routing must remain internally consistent');
const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH25_NONOXYNOL10_2026-12-26.md', 'utf8');
assert(report.includes('average value of about 10 ethylene-oxide units'));
assert(report.includes('CAS alone does not encode a unique average EO number'));
assert(report.includes('high aquatic toxicity'));
assert(report.includes('Entry 46 restricts NPEs at or above 0.1%'));
assert(report.includes('Supplier-grade verification: **0/4**'));
assert(report.includes('HLB 13.3 is not supplier-verified'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 25 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 4, nonionicNpeFamilySupported: 1, exactCommercialGradeResolved: 0, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, independentAssays: 0, activeMatterEligible: 0, hlbEligible: 0, pureComponentCmcEligible: 0, formulaApprovals: 0 }, null, 2));
