import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const policy = readFileSync('docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md', 'utf8');
const protocol = readFileSync('docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md', 'utf8');
for (const [label, source] of [['scientific policy', policy], ['AI review protocol', protocol]]) {
  assert.match(source, /ISO\/IEC 17025/, `${label}: ISO\/IEC 17025 requirement missing`);
  assert.match(source, /ILAC MRA/, `${label}: ILAC MRA traceability missing`);
  assert.match(source, /scope/i, `${label}: accreditation scope verification missing`);
  assert.match(source, /SCOPE_NOT_VERIFIED/, `${label}: fail-closed scope state missing`);
  assert.match(source, /finished[- ]formula/i, `${label}: finished-formula testing distinction missing`);
}
assert.match(policy, /NOT_ACCREDITED_FOR_SCOPE/);
assert.match(protocol, /NOT_ACCREDITED_FOR_SCOPE/);
console.log('INTERNATIONAL LAB ACCREDITATION AND TEST REPORT POLICY CONTRACT PASS');
