import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIngredientSurfactantByRouting, resolveFunctionalRouting } from '../src/data/ingredientFunctionalRouting';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch16-poloxamer-184-2026-12-08.csv';
const lines = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(lines.length, 2, 'batch 16 must contain exactly one candidate group');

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
assert.equal(cells[0], 'MICG-107');
assert.equal(cells[1], '9003-11-6');
assert.equal(cells[2], 'Poloxamer 184');
assert.equal(cells[4], 'pluronic-pe-6400');
assert.equal(cells[10], 'IDENTITY_CANDIDATE_SUPPORTED_POLOXAMER_184_EO_PO_EO_BLOCK_COPOLYMER');
assert.equal(cells[11], 'LOW_FOAM_NONIONIC_SURFACTANT_CLASS_SUPPORTED_BUT_FUNCTIONAL_ROUTING_UNMAPPED');
assert(cells[15].toLowerCase().includes('low-foaming'));
assert(cells[15].toLowerCase().includes('not zero-foam'));

const ingredient = UNIVERSAL_INGREDIENTS.find(row => row.id === 'pluronic-pe-6400');
assert(ingredient, 'Poloxamer 184 catalog record must exist');
assert.equal(ingredient.casNumber, '9003-11-6');
assert.equal(ingredient.inciName, 'Poloxamer 184');
assert.equal(ingredient.category, 'Nonionic Surfactant');
assert.equal(ingredient.activeDefault, 100, 'catalog default is not matching-lot assay');
assert.equal(ingredient.hlb, 15, 'catalog HLB is retained but not grade-verified');
assert.equal(resolveFunctionalRouting('pluronic-pe-6400'), null, 'current routing gap must remain explicit until separately reviewed');
assert.equal(isIngredientSurfactantByRouting({ id: 'pluronic-pe-6400' }), false, 'unmapped ingredient must not receive automatic surfactant credit');

const report = readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH16_POLOXAMER_184_2026-12-08.md', 'utf8');
assert(report.includes('low-foaming nonionic EO/PO block-copolymer surfactant'));
assert(report.includes('not zero-foam'));
assert(report.includes('routing gap'));
assert(report.includes('activeDefault: 100'));
assert(report.includes('hlb: 15.0'));
assert(report.includes('Phase 4B remains OPEN; Phase 5 remains LOCKED'));

console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 16 PASS');
console.log(JSON.stringify({ candidateGroups: 1, catalogRecords: 1, surfactantClassSupported: 1, routingMapped: 0, supplierLotsVerified: 0, matchingLotCoAsVerified: 0, activeMatterCreditGranted: 0, formulaApprovals: 0 }, null, 2));
