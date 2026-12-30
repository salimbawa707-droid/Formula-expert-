import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { INITIAL_VAULT_STATE } from '../src/domain/vault/initialData';
import type { AIReviewGateRecord, AIReviewPassRecord } from '../src/domain/vault/types';
import { deriveAIReviewMetrics, validatePhase4BAIReview } from '../src/utils/vault/phase4bAIReview';

export interface AIReviewArtifactValidation {
  valid: boolean;
  skipped: boolean;
  errors: string[];
  message: string;
  derived?: { coveragePct: number; discrepancyCount: number };
}

const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');
const parseJson = (bytes: Buffer, label: string): any => {
  try { return JSON.parse(bytes.toString('utf8')); }
  catch { throw new Error(`${label} is not valid JSON.`); }
};

/** Resolve every component and reject symlinks, including links that stay inside the vault. */
function safeVaultPath(rootDir: string, reference: string): string {
  if (typeof reference !== 'string' || !reference.startsWith('evidence_vault/ai_review/')) {
    throw new Error(`Artifact path is outside evidence_vault/ai_review/: ${String(reference)}`);
  }
  if (reference.includes('\\')) throw new Error('Artifact path contains an unsupported path separator.');
  if (reference.split('/').some(segment => segment === '' || segment === '.' || segment === '..')) {
    throw new Error('Artifact path contains an empty or traversal segment.');
  }
  const root = realpathSync(rootDir);
  const evidenceRoot = resolve(root, 'evidence_vault');
  const evidenceRootStat = lstatSync(evidenceRoot);
  if (evidenceRootStat.isSymbolicLink() || !evidenceRootStat.isDirectory()) {
    throw new Error('The evidence_vault root must be a real directory, not a symlink.');
  }
  const allowedRootLexical = resolve(evidenceRoot, 'ai_review');
  const rootStat = lstatSync(allowedRootLexical);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    throw new Error('The evidence_vault/ai_review root must be a real directory, not a symlink.');
  }
  const allowedRoot = realpathSync(allowedRootLexical);
  const absolute = resolve(root, reference);
  const rel = relative(allowedRoot, absolute);
  if (isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) {
    throw new Error(`Artifact path escapes evidence_vault/ai_review/: ${reference}`);
  }
  let current = allowedRoot;
  for (const segment of rel.split(sep).filter(Boolean)) {
    current = resolve(current, segment);
    const stat = lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error(`Symbolic links are not permitted: ${reference}`);
  }
  const realCandidate = realpathSync(current);
  const realRel = relative(allowedRoot, realCandidate);
  if (isAbsolute(realRel) || realRel === '..' || realRel.startsWith(`..${sep}`)) {
    throw new Error(`Resolved artifact path escapes evidence_vault/ai_review/: ${reference}`);
  }
  if (!lstatSync(realCandidate).isFile()) throw new Error(`Artifact is not a regular file: ${reference}`);
  return realCandidate;
}

/** Resolve a repository-relative source file without following symlinks or allowing traversal. */
function safeSourcePath(rootDir: string, reference: string): string {
  if (typeof reference !== 'string' || reference.trim() !== reference || reference.length === 0 ||
      reference.includes('\\') || isAbsolute(reference) ||
      /^[A-Za-z]:/.test(reference) ||
      reference.split('/').some(segment => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(`Source reference is not a safe repository-relative path: ${String(reference)}`);
  }
  const root = realpathSync(rootDir);
  const absolute = resolve(root, reference);
  const rel = relative(root, absolute);
  if (isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) {
    throw new Error(`Source reference escapes the repository root: ${reference}`);
  }
  let current = root;
  for (const segment of rel.split(sep).filter(Boolean)) {
    current = resolve(current, segment);
    const stat = lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error(`Source symlinks are not permitted: ${reference}`);
  }
  const realCandidate = realpathSync(current);
  const realRel = relative(root, realCandidate);
  if (isAbsolute(realRel) || realRel === '..' || realRel.startsWith(`..${sep}`)) {
    throw new Error(`Resolved source reference escapes the repository root: ${reference}`);
  }
  if (!lstatSync(realCandidate).isFile()) throw new Error(`Source reference is not a regular file: ${reference}`);
  return realCandidate;
}

function readPinnedSource(root: string, ref: string, expectedHash: string, label: string): Buffer {
  if (!/^[a-f0-9]{64}$/i.test(expectedHash)) throw new Error(`${label} SHA-256 is invalid.`);
  const path = safeSourcePath(root, ref);
  const bytes = readFileSync(path);
  if (sha256(bytes) !== expectedHash.toLowerCase()) {
    throw new Error(`${label} source SHA-256 does not match repository file bytes: ${ref}`);
  }
  return bytes;
}

function readPinned(root: string, ref: string, expectedHash: string, label: string): Buffer {
  if (!/^[a-f0-9]{64}$/i.test(expectedHash)) throw new Error(`${label} SHA-256 is invalid.`);
  const path = safeVaultPath(root, ref);
  const bytes = readFileSync(path);
  if (sha256(bytes) !== expectedHash.toLowerCase()) throw new Error(`${label} SHA-256 does not match committed bytes.`);
  return bytes;
}

function validatePass(root: string, pass: AIReviewPassRecord, label: 'A' | 'B', passAResultRef?: string) {
  const manifestBytes = readPinned(root, pass.sourceManifestRef, pass.sourceManifestSha256, `Pass ${label} source manifest`);
  readPinned(root, pass.promptRef, pass.promptSha256, `Pass ${label} prompt`);
  const protocolBytes = readPinned(root, pass.protocolVersionRef, pass.protocolVersionHash, `Pass ${label} protocol`);
  const bundleBytes = readPinned(root, pass.inputBundleRef, pass.inputBundleSha256, `Pass ${label} input bundle`);
  const resultBytes = readPinned(root, pass.resultArtifactRef, pass.resultSha256, `Pass ${label} result`);
  const receiptBytes = readPinned(root, pass.executionReceiptRef, pass.executionReceiptSha256, `Pass ${label} execution receipt`);
  const manifest = parseJson(manifestBytes, `Pass ${label} source manifest`);
  const bundle = parseJson(bundleBytes, `Pass ${label} input bundle`);
  const result = parseJson(resultBytes, `Pass ${label} result`);
  const receipt = parseJson(receiptBytes, `Pass ${label} receipt`);
  if (manifest.scope !== 'PHASE_4B_COMPLETE') {
    throw new Error('Pinned source manifest must explicitly declare PHASE_4B_COMPLETE scope.');
  }
  if (!Array.isArray(manifest.items) || manifest.items.length === 0) {
    throw new Error('Pinned source manifest must contain a non-empty items checklist.');
  }
  const manifestIds = manifest.items.map((item: any) => item?.id);
  if (new Set(manifestIds).size !== manifestIds.length ||
      manifest.items.some((item: any) => !item || typeof item.id !== 'string' || !item.id.trim() ||
        typeof item.sourceRef !== 'string' || !item.sourceRef.trim() ||
        typeof item.required !== 'boolean' || typeof item.sourceSha256 !== 'string' ||
        !/^[a-f0-9]{64}$/i.test(item.sourceSha256))) {
    throw new Error('Pinned source manifest checklist has duplicate IDs or invalid item metadata.');
  }
  // Verify every manifest source against the actual repository file bytes.
  // A syntactically valid SHA-256 string alone is not evidence of source pinning.
  for (const item of manifest.items) {
    readPinnedSource(root, item.sourceRef, item.sourceSha256, `Manifest item ${item.id}`);
  }
  const bundleKeys = Object.keys(bundle).sort();
  if (JSON.stringify(bundleKeys) !== JSON.stringify(['included_artifacts', 'source_manifest_sha256'])) {
    throw new Error(`Pass ${label} input bundle must use the minimal manifest-only schema.`);
  }
  const included = bundle.included_artifacts;
  if (!Array.isArray(included) || included.length !== 1 || included[0] !== pass.sourceManifestRef ||
      bundle.source_manifest_sha256 !== pass.sourceManifestSha256) {
    throw new Error(`Pass ${label} input bundle must contain only its pinned source manifest.`);
  }
  if (result.execution_id !== pass.executionId || result.session_id !== pass.sessionId ||
      result.reviewer_tool !== pass.reviewerTool || result.model !== pass.reviewerModel) {
    throw new Error(`Pass ${label} result artifact does not match its executionId, sessionId, reviewer tool, or model identity.`);
  }
  if (!Array.isArray(result.reviewed_item_ids) ||
      JSON.stringify([...result.reviewed_item_ids].sort()) !== JSON.stringify([...pass.reviewedItemIds].sort())) {
    throw new Error(`Pass ${label} result reviewed_item_ids do not match the persisted review ledger.`);
  }
  const receiptExpected = {
    executionId: pass.executionId,
    sessionId: pass.sessionId,
    reviewerTool: pass.reviewerTool,
    model: pass.reviewerModel,
    startedAt: pass.startedAt,
    completedAt: pass.completedAt,
    promptRef: pass.promptRef,
    promptSha256: pass.promptSha256,
    inputBundleSha256: pass.inputBundleSha256,
    protocolVersionHash: pass.protocolVersionHash,
    sourceManifestSha256: pass.sourceManifestSha256,
    resultSha256: pass.resultSha256,
  };
  for (const [key, value] of Object.entries(receiptExpected)) {
    if (receipt[key] !== value) throw new Error(`Pass ${label} execution receipt does not attest matching ${key}.`);
  }
  if (JSON.stringify(receipt.allowedInputRefs) !== JSON.stringify([pass.sourceManifestRef])) {
    throw new Error(`Pass ${label} execution receipt must allow only the pinned source manifest.`);
  }
  if (!Array.isArray(receipt.excludedArtifactRefs)) {
    throw new Error(`Pass ${label} execution receipt must declare excludedArtifactRefs.`);
  }
  if (label === 'B' && (!passAResultRef || !receipt.excludedArtifactRefs.includes(passAResultRef))) {
    throw new Error('Pass B execution receipt must explicitly exclude the Pass A result path.');
  }
  return { manifest, result, protocolBytes };
}

export function validateAIReviewArtifacts(
  review: AIReviewGateRecord | undefined,
  rootDir = process.cwd()
): AIReviewArtifactValidation {
  if (!review) return { valid: false, skipped: false, errors: ['Phase 4B AI review record is missing.'], message: 'AI review artifact validation failed.' };
  if (review.status !== 'PASSED') {
    const metrics = deriveAIReviewMetrics(review);
    return {
      valid: review.status === 'IN_PROGRESS' || review.status === 'NOT_STARTED',
      skipped: true,
      errors: [],
      derived: { coveragePct: metrics.coveragePct, discrepancyCount: metrics.unresolvedDiscrepancyCount },
      message: `AI review remains ${review.status}; Phase 4B stays OPEN and Phase 5 stays LOCKED. No synthetic pass artifacts are required or created.`,
    };
  }

  const registered = new Set([
    ...INITIAL_VAULT_STATE.evidence.map(item => item.id),
    ...INITIAL_VAULT_STATE.datasets.map(item => item.id),
    ...INITIAL_VAULT_STATE.engines.map(item => item.id),
    ...INITIAL_VAULT_STATE.audits.map(item => item.id),
  ]);
  const semantic = validatePhase4BAIReview(review, registered);
  if (!semantic.passed) return { valid: false, skipped: false, errors: [semantic.reason], message: 'AI review semantic gate failed.' };

  const errors: string[] = [];
  try {
    const passA = review.reviewPasses.find(pass => pass.method === 'SOURCE_FIRST_TRANSCRIPTION')!;
    const passB = review.reviewPasses.find(pass => pass.method === 'INDEPENDENT_SOURCE_RECHECK')!;
    const a = validatePass(rootDir, passA, 'A');
    const b = validatePass(rootDir, passB, 'B', passA.resultArtifactRef);
    const manifestItems = a.manifest.items;
    if (JSON.stringify(manifestItems) !== JSON.stringify(b.manifest.items)) {
      throw new Error('Pass A and Pass B source manifest item checklists differ.');
    }
    const normalized = manifestItems.map((item: any) => ({
      id: item.id, sourceRef: item.sourceRef, sourceSha256: item.sourceSha256, required: item.required,
    }));
    if (JSON.stringify(normalized) !== JSON.stringify(review.manifestChecklist)) {
      throw new Error('Persisted checklist does not match the hash-pinned source manifest.');
    }
    const known = new Set(manifestItems.map((item: any) => item.id));
    for (const [label, result] of [['A', a.result], ['B', b.result]] as const) {
      if (result.reviewed_item_ids.some((id: string) => !known.has(id))) {
        throw new Error(`Pass ${label} claims review of an item absent from the pinned manifest.`);
      }
    }
    const comparisonRef = review.comparisonArtifactRef!;
    const comparisonHash = review.comparisonArtifactSha256!;
    const comparisonBytes = readPinned(rootDir, comparisonRef, comparisonHash, 'Discrepancy comparison');
    const comparison = parseJson(comparisonBytes, 'Discrepancy comparison');
    if (comparison.passAResultSha256 !== passA.resultSha256 ||
        comparison.passBResultSha256 !== passB.resultSha256 ||
        comparison.completedAt !== review.comparisonCompletedAt) {
      throw new Error('Discrepancy comparison is not pinned to both completed pass results.');
    }
    if (Date.parse(comparison.completedAt) <= Date.parse(passB.completedAt)) {
      throw new Error('Discrepancy comparison occurred before both pass results existed.');
    }
    if (!Array.isArray(comparison.discrepancyLedger) ||
        JSON.stringify(comparison.discrepancyLedger) !== JSON.stringify(review.discrepancyLedger)) {
      throw new Error('Comparison discrepancy ledger does not match the persisted ledger.');
    }
    const required = manifestItems.filter((item: any) => item.required === true);
    const reviewedA = new Set(a.result.reviewed_item_ids);
    const reviewedB = new Set(b.result.reviewed_item_ids);
    const covered = required.filter((item: any) => reviewedA.has(item.id) && reviewedB.has(item.id)).length;
    const derivedCoverage = required.length === 0 ? 0 : (covered / required.length) * 100;
    const derivedDiscrepancies = comparison.discrepancyLedger.filter((item: any) => item.status === 'OPEN').length;
    if (review.coveragePct !== derivedCoverage) throw new Error('coveragePct does not match manifest-derived checklist coverage.');
    if (review.unresolvedDiscrepancyCount !== derivedDiscrepancies) throw new Error('discrepancyCount does not match the discrepancy ledger.');
    return {
      valid: derivedCoverage === 100 && derivedDiscrepancies === 0,
      skipped: false,
      errors: derivedCoverage === 100 && derivedDiscrepancies === 0 ? [] : ['Manifest coverage or discrepancy ledger remains incomplete.'],
      derived: { coveragePct: derivedCoverage, discrepancyCount: derivedDiscrepancies },
      message: derivedCoverage === 100 && derivedDiscrepancies === 0
        ? 'AI review artifacts, execution receipts, manifest coverage and discrepancy ledger verified.'
        : 'AI review artifact validation failed closed.',
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }
  return { valid: false, skipped: false, errors, message: 'AI review artifact integrity validation failed.' };
}

function main(): void {
  const phase4B = INITIAL_VAULT_STATE.phases.find(phase => phase.phaseId === 'phase-4b');
  const phase5 = INITIAL_VAULT_STATE.phases.find(phase => phase.phaseId === 'phase-5');
  const result = validateAIReviewArtifacts(phase4B?.aiReview);
  console.log(JSON.stringify({
    validator: 'PHASE4B_AI_REVIEW_ARTIFACT_INTEGRITY',
    ...result,
    phase4BStatus: phase4B?.status,
    phase5Status: phase5?.status,
  }, null, 2));
  if (!result.valid || phase4B?.status !== 'ACTIVE' || phase5?.status !== 'LOCKED') process.exit(1);
}

if ((process.argv[1] ?? '').endsWith('validate-phase4b-ai-review-artifacts.ts')) main();
