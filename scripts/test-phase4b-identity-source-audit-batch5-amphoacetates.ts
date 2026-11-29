import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFormulaIntelligenceRouting, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch5_amphoacetates_2026-11-29.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 4, 'batch 5 must contain exactly three candidate groups');
assert(lines.every(line => line.split(',').length === 16), 'batch 5 ledger must retain 16 columns');

const unresolved = ['sodium-amphoacetate-40','sodium-amphoacetate-40-tech','sodium-amphoacetate-40-pure','sodium-amphoacetate-40-sol'];
for (const id of unresolved) {
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have an explicit routing decision');
  assert.equal(route.routingClass, 'BLOCKED');
  assert.equal(route.role, 'IDENTITY_UNRESOLVED');
  assert.equal(route.chargeBehavior, 'UNRESOLVED');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  assert(route.identityScope.includes('68604-71-7'));
  assert(route.sourceUrls.some(url => url.includes('eur-lex.europa.eu')));
  assert.equal(isIngredientSurfactantByRouting({ id }), false, id + ' must not count as a formula surfactant');
  const intelligence = resolveFormulaIntelligenceRouting(id);
  assert(intelligence);
  assert.equal(intelligence.identityBlocked, true);
  assert.equal(intelligence.chargeLabel, 'Unresolved — blocked');
}

for (const id of ['disodium-amphodiacetate','disodium-amphodiacetate-tech','disodium-amphodiacetate-pure','disodium-amphodiacetate-sol']) {
  const route = resolveFunctionalRouting(id);
  assert(route, id + ' must have an explicit family route');
  assert.equal(route.routingClass, 'AMPHOTERIC');
  assert.equal(route.role, 'IDENTITY_UNRESOLVED', 'family identity must not be mistaken for grade approval');
  assert.equal(route.activeMatterEligible, false);
  assert.equal(route.hlbEligible, false);
  assert.equal(route.pureComponentCmcEligible, false);
  const intelligence = resolveFormulaIntelligenceRouting(id);
  assert(intelligence);
  assert.equal(intelligence.identityBlocked, true, 'family-level identity must not unlock grade-specific model use');
}
assert.deepEqual(validateFunctionalRoutingAgainstCatalog(), []);
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 5 PASS');
console.log(JSON.stringify({ candidateGroups: 3, catalogVariants: 12, familyIdentitySupported: 2, catalogIdentityConflictsBlocked: 1, automaticCasCorrections: 0, supplierGradeApprovals: 0, lotAssaysVerified: 0 }, null, 2));
