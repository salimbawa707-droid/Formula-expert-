import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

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

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch15-polyquaternium37-2026-12-08.csv';
const cells = parseCsvRow(readFileSync(csvPath, 'utf8').trim().split(/\r?\n/)[1]);
assert.equal(cells.length, 16);
assert.equal(cells[0], 'MICG-106');
assert.equal(cells[1], '26161-33-1');
assert.equal(cells[2], 'Polyquaternium-37');
assert.equal(cells[4], 'cationic-polymer-emulsion');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_CAS_INCI_MISMATCH_CORRECTED_IN_MASTER_LEDGER');
assert.equal(cells[11], 'CATIONIC_POLYMER_RHEOLOGY_MODIFIER_CONDITIONING_POLYMER_NOT_PRIMARY_SURFACTANT');
assert(cells[15].includes('9003-05-8'));
assert(cells[15].includes('activeDefault 30'));

const catalog = UNIVERSAL_INGREDIENTS.find(row => row.id === 'cationic-polymer-emulsion');
assert(catalog, 'Polyquaternium-37 catalog row must remain present');
assert.equal(catalog.inciName, 'Polyquaternium-37');
assert.equal(catalog.casNumber, '26161-33-1');
assert.equal(catalog.category, 'Polymer & Thickener');
assert.equal(catalog.activeDefault, 30, 'catalog default is preserved but not accepted as an assay');
assert.equal(resolveFunctionalRouting('cationic-polymer-emulsion'), null);
assert.equal(isIngredientSurfactantByRouting({ id: 'cationic-polymer-emulsion' }), false);

const master = readFileSync('evidence_vault/datasets/master_ingredient_identity_candidate_groups_2026-11-27.csv', 'utf8');
const masterRow = master.split(/\r?\n/).find(row => row.startsWith('"MICG-106"'));
assert(masterRow);
assert(masterRow.includes('"26161-33-1"'));
assert(masterRow.includes('SOURCE_SUPPORTED_CHEMICAL_IDENTITY_CANDIDATE'));
assert(!masterRow.includes('"9003-05-8"'));

const requests = readFileSync('evidence_vault/datasets/phase4b_supplier_grade_provenance_evidence_request_register_2026-11-27.csv', 'utf8');
const requestRow = requests.split(/\r?\n/).find(row => row.startsWith('"MICG-106"'));
assert(requestRow);
assert(requestRow.includes('"26161-33-1"'));
assert(requestRow.includes('9003-05-8'));
assert(requestRow.toLowerCase().includes('matching-lot coa'));

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH15_POLYQUATERNIUM_37_2026-12-08.md', 'utf8');
assert(report.includes('9003-05-8 identifies polyacrylamide'));
assert(report.includes('activeDefault: 30'));
assert(report.includes('50% gravimetric solids'));
assert(report.includes('0 matching-lot CoAs verified'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 15 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 1, identityCandidateSupported: 1, masterLedgerCasCorrected: 1, supplierGradesVerified: 0, matchingLotCoAsVerified: 0, primarySurfactantActiveMatterEligible: 0, formulaApprovals: 0 }, null, 2));
