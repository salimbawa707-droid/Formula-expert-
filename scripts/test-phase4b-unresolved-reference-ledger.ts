import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildPhase4BUnresolvedReferenceLedger } from './generate-phase4b-unresolved-reference-ledger.ts';

const ledgerPath = 'evidence_vault/forensic_reports/generated/PHASE4B_UNRESOLVED_REFERENCE_LEDGER_2027-01-01.json';
const ledgerBytes = readFileSync(ledgerPath);
const ledger = JSON.parse(ledgerBytes.toString('utf8'));

assert.equal(ledger.schemaVersion, 1);
assert.equal(ledger.ledgerStatus, 'OPEN_RECONCILIATION_REGISTER');
assert.equal(ledger.sourceInventoryStatus, 'PARTIAL_SCOPE_INVENTORY');
assert.equal(ledger.sourceScope, 'NOT_YET_PHASE_4B_COMPLETE');
assert.equal(ledger.sourceCommit, '26185de34b85ba4f44111b13ce49ef550faa67fa');
assert.equal(ledger.sourceInventorySha256, 'ca90db788ba64f7bfe8b23a4398d3fb51885541b56f1344483ef98dcab1aab50');
assert.equal(ledger.sourceInventoryItems, 13436);
assert.equal(ledger.unresolvedReferenceCount, 99);
assert.deepEqual(ledger.reasonCounts, {
  DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING: 30,
  EXTERNAL_URL_REQUIRES_SOURCE_AND_LICENSE_DISPOSITION: 24,
  PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE: 27,
  RIGHTS_DISPOSITION_REQUIRES_REVIEW: 10,
  SOURCE_ARCHIVE_OR_ACCESS_GAP: 8,
});
assert.equal(ledger.records.length, 99);
assert.equal(new Set(ledger.records.map((row: { id: string }) => row.id)).size, 99);
assert.ok(ledger.records.every((row: { status: string }) => row.status === 'OPEN'));
assert.ok(ledger.records.every((row: { id: string; occurrence: number; domain: string; reference: string; reason: string }) => {
  const key = [row.domain, row.reference, row.reason].join('|');
  return row.id === `UNRES-${createHash('sha256').update(key).digest('hex').slice(0, 16).toUpperCase()}-${String(row.occurrence).padStart(2, '0')}`;
}));
assert.equal(ledger.records.filter((row: { occurrence: number }) => row.occurrence > 1).length, 5);
assert.ok(ledger.records.some((row: { reference: string; reasonClass: string }) =>
  row.reference === 'src/core/chemicalDictionary.ts' && row.reasonClass === 'HISTORICAL_PATH_RECONCILIATION'));
assert.ok(ledger.records.some((row: { reasonClass: string }) => row.reasonClass === 'SOURCE_SPECIFIC_RIGHTS_REVIEW'));
assert.ok(ledger.records.every((row: { nextAction: string }) => row.nextAction.length > 20));

const fixture = {
  status: 'PARTIAL_SCOPE_INVENTORY',
  scope: 'NOT_YET_PHASE_4B_COMPLETE',
  sourceCommit: 'fixture',
  items: [{}],
  unresolvedReferences: [
    { domain: 'd', reference: 'b', reason: 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE' },
    { domain: 'd', reference: 'a', reason: 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING' },
    { domain: 'd', reference: 'b', reason: 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE' },
  ],
};
const fixtureBytes = Buffer.from(JSON.stringify(fixture));
const first = buildPhase4BUnresolvedReferenceLedger(fixture, fixtureBytes);
const second = buildPhase4BUnresolvedReferenceLedger(fixture, fixtureBytes);
assert.deepEqual(first, second, 'ledger generation must be deterministic');
assert.equal(first.unresolvedReferenceCount, 3);
assert.equal(new Set(first.records.map(row => row.id)).size, 3);
assert.equal(first.records.filter(row => row.occurrence === 2).length, 1);
assert.equal(first.sourceInventorySha256, createHash('sha256').update(fixtureBytes).digest('hex'));

console.log('Phase 4B unresolved-reference ledger: 99-row snapshot, exact reason counts, stable IDs, duplicate preservation and fail-open status verified.');
