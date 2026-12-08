import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch11-chloroxylenol-2026-12-08.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 11 must contain exactly one candidate group');
const cells = lines[1].split(',');
assert.equal(cells.length, 16, 'batch 11 ledger must have exactly 16 columns');
assert.equal(cells[0], '"MICG-102"');
assert.equal(cells[1], '"88-04-0"');
assert.equal(cells[4], '"pcmx-chloroxylenol"');
assert.equal(cells[10], '"IDENTITY_CANDIDATE_SUPPORTED"');
assert.equal(cells[11], '"PHENOLIC_ANTIMICROBIAL_NOT_CLEANSING_SURFACTANT"');
assert(cells[15].toLowerCase().includes('comparator'));
assert(cells[15].toLowerCase().includes('received lot'));

const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === 'pcmx-chloroxylenol');
assert(ingredient, 'catalog ingredient must exist');
assert.equal(ingredient.casNumber, '88-04-0');
assert.equal(ingredient.inciName, 'Chloroxylenol');
assert.equal(ingredient.category, 'Preservative & Biocide');
assert.equal(ingredient.activeDefault, 99, 'retain catalog value but never interpret it as verified assay');
assert.equal(resolveFunctionalRouting('pcmx-chloroxylenol'), null, 'biocide must not be assigned a primary surfactant route');
assert.equal(isIngredientSurfactantByRouting({ id: 'pcmx-chloroxylenol' }), false, 'biocide must not contribute to primary surfactant active matter');

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH11_CHLOROXYLENOL_2026-12-08.md', 'utf8');
assert(report.includes('0 received-lot assays verified'));
assert(report.includes('catalog activeDefault 99 are not evidence'));
assert(report.includes('No dose, formula compatibility, efficacy or regulatory claim is approved'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 11 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 1, identityCandidateSupported: 1, supplierGradesVerified: 0, receivedLotAssaysVerified: 0, primarySurfactantActiveMatterEligible: 0, efficacyOrRegulatoryClaimsApproved: 0 }, null, 2));
