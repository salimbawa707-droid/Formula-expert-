import assert from 'node:assert/strict';
import {
  AUTHORITATIVE_EVIDENCE_REGISTRY,
  lookupScientificEvidenceRecord,
  type ScientificEvidenceRecord
} from '../src/data/scientificEvidenceRegistry';

// COA remains a distinct supported class; this change does not conflate it with TDS.
const coaType: ScientificEvidenceRecord['sourceType'] = 'SUPPLIER_COA';
assert.equal(coaType, 'SUPPLIER_COA');

const expectedSupplierTds = [
  'EVID-GLDA-47-SPEC',
  'EVID-EDTA-4NA-99-SPEC',
  'EVID-EDTA-4NA-39-SPEC',
  'EVID-MGDA-40-SPEC',
  'EVID-NTA-3NA-99-SPEC'
] as const;

for (const evidenceId of expectedSupplierTds) {
  const record = AUTHORITATIVE_EVIDENCE_REGISTRY[evidenceId];
  assert.ok(record, evidenceId + ' must remain in the authoritative registry');
  assert.equal(record.sourceType, 'SUPPLIER_TDS', evidenceId + ' is a supplier technical data/specification sheet, not a lot CoA');
  assert.match(record.documentReference, /TDS.*\.pdf$/i, evidenceId + ' must reference a TDS document');
  assert.equal(record.reviewStatus, 'AI_REVIEWED_NOT_SOURCE_VERIFIED');
  assert.equal(record.reviewerId, 'AI_DUAL_PASS');
  assert.equal(record.reviewScope, 'METADATA_AND_PROVENANCE_ONLY');
  assert.equal(lookupScientificEvidenceRecord(evidenceId), null, 'AI-only review must not unlock quantitative use');
}

// A lot-specific CoA cannot be inferred from a supplier's general TDS.
// Any future COA record must carry a non-TDS document reference.
for (const record of Object.values(AUTHORITATIVE_EVIDENCE_REGISTRY)) {
  if (record.sourceType === 'SUPPLIER_COA') {
    assert.doesNotMatch(record.documentReference, /TDS/i,
      record.evidenceId + ' must not label a TDS document as a CoA');
  }
  if (record.sourceType === 'SUPPLIER_TDS') {
    assert.match(record.documentReference, /TDS/i,
      record.evidenceId + ' must retain explicit TDS document provenance');
  }
}

// Every registry record has only an AI metadata/provenance review; none is independently source/grade verified.
const allRecords = Object.values(AUTHORITATIVE_EVIDENCE_REGISTRY);
assert.equal(allRecords.length, 10, 'registry record count must remain stable');
for (const record of allRecords) {
  assert.equal(record.reviewStatus, 'AI_REVIEWED_NOT_SOURCE_VERIFIED', record.evidenceId);
  assert.equal(record.reviewScope, 'METADATA_AND_PROVENANCE_ONLY', record.evidenceId);
  assert.equal(lookupScientificEvidenceRecord(record.evidenceId), null, record.evidenceId + ' must fail closed until source/grade verification');
}

// Non-supplier evidence classifications must not be rewritten by this correction.
assert.equal(AUTHORITATIVE_EVIDENCE_REGISTRY['EVID-CITRATE-DIHYDRATE-SPEC'].sourceType, 'HANDBOOK_REFERENCE');
assert.equal(AUTHORITATIVE_EVIDENCE_REGISTRY['EVID-STPP-94-SPEC'].sourceType, 'STANDARDS_SPECIFICATION');
assert.equal(AUTHORITATIVE_EVIDENCE_REGISTRY['EVID-ZEOLITE-4A-SPEC'].sourceType, 'STANDARDS_SPECIFICATION');
assert.equal(AUTHORITATIVE_EVIDENCE_REGISTRY['EVID-SOCI-GLUCONATE-SPEC'].sourceType, 'HANDBOOK_REFERENCE');

console.log('SCIENTIFIC EVIDENCE PROVENANCE TAXONOMY PASS');
console.log(JSON.stringify({ supplierTdsRecordsCorrected: expectedSupplierTds.length, registryRecordsDowngradedFromUnsupportedApproval: allRecords.length, quantitativeLookupFailClosed: true, coaAndTdsKeptDistinct: true, unrelatedEvidenceClassesPreserved: true }, null, 2));
