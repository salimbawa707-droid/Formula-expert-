import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { AIReviewGateRecord, AIReviewPassRecord } from '../src/domain/vault/types';
import { INITIAL_VAULT_STATE } from '../src/domain/vault/initialData';
import { validateAIReviewArtifacts } from './validate-phase4b-ai-review-artifacts';

const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
const root = mkdtempSync(join(tmpdir(), 'phase4b-ai-review-v2-'));
const vault = join(root, 'evidence_vault', 'ai_review');
mkdirSync(vault, { recursive: true });
const manifestRef = 'evidence_vault/ai_review/manifest.json';
const protocolRef = 'evidence_vault/ai_review/protocol.md';
const passA = {
  method: 'SOURCE_FIRST_TRANSCRIPTION' as const,
  reviewerTool: 'ChatGPT',
  reviewerModel: 'test-model-A',
  executionId: 'execution-A',
  sessionId: 'session-A',
  promptRef: 'evidence_vault/ai_review/pass-a/prompt.md',
  startedAt: '2026-12-01T10:00:00Z',
  completedAt: '2026-12-01T10:05:00Z',
  sourceManifestRef: manifestRef,
  inputBundleRef: 'evidence_vault/ai_review/pass-a/input.json',
  protocolVersionRef: protocolRef,
  resultArtifactRef: 'evidence_vault/ai_review/pass-a/result.json',
  executionReceiptRef: 'evidence_vault/ai_review/pass-a/receipt.json',
  blindToOtherPasses: true,
};
const passB = {
  method: 'INDEPENDENT_SOURCE_RECHECK' as const,
  reviewerTool: 'GitHub Copilot Code Review',
  reviewerModel: 'test-model-B',
  executionId: 'execution-B',
  sessionId: 'session-B',
  promptRef: 'evidence_vault/ai_review/pass-b/prompt.md',
  startedAt: '2026-12-01T10:06:00Z',
  completedAt: '2026-12-01T10:10:00Z',
  sourceManifestRef: manifestRef,
  inputBundleRef: 'evidence_vault/ai_review/pass-b/input.json',
  protocolVersionRef: protocolRef,
  resultArtifactRef: 'evidence_vault/ai_review/pass-b/result.json',
  executionReceiptRef: 'evidence_vault/ai_review/pass-b/receipt.json',
  blindToOtherPasses: true,
};

function put(ref: string, value: string): string {
  const path = join(root, ref);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, value);
  return hash(value);
}
function makePass(seed: typeof passA | typeof passB): AIReviewPassRecord {
  const manifestHash = hash(manifestBytes);
  const protocolHash = hash(protocolBytes);
  const promptText = `Pinned ${seed.method} review prompt for ${seed.reviewerModel}.`;
  const promptHash = put(seed.promptRef, promptText);
  const input = JSON.stringify({ included_artifacts: [manifestRef], source_manifest_sha256: manifestHash });
  const inputHash = put(seed.inputBundleRef, input);
  const result = JSON.stringify({
    execution_id: seed.executionId,
    session_id: seed.sessionId,
    reviewer_tool: seed.reviewerTool,
    model: seed.reviewerModel,
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  });
  const resultHash = put(seed.resultArtifactRef, result);
  const record: AIReviewPassRecord = {
    ...seed,
    sourceManifestSha256: manifestHash,
    promptSha256: promptHash,
    inputBundleSha256: inputHash,
    protocolVersionHash: protocolHash,
    resultSha256: resultHash,
    reviewedItemIds: ['ITEM-1', 'ITEM-2'],
    executionReceiptSha256: '',
  };
  const receipt = JSON.stringify({
    executionId: record.executionId,
    sessionId: record.sessionId,
    reviewerTool: record.reviewerTool,
    model: record.reviewerModel,
    startedAt: record.startedAt,
    completedAt: record.completedAt,
    promptRef: record.promptRef,
    promptSha256: record.promptSha256,
    inputBundleSha256: record.inputBundleSha256,
    protocolVersionHash: record.protocolVersionHash,
    sourceManifestSha256: record.sourceManifestSha256,
    resultSha256: record.resultSha256,
    allowedInputRefs: [manifestRef],
    excludedArtifactRefs: record.method === 'INDEPENDENT_SOURCE_RECHECK' ? [passA.resultArtifactRef] : [],
  });
  record.executionReceiptSha256 = put(record.executionReceiptRef, receipt);
  return record;
}
put('evidence_vault/source-1.pdf', 'source-1');
put('evidence_vault/source-2.pdf', 'source-2');
const manifestItems = [
  { id: 'ITEM-1', sourceRef: 'evidence_vault/source-1.pdf', sourceSha256: hash('source-1'), required: true },
  { id: 'ITEM-2', sourceRef: 'evidence_vault/source-2.pdf', sourceSha256: hash('source-2'), required: true },
];
const manifestBytes = JSON.stringify({ scope: 'PHASE_4B_COMPLETE', items: manifestItems });
const protocolBytes = '# Test protocol v2';
const manifestHash = put(manifestRef, manifestBytes);
put(protocolRef, protocolBytes);
const a = makePass(passA);
const b = makePass(passB);
const comparisonRef = 'evidence_vault/ai_review/comparison.json';
const comparisonTime = '2026-12-01T10:11:00Z';
const comparisonBytes = JSON.stringify({
  passAResultSha256: a.resultSha256,
  passBResultSha256: b.resultSha256,
  completedAt: comparisonTime,
  discrepancyLedger: [],
});
const comparisonHash = put(comparisonRef, comparisonBytes);
const baseReview: AIReviewGateRecord = {
  status: 'PASSED',
  protocolVersion: 'phase4b-ai-review-v2',
  scope: 'PHASE_4B_COMPLETE',
  coveragePct: 100,
  unresolvedDiscrepancyCount: 0,
  sourceHashesPinned: true,
  artifactIntegrityStatus: 'VERIFIED',
  automatedValidationStatus: 'PASSED',
  evidenceRefs: ['EVD-001', 'DS-001'],
  manifestChecklist: manifestItems,
  discrepancyLedger: [],
  reviewPasses: [a, b],
  comparisonArtifactRef: comparisonRef,
  comparisonArtifactSha256: comparisonHash,
  comparisonCompletedAt: comparisonTime,
  humanReviewPerformed: false,
};

try {
  const canonicalPhase4B = INITIAL_VAULT_STATE.phases.find(phase => phase.phaseId === 'phase-4b');
  const canonicalPhase5 = INITIAL_VAULT_STATE.phases.find(phase => phase.phaseId === 'phase-5');
  assert.equal(canonicalPhase4B?.status, 'ACTIVE');
  assert.equal(canonicalPhase4B?.aiReview?.status, 'IN_PROGRESS');
  assert.equal(canonicalPhase4B?.aiReview?.reviewPasses.length, 0);
  assert.equal(canonicalPhase4B?.aiReview?.humanReviewPerformed, false);
  assert.equal(canonicalPhase5?.status, 'LOCKED');

  const naivePassTimestamp = validateAIReviewArtifacts({
    ...baseReview,
    reviewPasses: [{ ...a, startedAt: '2026-12-01T10:00:00' }, b],
  }, root);
  assert.equal(naivePassTimestamp.valid, false);
  assert.match(naivePassTimestamp.errors.join('; '), /Pass A timestamps must be valid ISO timestamps/);

  const naiveComparisonTimestamp = validateAIReviewArtifacts({
    ...baseReview,
    comparisonCompletedAt: '2026-12-01T10:11:00',
  }, root);
  assert.equal(naiveComparisonTimestamp.valid, false);
  assert.match(naiveComparisonTimestamp.errors.join('; '), /comparison timestamp must be timezone-aware ISO 8601/);

  const valid = validateAIReviewArtifacts(baseReview, root);
  assert.equal(valid.valid, true, valid.errors.join('; '));

  // Manifest item hashes must bind to actual source-file bytes, not merely be valid hex.
  put('evidence_vault/source-1.pdf', 'tampered-source-1');
  const changedSource = validateAIReviewArtifacts(baseReview, root);
  assert.equal(changedSource.valid, false);
  assert.match(changedSource.errors.join('; '), /source SHA-256 does not match repository file bytes/);
  put('evidence_vault/source-1.pdf', 'source-1');

  // Source references reject symlinks even when their target remains inside the temp root.
  const sourceOutside = join(root, 'source-outside.pdf');
  writeFileSync(sourceOutside, 'source-1');
  symlinkSync(sourceOutside, join(root, 'evidence_vault', 'source-link.pdf'));
  const linkedSourceReview = {
    ...baseReview,
    manifestChecklist: [{ ...manifestItems[0], sourceRef: 'evidence_vault/source-link.pdf' }, manifestItems[1]],
  };
  const linkedManifestBytes = JSON.stringify({ scope: 'PHASE_4B_COMPLETE', items: linkedSourceReview.manifestChecklist });
  const linkedManifestHash = put(manifestRef, linkedManifestBytes);
  const linkedPasses = baseReview.reviewPasses.map(pass => ({ ...pass, sourceManifestSha256: linkedManifestHash }));
  const linkedSource = validateAIReviewArtifacts({
    ...linkedSourceReview,
    reviewPasses: linkedPasses,
  }, root);
  assert.equal(linkedSource.valid, false);
  assert.match(linkedSource.errors.join('; '), /Source symlinks are not permitted/);

  // Restore the canonical manifest and source-manifest hash after the negative fixture.
  const restoredManifestHash = put(manifestRef, manifestBytes);
  const restoredPasses = baseReview.reviewPasses.map(pass => ({ ...pass, sourceManifestSha256: restoredManifestHash }));
  const canonicalBaseReview = { ...baseReview, reviewPasses: restoredPasses };


  const inProgress = validateAIReviewArtifacts({
    ...canonicalBaseReview, status: 'IN_PROGRESS', scope: 'PARTIAL_SUBGATE',
    coveragePct: 0, unresolvedDiscrepancyCount: 0, sourceHashesPinned: false,
    automatedValidationStatus: 'NOT_RUN', evidenceRefs: [], manifestChecklist: [],
    discrepancyLedger: [], reviewPasses: [], comparisonArtifactRef: null,
    comparisonArtifactSha256: null, comparisonCompletedAt: null,
  }, root);
  assert.equal(inProgress.valid, true);
  assert.equal(inProgress.skipped, true);

  const duplicateExecution = validateAIReviewArtifacts({
    ...canonicalBaseReview, reviewPasses: [a, { ...b, executionId: a.executionId }],
  }, root);
  assert.equal(duplicateExecution.valid, false);
  assert.match(duplicateExecution.errors.join('; '), /distinct, non-empty execution IDs/);

  const missingExecution = validateAIReviewArtifacts({
    ...canonicalBaseReview, reviewPasses: [a, { ...b, executionId: '  ' }],
  }, root);
  assert.equal(missingExecution.valid, false);

  const duplicateSession = validateAIReviewArtifacts({
    ...canonicalBaseReview, reviewPasses: [a, { ...b, sessionId: a.sessionId }],
  }, root);
  assert.equal(duplicateSession.valid, false);
  assert.match(duplicateSession.errors.join('; '), /distinct, non-empty session IDs/);

  const duplicateReviewerTool = validateAIReviewArtifacts({
    ...canonicalBaseReview, reviewPasses: [a, { ...b, reviewerTool: a.reviewerTool }],
  }, root);
  assert.equal(duplicateReviewerTool.valid, false);
  assert.match(duplicateReviewerTool.errors.join('; '), /distinct AI reviewer tools/);

  const missingSession = validateAIReviewArtifacts({
    ...canonicalBaseReview, reviewPasses: [a, { ...b, sessionId: '  ' }],
  }, root);
  assert.equal(missingSession.valid, false);

  const duplicatePrompt = validateAIReviewArtifacts({
    ...canonicalBaseReview,
    reviewPasses: [a, { ...b, promptRef: a.promptRef, promptSha256: a.promptSha256 }],
  }, root);
  assert.equal(duplicatePrompt.valid, false);
  assert.match(duplicatePrompt.errors.join('; '), /distinct prompt artifact and SHA-256/);

  const originalPassBPrompt = readFileSync(join(root, b.promptRef), 'utf8');
  put(b.promptRef, `${originalPassBPrompt}\nTampered prompt bytes.`);
  const promptHashMismatch = validateAIReviewArtifacts(canonicalBaseReview, root);
  assert.equal(promptHashMismatch.valid, false);
  assert.match(promptHashMismatch.errors.join('; '), /Pass B prompt SHA-256 does not match committed bytes/);
  put(b.promptRef, originalPassBPrompt);

  const originalPassBResultForModel = readFileSync(join(root, b.resultArtifactRef), 'utf8');
  const wrongModelResultHash = put(b.resultArtifactRef, JSON.stringify({
    execution_id: b.executionId,
    session_id: b.sessionId,
    reviewer_tool: b.reviewerTool,
    model: 'unexpected-model',
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  }));
  const resultModelMismatch = validateAIReviewArtifacts({
    ...canonicalBaseReview,
    reviewPasses: [a, { ...b, resultSha256: wrongModelResultHash }],
  }, root);
  assert.equal(resultModelMismatch.valid, false);
  assert.match(resultModelMismatch.errors.join('; '), /does not match its executionId, sessionId, reviewer tool, or model identity/);
  put(b.resultArtifactRef, originalPassBResultForModel);

  const wrongReviewerToolResultHash = put(b.resultArtifactRef, JSON.stringify({
    execution_id: b.executionId,
    session_id: b.sessionId,
    reviewer_tool: 'unrelated-tool',
    model: b.reviewerModel,
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  }));
  const resultToolMismatch = validateAIReviewArtifacts({
    ...canonicalBaseReview,
    reviewPasses: [a, { ...b, resultSha256: wrongReviewerToolResultHash }],
  }, root);
  assert.equal(resultToolMismatch.valid, false);
  assert.match(resultToolMismatch.errors.join('; '), /reviewer tool/);
  put(b.resultArtifactRef, originalPassBResultForModel);

  const originalPassBReceipt = readFileSync(join(root, b.executionReceiptRef), 'utf8');
  const wrongReceipt = JSON.parse(originalPassBReceipt);
  wrongReceipt.sessionId = 'unrelated-session';
  const wrongReceiptHash = put(b.executionReceiptRef, JSON.stringify(wrongReceipt));
  const receiptSessionMismatch = validateAIReviewArtifacts({
    ...canonicalBaseReview,
    reviewPasses: [a, { ...b, executionReceiptSha256: wrongReceiptHash }],
  }, root);
  assert.equal(receiptSessionMismatch.valid, false);
  assert.match(receiptSessionMismatch.errors.join('; '), /execution receipt does not attest matching sessionId/);
  put(b.executionReceiptRef, originalPassBReceipt);

  const wrongToolReceipt = JSON.parse(originalPassBReceipt);
  wrongToolReceipt.reviewerTool = 'unrelated-tool';
  const wrongToolReceiptHash = put(b.executionReceiptRef, JSON.stringify(wrongToolReceipt));
  const receiptToolMismatch = validateAIReviewArtifacts({
    ...canonicalBaseReview,
    reviewPasses: [a, { ...b, executionReceiptSha256: wrongToolReceiptHash }],
  }, root);
  assert.equal(receiptToolMismatch.valid, false);
  assert.match(receiptToolMismatch.errors.join('; '), /execution receipt does not attest matching reviewerTool/);
  put(b.executionReceiptRef, originalPassBReceipt);

  const passBResultPath = join(root, b.resultArtifactRef);
  const originalPassBResult = JSON.stringify({
    execution_id: b.executionId, session_id: b.sessionId, reviewer_tool: b.reviewerTool, model: b.reviewerModel,
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  });
  rmSync(passBResultPath);
  const comparisonWithoutPassBResult = validateAIReviewArtifacts(baseReview, root);
  assert.equal(comparisonWithoutPassBResult.valid, false);
  assert.match(comparisonWithoutPassBResult.errors.join('; '), /ENOENT|no such file/i);
  writeFileSync(passBResultPath, originalPassBResult);

  const earlyComparison = validateAIReviewArtifacts({
    ...baseReview, comparisonCompletedAt: '2026-12-01T10:09:00Z',
  }, root);
  assert.equal(earlyComparison.valid, false);
  assert.match(earlyComparison.errors.join('; '), /after both pass results exist/);

  const rawDiscrepancyCount = validateAIReviewArtifacts({
    ...baseReview,
    discrepancyLedger: [{ id: 'DISC-1', itemId: 'ITEM-1', status: 'OPEN' }],
    unresolvedDiscrepancyCount: 0,
  }, root);
  assert.equal(rawDiscrepancyCount.valid, false);
  assert.match(rawDiscrepancyCount.errors.join('; '), /discrepancy count does not match/);

  const contaminatedBundleBytes = JSON.stringify({
    included_artifacts: [manifestRef, a.resultArtifactRef],
    source_manifest_sha256: manifestHash,
  });
  const contaminatedBundleHash = put(b.inputBundleRef, contaminatedBundleBytes);
  const contaminatedReceipt = JSON.stringify({
    executionId: b.executionId, sessionId: b.sessionId, reviewerTool: b.reviewerTool, model: b.reviewerModel, promptRef: b.promptRef, promptSha256: b.promptSha256, startedAt: b.startedAt, completedAt: b.completedAt,
    inputBundleSha256: contaminatedBundleHash, protocolVersionHash: b.protocolVersionHash,
    sourceManifestSha256: b.sourceManifestSha256, resultSha256: b.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [a.resultArtifactRef],
  });
  const contaminatedReceiptHash = put(b.executionReceiptRef, contaminatedReceipt);
  const contaminated = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [a, { ...b, inputBundleSha256: contaminatedBundleHash, executionReceiptSha256: contaminatedReceiptHash }],
  }, root);
  assert.equal(contaminated.valid, false);
  assert.match(contaminated.errors.join('; '), /only its pinned source manifest/);

  const extraMetadataBundle = JSON.stringify({
    included_artifacts: [manifestRef],
    source_manifest_sha256: manifestHash,
    passAResultRef: a.resultArtifactRef,
  });
  const extraMetadataBundleHash = put(b.inputBundleRef, extraMetadataBundle);
  const extraMetadataReceipt = JSON.stringify({
    executionId: b.executionId, sessionId: b.sessionId, reviewerTool: b.reviewerTool, model: b.reviewerModel, promptRef: b.promptRef, promptSha256: b.promptSha256, startedAt: b.startedAt, completedAt: b.completedAt,
    inputBundleSha256: extraMetadataBundleHash, protocolVersionHash: b.protocolVersionHash,
    sourceManifestSha256: b.sourceManifestSha256, resultSha256: b.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [a.resultArtifactRef],
  });
  const extraMetadataReceiptHash = put(b.executionReceiptRef, extraMetadataReceipt);
  const extraBundleMetadata = validateAIReviewArtifacts({
    ...baseReview,
    reviewPasses: [a, { ...b, inputBundleSha256: extraMetadataBundleHash, executionReceiptSha256: extraMetadataReceiptHash }],
  }, root);
  assert.equal(extraBundleMetadata.valid, false);
  assert.match(extraBundleMetadata.errors.join('; '), /minimal manifest-only schema/);

  // Restore Pass B's canonical input bundle before testing receipt-only exclusion failure.
  const restoredBInput = JSON.stringify({ included_artifacts: [manifestRef], source_manifest_sha256: manifestHash });
  put(b.inputBundleRef, restoredBInput);
  const restoredBReceipt = JSON.stringify({
    executionId: b.executionId, sessionId: b.sessionId, reviewerTool: b.reviewerTool, model: b.reviewerModel, promptRef: b.promptRef, promptSha256: b.promptSha256, startedAt: b.startedAt, completedAt: b.completedAt,
    inputBundleSha256: b.inputBundleSha256, protocolVersionHash: b.protocolVersionHash,
    sourceManifestSha256: b.sourceManifestSha256, resultSha256: b.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [a.resultArtifactRef],
  });
  put(b.executionReceiptRef, restoredBReceipt);

  const noExclusionReceiptRef = 'evidence_vault/ai_review/pass-b/no-exclusion-receipt.json';
  const noExclusionReceipt = JSON.stringify({
    executionId: b.executionId, sessionId: b.sessionId, reviewerTool: b.reviewerTool, model: b.reviewerModel, promptRef: b.promptRef, promptSha256: b.promptSha256, startedAt: b.startedAt, completedAt: b.completedAt,
    inputBundleSha256: b.inputBundleSha256, protocolVersionHash: b.protocolVersionHash,
    sourceManifestSha256: b.sourceManifestSha256, resultSha256: b.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [],
  });
  const noExclusionReceiptHash = put(noExclusionReceiptRef, noExclusionReceipt);
  const missingExplicitExclusion = validateAIReviewArtifacts({
    ...baseReview,
    reviewPasses: [a, { ...b, executionReceiptRef: noExclusionReceiptRef, executionReceiptSha256: noExclusionReceiptHash }],
  }, root);
  assert.equal(missingExplicitExclusion.valid, false);
  assert.match(missingExplicitExclusion.errors.join('; '), /explicitly exclude the Pass A result path/);

  const missingReceiptHash = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [a, { ...b, executionReceiptSha256: '' }],
  }, root);
  assert.equal(missingReceiptHash.valid, false);

  const mismatchedReceiptHash = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [a, { ...b, executionReceiptSha256: '0'.repeat(64) }],
  }, root);
  assert.equal(mismatchedReceiptHash.valid, false);

  const chronology = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [a, { ...b, startedAt: '2026-12-01T10:04:00Z' }],
  }, root);
  assert.equal(chronology.valid, false);
  assert.match(chronology.errors.join('; '), /after Pass A has completed/);

  // Rebuild Pass A's result and receipt with one required manifest item omitted,
  // while leaving the submitted coverage claim at 100%.
  const partialResult = JSON.stringify({
    execution_id: a.executionId, session_id: a.sessionId, reviewer_tool: a.reviewerTool, model: a.reviewerModel,
    reviewed_item_ids: ['ITEM-1'],
  });
  const partialResultHash = put(a.resultArtifactRef, partialResult);
  const partialA = { ...a, resultSha256: partialResultHash, reviewedItemIds: ['ITEM-1'] };
  const partialReceipt = JSON.stringify({
    executionId: partialA.executionId, sessionId: partialA.sessionId, reviewerTool: partialA.reviewerTool, model: partialA.reviewerModel, promptRef: partialA.promptRef, promptSha256: partialA.promptSha256, startedAt: partialA.startedAt, completedAt: partialA.completedAt,
    inputBundleSha256: partialA.inputBundleSha256, protocolVersionHash: partialA.protocolVersionHash,
    sourceManifestSha256: partialA.sourceManifestSha256, resultSha256: partialA.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [],
  });
  const partialReceiptHash = put(partialA.executionReceiptRef, partialReceipt);
  const partialAWithReceipt = { ...partialA, executionReceiptSha256: partialReceiptHash };
  const partialComparison = JSON.stringify({
    passAResultSha256: partialA.resultSha256, passBResultSha256: b.resultSha256,
    completedAt: comparisonTime, discrepancyLedger: [],
  });
  const partialComparisonHash = put(comparisonRef, partialComparison);
  const falseCoverage = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [partialAWithReceipt, b],
    comparisonArtifactSha256: partialComparisonHash,
  }, root);
  assert.equal(falseCoverage.valid, false);
  assert.match(falseCoverage.errors.join('; '), /Stored coveragePct does not match the manifest-derived checklist coverage/);

  // Restore the original valid fixture bytes after the partial-coverage mutation.
  const originalResult = JSON.stringify({
    execution_id: a.executionId, session_id: a.sessionId, reviewer_tool: a.reviewerTool, model: a.reviewerModel,
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  });
  put(a.resultArtifactRef, originalResult);
  const originalAReceipt = JSON.stringify({
    executionId: a.executionId, sessionId: a.sessionId, reviewerTool: a.reviewerTool, model: a.reviewerModel, promptRef: a.promptRef, promptSha256: a.promptSha256, startedAt: a.startedAt, completedAt: a.completedAt,
    inputBundleSha256: a.inputBundleSha256, protocolVersionHash: a.protocolVersionHash,
    sourceManifestSha256: a.sourceManifestSha256, resultSha256: a.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [],
  });
  put(a.executionReceiptRef, originalAReceipt);
  const originalBInput = JSON.stringify({ included_artifacts: [manifestRef], source_manifest_sha256: manifestHash });
  put(b.inputBundleRef, originalBInput);
  const originalBReceipt = JSON.stringify({
    executionId: b.executionId, sessionId: b.sessionId, reviewerTool: b.reviewerTool, model: b.reviewerModel, promptRef: b.promptRef, promptSha256: b.promptSha256, startedAt: b.startedAt, completedAt: b.completedAt,
    inputBundleSha256: b.inputBundleSha256, protocolVersionHash: b.protocolVersionHash,
    sourceManifestSha256: b.sourceManifestSha256, resultSha256: b.resultSha256,
    allowedInputRefs: [manifestRef], excludedArtifactRefs: [a.resultArtifactRef],
  });
  put(b.executionReceiptRef, originalBReceipt);

  // A lexically in-vault symlink must never resolve to an external artifact.
  const outside = join(root, 'outside-result.json');
  writeFileSync(outside, JSON.stringify({
    execution_id: b.executionId, session_id: b.sessionId, reviewer_tool: b.reviewerTool, model: b.reviewerModel,
    reviewed_item_ids: ['ITEM-1', 'ITEM-2'],
  }));
  const linkRef = 'evidence_vault/ai_review/pass-b/linked-result.json';
  symlinkSync(outside, join(root, linkRef));
  const symlinkEscape = validateAIReviewArtifacts({
    ...baseReview, reviewPasses: [a, { ...b, resultArtifactRef: linkRef, resultSha256: hash(readFileSync(outside)) }],
  }, root);
  assert.equal(symlinkEscape.valid, false);
  assert.match(symlinkEscape.errors.join('; '), /Symbolic links are not permitted/);

  console.log('Phase 4B AI review execution provenance tests: source-byte pinning checks added; all assertions passed.');
} finally {
  rmSync(root, { recursive: true, force: true });
}
