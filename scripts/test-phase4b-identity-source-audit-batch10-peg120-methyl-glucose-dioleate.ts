import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = fileURLToPath(new URL('../evidence_vault/datasets/phase4b_identity_source_audit_batch10-peg120-methyl-glucose-dioleate-2026-12-08.csv', import.meta.url));
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 10 must contain exactly one candidate group');
const cells = lines[1].split(',');
assert.equal(cells.length, 16, 'batch 10 ledger must have exactly 16 columns');
assert.equal(cells[0], '"MICG-101"');
assert.equal(cells[1], '"86893-19-8"');
assert.equal(cells[4], '"peg-120-thickener"');
assert.equal(cells[10], '"IDENTITY_CANDIDATE_SUPPORTED"');
assert.equal(cells[11], '"NONIONIC_VISCOSITY_BUILDER_NOT_PRIMARY_SURFACTANT"');
assert(cells[15].toLowerCase().includes('comparator'));
assert(cells[15].toLowerCase().includes('received lot'));

const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === 'peg-120-thickener');
assert(ingredient, 'catalog ingredient must exist');
assert.equal(ingredient.casNumber, '86893-19-8');
assert.equal(ingredient.inciName, 'PEG-120 Methyl Glucose Dioleate');
assert.equal(ingredient.category, 'Polymer & Thickener');
assert.equal(resolveFunctionalRouting('peg-120-thickener'), null, 'thickener must not be assigned a primary surfactant route');
assert.equal(isIngredientSurfactantByRouting({ id: 'peg-120-thickener' }), false, 'thickener must not contribute to primary surfactant active matter');

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH10_PEG120_METHYL_GLUCOSE_DIOLEATE_2026-12-08.md', 'utf8');
assert(report.includes('0 received-lot assays verified'));
assert(report.includes('Catalog `activeDefault: 100` is not an assay'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 10 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 1, identityCandidateSupported: 1, supplierGradesVerified: 0, receivedLotAssaysVerified: 0, primarySurfactantActiveMatterEligible: 0, hlbCmcEligible: 0 }, null, 2));
