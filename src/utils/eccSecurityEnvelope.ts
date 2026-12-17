/**
 * ECC Security Envelope, Canonical Hashing & Hash-Linked Audit Primitives
 *
 * Adapted for Formula Expert / SCI-LAB from ECC's canonical.js, envelope.js,
 * capsule.js, and receipt.js. Implemented with zero Node-only built-in imports
 * so identical canonical hashes and verification semantics run in both Vite
 * browser bundles (IndexedDB / Dexie) and Node/Bun server/test runtimes.
 */

export const ENVELOPE_SCHEMA_VERSION = 'scilab-envelope/v1' as const;
export const RECEIPT_SCHEMA_VERSION = 'scilab-receipt/v1' as const;
export const HASH_PATTERN = /^[0-9a-f]{64}$/;
export const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
export const GENESIS_HASH = '0'.repeat(64);

export type AuditLineage = 'plan' | 'attempt' | 'interaction' | 'environment' | 'strategy';
export type EffectClass = 'SE0' | 'SE1' | 'SE2' | 'SE3' | 'SE4';

export const EFFECT_CLASSES: readonly EffectClass[] = ['SE0', 'SE1', 'SE2', 'SE3', 'SE4'] as const;

export function effectRank(effectClass: EffectClass): number {
  const index = EFFECT_CLASSES.indexOf(effectClass);
  if (index === -1) {
    throw new Error(`Invalid effect class: ${String(effectClass)}`);
  }
  return index;
}

export function isEffectPermitted(effectClass: EffectClass, maxEffectClass: EffectClass = 'SE2'): boolean {
  return effectRank(effectClass) <= effectRank(maxEffectClass);
}

// =============================================================================
// CANONICAL JSON & PURE-TS UTF-8 SHA-256
// =============================================================================

function isPlainOrDataObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return true;
}

/**
 * Recursively canonicalizes values for deterministic JSON serialization:
 * - Honors `.toJSON(holderKey)` (e.g., Date -> ISO string)
 * - Normalizes -0 to 0
 * - Rejects NaN and +/-Infinity so invalid scientific numbers cannot hash silently to null
 * - Sorts object keys lexicographically using defineProperty (no __proto__ mutation)
 */
export function canonicalize(value: unknown, holderKey = ''): unknown {
  if (value !== null && typeof value === 'object' && typeof (value as { toJSON?: (k: string) => unknown }).toJSON === 'function') {
    value = (value as { toJSON: (k: string) => unknown }).toJSON(holderKey);
  }

  if (value instanceof Number) value = value.valueOf();
  else if (value instanceof String) value = value.valueOf();
  else if (value instanceof Boolean) value = value.valueOf();

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(`Cannot canonically serialize non-finite number: ${String(value)}`);
    }
    return Object.is(value, -0) ? 0 : value;
  }

  if (typeof value === 'bigint' || typeof value === 'function' || typeof value === 'symbol') {
    throw new TypeError(`Cannot canonically serialize ${typeof value}`);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => {
      const normalized = canonicalize(item, String(index));
      return normalized === undefined ? null : normalized;
    });
  }

  if (!isPlainOrDataObject(value)) {
    return value;
  }

  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value).sort()) {
    const raw = value[key];
    if (raw === undefined || typeof raw === 'function' || typeof raw === 'symbol') {
      continue;
    }
    const item = canonicalize(raw, key);
    if (item === undefined) {
      continue;
    }
    Object.defineProperty(out, key, {
      value: item,
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
  return out;
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(canonicalize(value));
}

/**
 * Converts arbitrary records (including legacy diagnostic payloads that might contain
 * NaN/Infinity/BigInt) into canonical-safe JSON values without converting NaN into zero/null.
 */
export function toCanonicalSafeValue(value: unknown, seen = new WeakSet<object>()): unknown {
  if (value === null || value === undefined) return value === undefined ? null : null;
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return '[NON_FINITE:NaN]';
    if (!Number.isFinite(value)) return value > 0 ? '[NON_FINITE:Infinity]' : '[NON_FINITE:-Infinity]';
    return Object.is(value, -0) ? 0 : value;
  }
  if (typeof value === 'bigint') return `[BIGINT:${value.toString()}]`;
  if (typeof value === 'function' || typeof value === 'symbol') return `[UNSERIALIZABLE:${typeof value}]`;
  if (typeof value !== 'object') return value;

  if (typeof (value as { toJSON?: () => unknown }).toJSON === 'function') {
    return toCanonicalSafeValue((value as { toJSON: () => unknown }).toJSON(), seen);
  }

  if (seen.has(value)) return '[CIRCULAR_REF]';
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => toCanonicalSafeValue(item, seen));
  }

  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value as Record<string, unknown>).sort()) {
    const prop = (value as Record<string, unknown>)[key];
    if (prop === undefined) continue;
    Object.defineProperty(out, key, {
      value: toCanonicalSafeValue(prop, seen),
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
  return out;
}

// FIPS 180-4 SHA-256 constants
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/**
 * Pure TypeScript UTF-8 SHA-256 returning lowercase 64-character hex.
 * Matches Node `crypto.createHash('sha256').update(input, 'utf8').digest('hex')`
 * bit-for-bit, including non-ASCII Unicode strings (`°C`, `μ`, `Pušić`, `₹`).
 */
export function sha256Hex(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const bitLen = bytes.length * 8;
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLength - 8, highBits, false);
  view.setUint32(paddedLength - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

export function canonicalHash(value: unknown): string {
  return sha256Hex(canonicalJson(value));
}

// =============================================================================
// SECRET CANARIES & REDACTION
// =============================================================================

export interface SecretCanaryPattern {
  name: string;
  pattern: RegExp;
  replacement: string;
}

export const SECRET_CANARIES: readonly SecretCanaryPattern[] = [
  {
    name: 'private_key_block',
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
    replacement: '[REDACTED_PRIVATE_KEY]'
  },
  {
    name: 'google_api_key',
    pattern: /\bAIza[0-9A-Za-z\-_]{20,50}\b/g,
    replacement: '[REDACTED_KEY]'
  },
  {
    name: 'aws_access_key',
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
    replacement: '[REDACTED_AWS_KEY]'
  },
  {
    name: 'openai_style_key',
    pattern: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}\b/g,
    replacement: '[REDACTED_SECRET_KEY]'
  },
  {
    name: 'github_token',
    pattern: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g,
    replacement: '[REDACTED_GITHUB_TOKEN]'
  },
  {
    name: 'slack_token',
    pattern: /\bxox[abpr]-[A-Za-z0-9-]{10,}\b/g,
    replacement: '[REDACTED_SLACK_TOKEN]'
  },
  {
    name: 'stripe_key',
    pattern: /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}\b/g,
    replacement: '[REDACTED_STRIPE_KEY]'
  },
  {
    name: 'bearer_header',
    pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{20,}/g,
    replacement: 'Bearer [REDACTED_TOKEN]'
  },
  {
    name: 'jwt',
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
    replacement: '[REDACTED_JWT]'
  },
  {
    name: 'env_assignment',
    pattern: /\b(API_KEY|GEMINI_API_KEY|EXA_API_KEY|FIRECRAWL_API_KEY|SECRET|TOKEN|PASSWORD|PASSWD)\s*=\s*\S{8,}/gi,
    replacement: '$1=[REDACTED]'
  }
] as const;

export interface CanaryFinding {
  canary: string;
  path: string;
}

export function scanForSecretCanaries(
  value: unknown,
  findings: CanaryFinding[] = [],
  trail = '$',
  seen = new WeakSet<object>()
): CanaryFinding[] {
  if (typeof value === 'string') {
    for (const canary of SECRET_CANARIES) {
      const rx = new RegExp(canary.pattern.source, canary.pattern.flags.replace('g', ''));
      if (rx.test(value)) {
        findings.push({ canary: canary.name, path: trail });
      }
    }
    return findings;
  }

  if (!value || typeof value !== 'object') return findings;
  if (seen.has(value)) return findings;
  seen.add(value);

  if (Array.isArray(value)) {
    value.forEach((item, index) => scanForSecretCanaries(item, findings, `${trail}[${index}]`, seen));
    return findings;
  }

  for (const key of Object.keys(value as Record<string, unknown>)) {
    scanForSecretCanaries((value as Record<string, unknown>)[key], findings, `${trail}.${key}`, seen);
  }
  return findings;
}

export function redactSecretCanaries(input: string): string {
  if (!input || typeof input !== 'string') return '';
  let output = input;
  for (const canary of SECRET_CANARIES) {
    output = output.replace(canary.pattern, canary.replacement);
  }
  return output;
}

// =============================================================================
// DEFAULT-DENY PAYLOAD ALLOWLIST & HASH-LINKED AUDIT ENVELOPE
// =============================================================================

export const DEFAULT_AUDIT_PAYLOAD_ALLOWLIST: readonly string[] = [
  'task_id',
  'task_family',
  'ingredient_id',
  'ingredient_name',
  'grade',
  'jurisdiction',
  'tool',
  'tool_call_id',
  'args_hash',
  'response_hash',
  'record_hash',
  'previous_record_hash',
  'new_record_hash',
  'status',
  'verdict',
  'decision',
  'reason',
  'note',
  'duration_ms',
  'passed',
  'failed',
  'total',
  'score',
  'source_count',
  'source_ids',
  'query_count',
  'requires_human_approval',
  'classification',
  'model'
] as const;

export function redactAuditPayload(
  payload: Record<string, unknown>,
  allowlist: readonly string[] = DEFAULT_AUDIT_PAYLOAD_ALLOWLIST
): Record<string, unknown> {
  const allowedSet = new Set(allowlist);
  const redacted: Record<string, unknown> = {};
  for (const key of Object.keys(payload).sort()) {
    if (!allowedSet.has(key)) continue;
    const raw = payload[key];
    if (raw === undefined) continue;
    if (typeof raw === 'string') {
      redacted[key] = redactSecretCanaries(raw);
    } else if (Array.isArray(raw)) {
      redacted[key] = raw.map((item) => (typeof item === 'string' ? redactSecretCanaries(item) : toCanonicalSafeValue(item)));
    } else {
      redacted[key] = toCanonicalSafeValue(raw);
    }
  }
  return redacted;
}

export interface HashLinkedAuditEntry {
  schema: typeof ENVELOPE_SCHEMA_VERSION;
  runId: string;
  capsuleId: string;
  seq: number;
  ts: string;
  lineage: AuditLineage;
  kind: string;
  effectClass: EffectClass;
  taskFamily: string;
  parentHash: string;
  entryHash: string;
  payload: Record<string, unknown>;
}

export interface CreateAuditEntryOptions {
  runId: string;
  capsuleId: string;
  seq: number;
  ts?: string;
  lineage: AuditLineage;
  kind: string;
  effectClass: EffectClass;
  taskFamily: string;
  parentHash?: string;
  payload: Record<string, unknown>;
  allowlist?: readonly string[];
  rejectSecrets?: boolean;
}

export function createHashLinkedAuditEntry(options: CreateAuditEntryOptions): HashLinkedAuditEntry {
  if (!ID_PATTERN.test(options.runId)) {
    throw new Error(`Invalid runId: ${options.runId}`);
  }
  if (!ID_PATTERN.test(options.capsuleId)) {
    throw new Error(`Invalid capsuleId: ${options.capsuleId}`);
  }
  if (!Number.isSafeInteger(options.seq) || options.seq < 0) {
    throw new Error(`Invalid audit sequence number: ${options.seq}`);
  }

  const parentHash = options.parentHash ?? GENESIS_HASH;
  if (!HASH_PATTERN.test(parentHash)) {
    throw new Error(`Invalid parentHash: ${parentHash}`);
  }
  if (options.seq === 0 && parentHash !== GENESIS_HASH) {
    throw new Error('Sequence 0 audit entry must link to GENESIS_HASH.');
  }
  if (options.seq > 0 && parentHash === GENESIS_HASH) {
    throw new Error('Non-zero audit entry cannot link to GENESIS_HASH.');
  }

  if (options.rejectSecrets !== false) {
    const rawFindings = scanForSecretCanaries(options.payload);
    if (rawFindings.length > 0) {
      throw new Error(`Secret canary detected in audit payload (${rawFindings[0].canary} at ${rawFindings[0].path}).`);
    }
  }

  const sanitizedPayload = redactAuditPayload(options.payload, options.allowlist);
  const residualFindings = scanForSecretCanaries(sanitizedPayload);
  if (residualFindings.length > 0) {
    throw new Error(`Secret canary remained after payload sanitization (${residualFindings[0].canary}).`);
  }

  const ts = options.ts || new Date().toISOString();
  const body = {
    schema: ENVELOPE_SCHEMA_VERSION,
    runId: options.runId,
    capsuleId: options.capsuleId,
    seq: options.seq,
    ts,
    lineage: options.lineage,
    kind: options.kind,
    effectClass: options.effectClass,
    taskFamily: options.taskFamily,
    parentHash,
    payload: sanitizedPayload
  };

  const entryHash = canonicalHash(body);
  return {
    ...body,
    entryHash
  };
}

export function appendHashLinkedAuditEntry(
  existingChain: readonly HashLinkedAuditEntry[],
  nextOptions: Omit<CreateAuditEntryOptions, 'seq' | 'parentHash'>
): HashLinkedAuditEntry[] {
  const prev = existingChain.length > 0 ? existingChain[existingChain.length - 1] : null;
  const nextEntry = createHashLinkedAuditEntry({
    ...nextOptions,
    seq: prev ? prev.seq + 1 : 0,
    parentHash: prev ? prev.entryHash : GENESIS_HASH
  });
  return [...existingChain, nextEntry];
}

export interface AuditChainVerificationResult {
  ok: boolean;
  entryCount: number;
  rootHash: string;
  failedCheck?:
    | 'empty_mismatch'
    | 'schema_invalid'
    | 'seq_discontinuity'
    | 'parent_link_broken'
    | 'entry_hash_mismatch'
    | 'secret_canary_detected'
    | 'root_truncation_or_mismatch';
  reason?: string;
}

export function verifyHashLinkedAuditChain(
  entries: readonly HashLinkedAuditEntry[],
  expectedRootHash?: string
): AuditChainVerificationResult {
  if (entries.length === 0) {
    if (expectedRootHash && expectedRootHash !== GENESIS_HASH) {
      return {
        ok: false,
        entryCount: 0,
        rootHash: GENESIS_HASH,
        failedCheck: 'empty_mismatch',
        reason: 'Audit chain is empty but an active rootHash was expected (possible truncation).'
      };
    }
    return { ok: true, entryCount: 0, rootHash: GENESIS_HASH };
  }

  let expectedParent = GENESIS_HASH;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (
      !entry ||
      entry.schema !== ENVELOPE_SCHEMA_VERSION ||
      !ID_PATTERN.test(entry.runId) ||
      !ID_PATTERN.test(entry.capsuleId) ||
      !HASH_PATTERN.test(entry.parentHash) ||
      !HASH_PATTERN.test(entry.entryHash)
    ) {
      return {
        ok: false,
        entryCount: i,
        rootHash: expectedParent,
        failedCheck: 'schema_invalid',
        reason: `Entry ${i} failed envelope schema validation.`
      };
    }

    if (entry.seq !== i) {
      return {
        ok: false,
        entryCount: i,
        rootHash: expectedParent,
        failedCheck: 'seq_discontinuity',
        reason: `Expected seq ${i}, got ${entry.seq}.`
      };
    }

    if (entry.parentHash !== expectedParent) {
      return {
        ok: false,
        entryCount: i,
        rootHash: expectedParent,
        failedCheck: 'parent_link_broken',
        reason: `Entry ${i} parentHash does not match previous entryHash.`
      };
    }

    const findings = scanForSecretCanaries(entry.payload);
    if (findings.length > 0) {
      return {
        ok: false,
        entryCount: i,
        rootHash: expectedParent,
        failedCheck: 'secret_canary_detected',
        reason: `Secret canary (${findings[0].canary}) detected in entry ${i}.`
      };
    }

    const { entryHash: claimedHash, ...body } = entry;
    const recomputed = canonicalHash(body);
    if (recomputed !== claimedHash) {
      return {
        ok: false,
        entryCount: i,
        rootHash: expectedParent,
        failedCheck: 'entry_hash_mismatch',
        reason: `Entry ${i} digest mismatch (record modified).`
      };
    }

    expectedParent = claimedHash;
  }

  if (expectedRootHash && expectedParent !== expectedRootHash) {
    return {
      ok: false,
      entryCount: entries.length,
      rootHash: expectedParent,
      failedCheck: 'root_truncation_or_mismatch',
      reason: 'Final audit chain rootHash does not match expected rootHash (possible truncation).'
    };
  }

  return {
    ok: true,
    entryCount: entries.length,
    rootHash: expectedParent
  };
}

// =============================================================================
// EXECUTION RECEIPT BUILDER & VERIFIER
// =============================================================================

export interface ExecutionReceipt {
  schema: typeof RECEIPT_SCHEMA_VERSION;
  envelopeSchema: typeof ENVELOPE_SCHEMA_VERSION;
  runId: string;
  capsuleId: string;
  capsuleRoot: string;
  entryCount: number;
  artifactDigest: string | null;
  gateReceiptDigest: string | null;
  gateVerdict: string | null;
  createdAt: string;
  receiptHash: string;
  signature: string | null;
}

export interface BuildReceiptOptions {
  runId: string;
  capsuleId: string;
  entries: readonly HashLinkedAuditEntry[];
  artifact?: unknown;
  artifactDigest?: string | null;
  gateReceipt?: { verdict?: string | null; [k: string]: unknown } | null;
  createdAt?: string;
  signer?: (receiptHash: string) => string;
}

export function buildExecutionReceipt(options: BuildReceiptOptions): ExecutionReceipt {
  const verification = verifyHashLinkedAuditChain(options.entries);
  if (!verification.ok) {
    throw new Error(`Cannot issue execution receipt for invalid audit chain: ${verification.reason}`);
  }

  const artifactDigest = options.artifactDigest
    ? options.artifactDigest
    : options.artifact !== undefined
      ? canonicalHash(toCanonicalSafeValue(options.artifact))
      : null;

  if (artifactDigest !== null && !HASH_PATTERN.test(artifactDigest)) {
    throw new Error(`Invalid artifactDigest: ${artifactDigest}`);
  }

  const gateReceiptDigest = options.gateReceipt ? canonicalHash(toCanonicalSafeValue(options.gateReceipt)) : null;
  const unsigned = {
    schema: RECEIPT_SCHEMA_VERSION,
    envelopeSchema: ENVELOPE_SCHEMA_VERSION,
    runId: options.runId,
    capsuleId: options.capsuleId,
    capsuleRoot: verification.rootHash,
    entryCount: verification.entryCount,
    artifactDigest,
    gateReceiptDigest,
    gateVerdict: options.gateReceipt?.verdict ?? null,
    createdAt: options.createdAt || new Date().toISOString(),
    signature: null
  };

  const receiptHash = canonicalHash(unsigned);
  return {
    ...unsigned,
    receiptHash,
    signature: typeof options.signer === 'function' ? options.signer(receiptHash) : null
  };
}

export function verifyExecutionReceipt(
  receipt: ExecutionReceipt,
  entries?: readonly HashLinkedAuditEntry[],
  options?: { verifier?: (receiptHash: string, signature: string) => boolean }
): { ok: boolean; check: string; reason?: string } {
  if (
    !receipt ||
    receipt.schema !== RECEIPT_SCHEMA_VERSION ||
    receipt.envelopeSchema !== ENVELOPE_SCHEMA_VERSION ||
    !ID_PATTERN.test(receipt.runId) ||
    !ID_PATTERN.test(receipt.capsuleId) ||
    !HASH_PATTERN.test(receipt.capsuleRoot) ||
    !HASH_PATTERN.test(receipt.receiptHash) ||
    !Number.isSafeInteger(receipt.entryCount) ||
    receipt.entryCount < 0
  ) {
    return { ok: false, check: 'schema', reason: 'Execution receipt schema or digest fields are invalid.' };
  }

  const { receiptHash: claimedHash, signature, ...rest } = receipt;
  const recomputed = canonicalHash({ ...rest, signature: null });
  if (recomputed !== claimedHash) {
    return { ok: false, check: 'receipt_hash', reason: 'Receipt hash mismatch.' };
  }

  if (typeof options?.verifier === 'function') {
    if (!signature) {
      return { ok: false, check: 'signature', reason: 'Receipt is unsigned.' };
    }
    if (!options.verifier(claimedHash, signature)) {
      return { ok: false, check: 'signature', reason: 'Receipt signature failed verification.' };
    }
  }

  if (entries) {
    const chainCheck = verifyHashLinkedAuditChain(entries, receipt.capsuleRoot);
    if (!chainCheck.ok) {
      return { ok: false, check: chainCheck.failedCheck || 'audit_chain', reason: chainCheck.reason };
    }
    if (chainCheck.entryCount !== receipt.entryCount) {
      return { ok: false, check: 'entry_count', reason: 'Audit chain length does not match receipt entryCount.' };
    }
  }

  return { ok: true, check: 'ok' };
}
