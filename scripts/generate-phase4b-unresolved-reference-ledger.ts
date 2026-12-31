import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export interface UnresolvedReferenceInput {
  domain: string;
  reference: string;
  reason: string;
}

export interface UnresolvedReferenceLedgerRecord extends UnresolvedReferenceInput {
  id: string;
  occurrence: number;
  reasonClass: string;
  status: 'OPEN';
  nextAction: string;
}

export interface Phase4BUnresolvedReferenceLedger {
  schemaVersion: 1;
  ledgerStatus: 'OPEN_RECONCILIATION_REGISTER';
  sourceInventoryStatus: string;
  sourceScope: string;
  sourceCommit: string | null;
  sourceInventorySha256: string;
  sourceInventoryItems: number;
  unresolvedReferenceCount: number;
  reasonCounts: Record<string, number>;
  records: UnresolvedReferenceLedgerRecord[];
  limitations: string[];
}

const ACTIONS: Record<string, { reasonClass: string; nextAction: string }> = {
  DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING: {
    reasonClass: 'CANONICAL_SOURCE_MAPPING',
    nextAction: 'Map to a canonical source-register/evidence record; if unavailable, retain an explicit unmapped or historical-unavailable disposition.',
  },
  PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE: {
    reasonClass: 'HISTORICAL_PATH_RECONCILIATION',
    nextAction: 'Locate the exact historical artifact or document it as unavailable; do not substitute a current file without a demonstrated symbol/behavior crosswalk.',
  },
  EXTERNAL_URL_REQUIRES_SOURCE_AND_LICENSE_DISPOSITION: {
    reasonClass: 'SOURCE_IDENTITY_ACCESS_ARCHIVE_AND_RIGHTS',
    nextAction: 'Verify exact source identity and access; preserve permitted exact source bytes and SHA-256; record source-specific license/reuse decision.',
  },
  RIGHTS_DISPOSITION_REQUIRES_REVIEW: {
    reasonClass: 'SOURCE_SPECIFIC_RIGHTS_REVIEW',
    nextAction: 'Complete and record a source-specific rights/reuse decision; retain restricted or unknown status until supported.',
  },
  SOURCE_ARCHIVE_OR_ACCESS_GAP: {
    reasonClass: 'EXACT_BYTES_ARCHIVE_OR_ACCESS_DISPOSITION',
    nextAction: 'Acquire and hash exact source bytes only where permitted; otherwise record the access/archive blocker without substituting metadata hashes.',
  },
};

const sha256 = (value: string | Buffer): string =>
  createHash('sha256').update(value).digest('hex');

function reasonBase(reason: string): string {
  return reason.split(':', 1)[0];
}

export function buildPhase4BUnresolvedReferenceLedger(
  inventory: {
    status: string;
    scope: string;
    sourceCommit?: string | null;
    items: unknown[];
    unresolvedReferences: UnresolvedReferenceInput[];
  },
  inventoryBytes: Buffer,
): Phase4BUnresolvedReferenceLedger {
  if (!Array.isArray(inventory.items) || !Array.isArray(inventory.unresolvedReferences)) {
    throw new Error('Inventory must contain items and unresolvedReferences arrays.');
  }

  const sorted = [...inventory.unresolvedReferences].sort((a, b) =>
    [a.domain, a.reference, a.reason].join('|').localeCompare([b.domain, b.reference, b.reason].join('|')));
  const occurrences = new Map<string, number>();
  const records = sorted.map((item): UnresolvedReferenceLedgerRecord => {
    const key = [item.domain, item.reference, item.reason].join('|');
    const occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, occurrence);
    const base = reasonBase(item.reason);
    const action = ACTIONS[base] ?? {
      reasonClass: 'MANUAL_CLASSIFICATION_REQUIRED',
      nextAction: 'Review the unresolved reference and document an evidence-backed disposition; do not auto-resolve.',
    };
    return {
      id: `UNRES-${sha256(key).slice(0, 16).toUpperCase()}-${String(occurrence).padStart(2, '0')}`,
      domain: item.domain,
      reference: item.reference,
      reason: item.reason,
      occurrence,
      reasonClass: action.reasonClass,
      status: 'OPEN',
      nextAction: action.nextAction,
    };
  }).sort((a, b) => a.id.localeCompare(b.id));

  const reasonCounts: Record<string, number> = {};
  for (const item of inventory.unresolvedReferences) {
    const key = reasonBase(item.reason);
    reasonCounts[key] = (reasonCounts[key] ?? 0) + 1;
  }

  return {
    schemaVersion: 1,
    ledgerStatus: 'OPEN_RECONCILIATION_REGISTER',
    sourceInventoryStatus: inventory.status,
    sourceScope: inventory.scope,
    sourceCommit: inventory.sourceCommit ?? null,
    sourceInventorySha256: sha256(inventoryBytes),
    sourceInventoryItems: inventory.items.length,
    unresolvedReferenceCount: records.length,
    reasonCounts: Object.fromEntries(Object.entries(reasonCounts).sort(([a], [b]) => a.localeCompare(b))),
    records,
    limitations: [
      'This ledger tracks unresolved references only; it does not establish source identity, authenticity, rights, archive availability, or scientific validity.',
      'Every record is OPEN. No reference is marked resolved based on descriptive text, a public URL, a current-file guess, or a metadata hash.',
      'A historical path may be closed only by locating the exact artifact or documenting unavailability; a replacement requires an explicit evidence-backed equivalence crosswalk.',
      'External source bytes must be archived and hashed only where access and reuse rights permit.',
      'Exact duplicate inventory rows are preserved with occurrence numbers; their originating audit records must be distinguished before closure.',
    ],
  };
}

function argument(name: string, fallback: string): string {
  return process.argv.find(value => value.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
}

function main(): void {
  const inputPath = argument('input', 'evidence_vault/forensic_reports/generated/PHASE4B_SCOPE_INVENTORY_PARTIAL.json');
  const outputPath = argument('output', 'evidence_vault/forensic_reports/generated/PHASE4B_UNRESOLVED_REFERENCE_LEDGER.json');
  const inputBytes = readFileSync(resolve(process.cwd(), inputPath));
  const inventory = JSON.parse(inputBytes.toString('utf8'));
  const ledger = buildPhase4BUnresolvedReferenceLedger(inventory, inputBytes);
  const absoluteOutput = resolve(process.cwd(), outputPath);
  mkdirSync(dirname(absoluteOutput), { recursive: true });
  writeFileSync(absoluteOutput, `${JSON.stringify(ledger, null, 2)}\\n`);
  console.log(JSON.stringify({
    ledgerStatus: ledger.ledgerStatus,
    sourceCommit: ledger.sourceCommit,
    unresolvedReferenceCount: ledger.unresolvedReferenceCount,
    reasonCounts: ledger.reasonCounts,
    output: outputPath,
  }, null, 2));
}

if (import.meta.main) main();
