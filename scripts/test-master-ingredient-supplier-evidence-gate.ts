import assert from 'node:assert/strict';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import {
  MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE,
  getMasterIngredientSupplierEvidenceGateSummary
} from '../src/data/masterIngredientSupplierEvidenceGate';
import { buildCommercialEvidenceProtocol } from '../src/data/commercialEvidenceProtocol';

const summary = getMasterIngredientSupplierEvidenceGateSummary();
assert.equal(summary.ingredientCount, UNIVERSAL_INGREDIENTS.length);
assert.equal(summary.uniqueIngredientIds, UNIVERSAL_INGREDIENTS.length);
assert.equal(summary.duplicateIngredientIds, 0);
assert.equal(MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.length, UNIVERSAL_INGREDIENTS.length);
assert(summary.publishedReferenceProfilesAvailable > 0);
assert.equal(summary.publishedReferenceProfilesOnly, summary.publishedReferenceProfilesAvailable);
assert.equal(summary.supplierTdsVerified, 0, 'no supplier TDS may be invented from public comparator data');
assert.equal(summary.supplierSdsVerified, 0, 'no supplier SDS may be inferred from chemical family identity');
assert.equal(summary.matchingLotCoAVerified, 0, 'no matching-lot CoA is present in the catalog');
assert.equal(summary.lotAssayVerified, 0, 'catalog activeDefault is not a lot-specific assay');
assert.equal(summary.namedFormulaApplicabilityValidated, 0, 'no formula applicability may be approved without named-formula test evidence');
assert.equal(summary.supplierContacted, 0, 'register must not claim suppliers were contacted');
assert.equal(summary.releaseApproved, 0, 'supplier-grade evidence gate must remain fail-closed');

for (const row of MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE) {
  assert.equal(row.supplierTdsState, 'NOT_PROVIDED');
  assert.equal(row.supplierSdsState, 'NOT_PROVIDED');
  assert.equal(row.lotCoAState, 'NOT_PROVIDED');
  assert.equal(row.formulaApplicabilityState, 'NOT_TESTED');
  assert.equal(row.releaseDecision, 'BLOCKED');
  assert(row.blockers.length >= 4, `${row.ingredientId} must preserve evidence blockers`);
}
const sles = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.ingredientId === 'sles-70');
assert.equal(sles?.publishedReferenceState, 'AVAILABLE_REFERENCE_ONLY');
assert.equal(sles?.publishedReferenceProfile?.referenceGrade, 'SLES 70% paste');
assert.equal(sles?.publishedReferenceProfile?.lotCoAStatus, 'UNVERIFIED');
assert.equal(sles?.supplierTdsState, 'NOT_PROVIDED');
assert.equal(sles?.lotCoAState, 'NOT_PROVIDED');
assert.equal(sles?.lotAssayPct, null);
assert.equal(sles?.releaseDecision, 'BLOCKED');
const sci = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.ingredientId === 'sci-85');
assert.equal(sci?.publishedReferenceState, 'AVAILABLE_REFERENCE_ONLY');
assert.equal(sci?.publishedReferenceProfile?.referenceGrade, 'Ecoori Supersurf SCI 85A powder');
assert.equal(sci?.publishedReferenceProfile?.supplierGradeStatus, 'UNVERIFIED');
assert.equal(sci?.publishedReferenceProfile?.lotCoAStatus, 'UNVERIFIED');
assert.equal(sci?.publishedReferenceProfile?.referenceValues.activeComponentMin.value, 84);
assert.equal(sci?.publishedReferenceProfile?.referenceValues.freeFattyAcids.value, '3.00 to 10.00');
assert.equal(sci?.publishedReferenceProfile?.referenceValues.waterMax.value, 1.5);
assert.equal(sci?.publishedReferenceProfile?.referenceValues.pH.value, '5.0 to 6.5');
assert(sci?.publishedReferenceProfile?.applicabilityNote.includes('typical guides'));
assert.equal(sci?.supplierTdsState, 'NOT_PROVIDED');
assert.equal(sci?.lotCoAState, 'NOT_PROVIDED');
assert.equal(sci?.lotAssayPct, null);
assert.equal(sci?.releaseDecision, 'BLOCKED');
const noReference = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.publishedReferenceState === 'NOT_AVAILABLE');
assert.ok(noReference, 'catalog must retain an explicit no-reference state for some ingredients');
assert.equal(noReference?.publishedReferenceProfile, null);
const apgProtocol = buildCommercialEvidenceProtocol('apg-0810');
assert.equal(apgProtocol?.referenceOnly, true);
assert.equal(apgProtocol?.referenceEvidenceClass, 'SUPPLIER_PUBLISHED_SPEC');
assert.ok(apgProtocol?.referenceSourceUrl.startsWith('https://'));
assert.ok(Object.keys(apgProtocol?.referenceValues ?? {}).length > 0);
assert.ok(apgProtocol?.referenceApplicabilityNote.length > 0);
assert.equal(apgProtocol?.supplierTdsState, 'NOT_PROVIDED');
assert.equal(apgProtocol?.lotCoAState, 'NOT_PROVIDED');
assert(apgProtocol?.releaseRule.includes('never a substitute for lot-specific CoA results'));
const ldao = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.ingredientId === 'lauryl-amine-oxide');
assert.equal(ldao?.chargeBehavior, 'PH_DEPENDENT_AMINE_OXIDE');
assert.equal(ldao?.identityRouteStatus, 'ROUTED');
const tallow = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.ingredientId === 'tallow-amine-oxide');
assert.equal(tallow?.identityRouteStatus, 'BLOCKED');
assert(tallow?.blockers.some(item => item.includes('Functional identity route is explicitly blocked')));
const ligno = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.find(row => row.ingredientId === 'lignosulfonate-na');
assert.equal(ligno?.functionalRole, 'POLYMERIC_DISPERSANT');

console.log('MASTER INGREDIENT SUPPLIER EVIDENCE GATE PASS');
console.log(JSON.stringify(summary, null, 2));
