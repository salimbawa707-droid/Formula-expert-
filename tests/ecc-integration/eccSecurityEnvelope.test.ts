import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  appendHashLinkedAuditEntry,
  buildExecutionReceipt,
  canonicalHash,
  canonicalJson,
  createHashLinkedAuditEntry,
  effectRank,
  GENESIS_HASH,
  isEffectPermitted,
  redactAuditPayload,
  redactSecretCanaries,
  scanForSecretCanaries,
  sha256Hex,
  toCanonicalSafeValue,
  verifyExecutionReceipt,
  verifyHashLinkedAuditChain,
  type HashLinkedAuditEntry
} from '../../src/utils/eccSecurityEnvelope.ts';
import { sanitizeErrorMessage } from '../../src/services/serverSecurity.ts';

function runTests() {
  // 1. Canonical JSON ordering, -0 normalization, Date.toJSON, NaN refusal
  const a = canonicalJson({ b: 2, a: { y: -0, x: 'LABSA' }, d: new Date('2026-01-15T00:00:00.000Z') });
  const b = canonicalJson({ d: new Date('2026-01-15T00:00:00.000Z'), a: { x: 'LABSA', y: 0 }, b: 2 });
  assert.equal(a, b, 'Canonical JSON must ignore object property insertion order and normalize -0 to 0');
  assert.throws(() => canonicalJson({ activeMatter: Number.NaN }), /non-finite/i);
  assert.throws(() => canonicalJson({ pH: Number.POSITIVE_INFINITY }), /non-finite/i);

  const safeLegacy = toCanonicalSafeValue({ activeMatter: Number.NaN, pH: 7.2 }) as Record<string, unknown>;
  assert.equal(safeLegacy.activeMatter, '[NON_FINITE:NaN]');
  assert.equal(safeLegacy.pH, 7.2);

  // 2. Pure-TS UTF-8 SHA-256 bit-for-bit parity with Node crypto
  const testVectors = [
    '',
    'abc',
    'a'.repeat(55),
    'a'.repeat(56),
    'a'.repeat(64),
    'a'.repeat(129),
    'Pušić surfactant assay: 70.0 % w/w at 25°C, viscosity 1200 μPa·s, cost ₹210/kg',
    canonicalJson({ cas: '27176-87-0', grade: '96%', unit: '% w/w', temp: '25°C' })
  ];

  for (const vector of testVectors) {
    const expected = crypto.createHash('sha256').update(vector, 'utf8').digest('hex');
    const actual = sha256Hex(vector);
    assert.equal(actual, expected, `SHA-256 parity failed for vector: ${vector.slice(0, 40)}`);
  }

  // 3. Secret canary scanning & redaction without corrupting chemical IDs
  const leakyPayload = {
    msg: 'Failed with AIzaSyTestFakeKey1234567890abcdef and AKIAIOSFODNN7EXAMPLE12',
    auth: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signaturepart12345',
    github: 'ghp_1234567890abcdefghij1234567890abcd',
    env: 'EXA_API_KEY=supersecretvalue123'
  };
  const findings = scanForSecretCanaries(leakyPayload);
  assert.ok(findings.length >= 4, 'Expected multiple secret canaries to be detected');

  const sanitizedErr = sanitizeErrorMessage(
    'Error reading /app/applet/secret.json with token ghp_1234567890abcdefghij1234567890abcd by chemist@lab.example'
  );
  assert.ok(!sanitizedErr.includes('ghp_1234567890'), 'GitHub token must be redacted');
  assert.ok(!sanitizedErr.includes('/app/applet'), 'Server path must be redacted');
  assert.ok(!sanitizedErr.includes('chemist@lab.example'), 'Email must be redacted');

  const safeChemText = 'CAS 27176-87-0 | SLES 70% (% w/w) | Grade N70';
  assert.equal(redactSecretCanaries(safeChemText), safeChemText, 'Valid chemical strings must not be altered');

  // Default-deny payload allowlist strips arbitrary non-allowlisted fields
  const redacted = redactAuditPayload({
    ingredient_id: 'labsa',
    status: 'NEEDS_VERIFICATION',
    rawApiSecret: 'sk-test-should-never-appear-123456789012'
  });
  assert.equal(redacted.ingredient_id, 'labsa');
  assert.equal('rawApiSecret' in redacted, false);

  // 4. Effect classes SE0..SE4
  assert.ok(effectRank('SE0') < effectRank('SE2'));
  assert.equal(isEffectPermitted('SE2', 'SE2'), true);
  assert.equal(isEffectPermitted('SE3', 'SE2'), false);

  // 5. Hash-linked audit chain & tamper/truncation detection
  let chain: HashLinkedAuditEntry[] = [];
  chain = appendHashLinkedAuditEntry(chain, {
    runId: 'run-ecc-1',
    capsuleId: 'cap-research-1',
    lineage: 'plan',
    kind: 'query_plan_created',
    effectClass: 'SE0',
    taskFamily: 'ingredient_research',
    payload: { ingredient_name: 'Aristo 9', query_count: 4, status: 'PLANNED' }
  });
  chain = appendHashLinkedAuditEntry(chain, {
    runId: 'run-ecc-1',
    capsuleId: 'cap-research-1',
    lineage: 'interaction',
    kind: 'evidence_classified',
    effectClass: 'SE1',
    taskFamily: 'ingredient_research',
    payload: { ingredient_name: 'Aristo 9', source_count: 3, requires_human_approval: true }
  });

  const validChain = verifyHashLinkedAuditChain(chain);
  assert.equal(validChain.ok, true);
  assert.equal(validChain.entryCount, 2);

  // Tamper test
  const tampered: HashLinkedAuditEntry[] = [
    chain[0],
    { ...chain[1], payload: { ...chain[1].payload, requires_human_approval: false } }
  ];
  const tamperCheck = verifyHashLinkedAuditChain(tampered);
  assert.equal(tamperCheck.ok, false);
  assert.equal(tamperCheck.failedCheck, 'entry_hash_mismatch');

  // Truncation test
  const truncatedCheck = verifyHashLinkedAuditChain([chain[0]], validChain.rootHash);
  assert.equal(truncatedCheck.ok, false);
  assert.equal(truncatedCheck.failedCheck, 'root_truncation_or_mismatch');

  // Secret canary refusal inside audit entry creation
  assert.throws(() =>
    createHashLinkedAuditEntry({
      runId: 'run-ecc-2',
      capsuleId: 'cap-research-2',
      seq: 0,
      lineage: 'attempt',
      kind: 'bad_secret',
      effectClass: 'SE0',
      taskFamily: 'ingredient_research',
      parentHash: GENESIS_HASH,
      payload: { note: 'Bearer abcdefghijklmnopqrstuvwxyz1234567890' }
    })
  );

  // 6. Execution receipt & detached signature verification
  const artifact = { ingredient: 'SLES', activeMatter: 70, unit: '% w/w' };
  const receipt = buildExecutionReceipt({
    runId: 'run-ecc-1',
    capsuleId: 'cap-research-1',
    entries: chain,
    artifact,
    gateReceipt: { verdict: 'PASS', total: 10 },
    signer: (digest) => sha256Hex(`hmac-demo:${digest}`)
  });

  assert.equal(receipt.artifactDigest, canonicalHash(artifact));
  const verifiedReceipt = verifyExecutionReceipt(receipt, chain, {
    verifier: (digest, sig) => sig === sha256Hex(`hmac-demo:${digest}`)
  });
  assert.equal(verifiedReceipt.ok, true);

  const badSig = verifyExecutionReceipt(receipt, chain, {
    verifier: () => false
  });
  assert.equal(badSig.ok, false);
  assert.equal(badSig.check, 'signature');

  console.log('ECC Security Envelope & Hash-Linked Audit tests: PASS');
}

runTests();
