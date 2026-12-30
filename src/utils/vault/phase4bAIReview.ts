import type { AIReviewGateRecord, AIReviewPassRecord } from '../../domain/vault/types.ts';

export interface DerivedAIReviewMetrics {
  coveragePct: number;
  unresolvedDiscrepancyCount: number;
  requiredChecklistItems: number;
  reviewedChecklistItems: number;
}

const SHA256 = /^[a-f0-9]{64}$/i;
const isSafeReviewRef = (value: string): boolean =>
  value.startsWith('evidence_vault/ai_review/') &&
  !value.includes('\\') &&
  /^[A-Za-z0-9._/-]+$/.test(value) &&
  value.split('/').every(segment => segment.length > 0 && segment !== '.' && segment !== '..');
const ISO_TIMESTAMP_WITH_TIMEZONE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|([+-])(\d{2}):(\d{2}))$/;

const safeTime = (value: string): number => {
  const match = typeof value === 'string' ? ISO_TIMESTAMP_WITH_TIMEZONE.exec(value) : null;
  if (!match) return Number.NaN;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText,
    fractionText, zone, offsetSign, offsetHourText, offsetMinuteText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const second = Number(secondText);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1] ||
      hour > 23 || minute > 59 || second > 59) {
    return Number.NaN;
  }

  let offsetMinutes = 0;
  if (zone !== 'Z') {
    const offsetHour = Number(offsetHourText);
    const offsetMinute = Number(offsetMinuteText);
    if (offsetHour > 23 || offsetMinute > 59) return Number.NaN;
    offsetMinutes = (offsetHour * 60 + offsetMinute) * (offsetSign === '+' ? 1 : -1);
  }

  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second, 0);
  const fractionalMilliseconds = fractionText ? Number(`0.${fractionText}`) * 1000 : 0;
  const timestamp = date.getTime() + fractionalMilliseconds - offsetMinutes * 60_000;
  return Number.isFinite(timestamp) ? timestamp : Number.NaN;
};

export function deriveAIReviewMetrics(review: AIReviewGateRecord): DerivedAIReviewMetrics {
  const required = review.manifestChecklist.filter(item => item.required);
  const passA = review.reviewPasses.find(pass => pass.method === 'SOURCE_FIRST_TRANSCRIPTION');
  const passB = review.reviewPasses.find(pass => pass.method === 'INDEPENDENT_SOURCE_RECHECK');
  const reviewedA = new Set(passA?.reviewedItemIds ?? []);
  const reviewedB = new Set(passB?.reviewedItemIds ?? []);
  const reviewedChecklistItems = required.filter(item => reviewedA.has(item.id) && reviewedB.has(item.id)).length;
  const coveragePct = required.length === 0 ? 0 : (reviewedChecklistItems / required.length) * 100;
  const unresolvedDiscrepancyCount = review.discrepancyLedger.filter(item => item.status === 'OPEN').length;
  return { coveragePct, unresolvedDiscrepancyCount, requiredChecklistItems: required.length, reviewedChecklistItems };
}

export function validatePhase4BAIReview(
  review: AIReviewGateRecord | undefined,
  registeredReferenceIds: ReadonlySet<string>
): { passed: boolean; reason: string; metrics?: DerivedAIReviewMetrics } {
  const fail = (reason: string) => ({ passed: false, reason });
  if (!review) return fail('AI review record is missing.');
  if (review.status !== 'PASSED') return fail('AI review status is not PASSED.');
  if (review.scope !== 'PHASE_4B_COMPLETE') return fail('AI review scope is not the complete Phase 4B checklist.');
  if (!review.protocolVersion.trim()) return fail('AI review protocol version is missing.');
  if (review.humanReviewPerformed !== false) return fail('AI-only review must preserve humanReviewPerformed=false.');
  if (review.artifactIntegrityStatus !== 'VERIFIED') {
    return fail('Committed AI review artifact bytes have not passed exact-commit integrity validation.');
  }
  if (review.automatedValidationStatus !== 'PASSED' || review.sourceHashesPinned !== true) {
    return fail('AI review automated validation or source pinning has not passed.');
  }
  if (!Array.isArray(review.evidenceRefs) || review.evidenceRefs.length < 2 ||
      new Set(review.evidenceRefs).size !== review.evidenceRefs.length ||
      review.evidenceRefs.some(ref => !registeredReferenceIds.has(ref))) {
    return fail('AI review requires at least two unique registered evidence references.');
  }
  if (!Array.isArray(review.manifestChecklist) || review.manifestChecklist.length === 0 ||
      review.manifestChecklist.some(item => !item.id.trim() || !item.sourceRef.trim() || !SHA256.test(item.sourceSha256)) ||
      new Set(review.manifestChecklist.map(item => item.id)).size !== review.manifestChecklist.length) {
    return fail('AI review manifest checklist is missing, invalid, or contains duplicate item IDs.');
  }
  if (!Array.isArray(review.discrepancyLedger) ||
      new Set(review.discrepancyLedger.map(item => item.id)).size !== review.discrepancyLedger.length ||
      review.discrepancyLedger.some(item => !item.id.trim() || !item.itemId.trim() || !['OPEN', 'RESOLVED'].includes(item.status))) {
    return fail('AI review discrepancy ledger is invalid.');
  }
  if (!Array.isArray(review.reviewPasses) || review.reviewPasses.length !== 2) {
    return fail('Exactly two independent AI review passes are required.');
  }
  const passA = review.reviewPasses.find(pass => pass.method === 'SOURCE_FIRST_TRANSCRIPTION');
  const passB = review.reviewPasses.find(pass => pass.method === 'INDEPENDENT_SOURCE_RECHECK');
  if (!passA || !passB) return fail('Both source-first and independent source re-check passes are required.');
  if (!passA.executionId.trim() || !passB.executionId.trim() || passA.executionId === passB.executionId) {
    return fail('Pass A and Pass B must have distinct, non-empty execution IDs.');
  }
  if (!passA.sessionId.trim() || !passB.sessionId.trim() || passA.sessionId === passB.sessionId) {
    return fail('Pass A and Pass B must have distinct, non-empty session IDs.');
  }
  if (!passA.reviewerTool.trim() || !passB.reviewerTool.trim()) return fail('Both AI reviewer tool identities are required.');
  if (passA.reviewerTool.trim().toLowerCase() === passB.reviewerTool.trim().toLowerCase()) {
    return fail('Pass A and Pass B must use distinct AI reviewer tools.');
  }
  if (!passA.reviewerModel.trim() || !passB.reviewerModel.trim()) return fail('Both AI model identities are required.');
  if (!passA.blindToOtherPasses || !passB.blindToOtherPasses) return fail('Both declared passes must be blind; execution receipts are separately required.');
  for (const [label, pass] of [['A', passA], ['B', passB]] as const) {
    if (![pass.startedAt, pass.completedAt].every(value => Number.isFinite(safeTime(value)))) {
      return fail(`Pass ${label} timestamps must be valid ISO timestamps.`);
    }
    if (safeTime(pass.completedAt) < safeTime(pass.startedAt)) return fail(`Pass ${label} completion precedes its start.`);
    if (![pass.sourceManifestSha256, pass.promptSha256, pass.inputBundleSha256, pass.protocolVersionHash,
          pass.resultSha256, pass.executionReceiptSha256].every(hash => SHA256.test(hash))) {
      return fail(`Pass ${label} is missing a valid pinned SHA-256 hash.`);
    }
    if (![pass.sourceManifestRef, pass.promptRef, pass.inputBundleRef, pass.protocolVersionRef,
          pass.resultArtifactRef, pass.executionReceiptRef].every(isSafeReviewRef)) {
      return fail(`Pass ${label} references an unsafe artifact path outside the AI review vault.`);
    }
    if (!Array.isArray(pass.reviewedItemIds) || new Set(pass.reviewedItemIds).size !== pass.reviewedItemIds.length) {
      return fail(`Pass ${label} reviewed item ledger is invalid.`);
    }
  }
  if (safeTime(passB.startedAt) <= safeTime(passA.completedAt)) {
    return fail('Pass B must start strictly after Pass A has completed.');
  }
  if (passA.sourceManifestRef !== passB.sourceManifestRef ||
      passA.sourceManifestSha256 !== passB.sourceManifestSha256) {
    return fail('Both passes must use the same pinned source manifest.');
  }
  if (passA.resultArtifactRef === passB.resultArtifactRef || passA.resultSha256 === passB.resultSha256) {
    return fail('Pass A and Pass B must have distinct result artifacts and hashes.');
  }
  if (passA.protocolVersionHash !== passB.protocolVersionHash ||
      passA.protocolVersionRef !== passB.protocolVersionRef) {
    return fail('Both passes must pin the same protocol version artifact and hash.');
  }
  if (passA.inputBundleRef === passB.inputBundleRef ||
      passA.executionReceiptRef === passB.executionReceiptRef) {
    return fail('Each AI execution must have a distinct input bundle and execution receipt artifact.');
  }
  if (passA.promptRef === passB.promptRef || passA.promptSha256 === passB.promptSha256) {
    return fail('Each AI execution must pin a distinct prompt artifact and SHA-256.');
  }
  const manifestItemIds = new Set(review.manifestChecklist.map(item => item.id));
  if (review.discrepancyLedger.some(item => !manifestItemIds.has(item.itemId))) {
    return fail('Discrepancy ledger references an item absent from the pinned source manifest.');
  }
  if (review.comparisonArtifactRef || review.comparisonArtifactSha256 || review.comparisonCompletedAt) {
    if (!review.comparisonArtifactRef || !review.comparisonArtifactSha256 || !review.comparisonCompletedAt) {
      return fail('Discrepancy comparison requires a complete hash-pinned comparison artifact.');
    }
    const comparisonTime = safeTime(review.comparisonCompletedAt);
    if (!Number.isFinite(comparisonTime)) {
      return fail('Discrepancy comparison timestamp must be timezone-aware ISO 8601.');
    }
    if (comparisonTime <= safeTime(passB.completedAt)) {
      return fail('Discrepancy comparison must occur after both pass results exist.');
    }
    if (!SHA256.test(review.comparisonArtifactSha256) ||
        !isSafeReviewRef(review.comparisonArtifactRef)) {
      return fail('Discrepancy comparison artifact reference or SHA-256 is invalid.');
    }
  } else {
    return fail('A completed, hash-pinned discrepancy comparison is required for Phase 4B closure.');
  }
  const metrics = deriveAIReviewMetrics(review);
  if (review.coveragePct !== metrics.coveragePct) return fail('Stored coveragePct does not match the manifest-derived checklist coverage.');
  if (review.unresolvedDiscrepancyCount !== metrics.unresolvedDiscrepancyCount) {
    return fail('Stored discrepancy count does not match the discrepancy ledger.');
  }
  if (metrics.requiredChecklistItems === 0 || metrics.coveragePct !== 100) {
    return fail('Manifest-derived review coverage must be exactly 100%.');
  }
  if (metrics.unresolvedDiscrepancyCount !== 0) return fail('Unresolved discrepancy ledger entries remain.');
  return { passed: true, reason: 'AI dual-pass provenance, manifest coverage, and discrepancy ledger checks passed.', metrics };
}
