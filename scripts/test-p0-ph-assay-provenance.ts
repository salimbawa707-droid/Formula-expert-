import assert from 'node:assert/strict';
import { runN2AcidBaseDataFoundationTestSuite } from '../src/utils/__tests__/p2PhaseN2AcidBaseDataFoundation.regression.test.ts';
import { mapFormulationIngredientToPHEngineInput } from '../src/utils/pHEngineAdapter.ts';

const result = runN2AcidBaseDataFoundationTestSuite();
assert.equal(result.failed, 0, 'acid/base provenance regression suite must pass');

const evidenceUrl = 'https://manufacturer.example/tds/labsa';
const mapped = mapFormulationIngredientToPHEngineInput({
  name: 'LABSA Custom Batch',
  percentage: 10,
  activeMatterPct: 94.5,
  activeMatterInputSource: 'SOURCE_BACKED',
  activeMatterEvidenceId: 'evidence-labsa-tds-2026',
  activeMatterEvidenceUrl: evidenceUrl,
  activeMatterEvidenceSourceType: 'MANUFACTURER_TDS',
  provenance: {
    sourceType: 'MANUFACTURER_TDS',
    source: 'Manufacturer TDS',
    sourceUrl: evidenceUrl,
    verificationStatus: 'VERIFIED',
    verifiedAt: '2026-12-30'
  }
});

assert.equal(mapped.activeMatterInputSource, 'SOURCE_BACKED');
assert.equal(mapped.activeMatterEvidenceId, 'evidence-labsa-tds-2026');
assert.equal(mapped.activeMatterEvidenceUrl, evidenceUrl);
assert.equal(mapped.activeMatterEvidenceSourceType, 'MANUFACTURER_TDS');
assert.equal(mapped.provenance?.verificationStatus, 'VERIFIED');

console.log('test-p0-ph-assay-provenance: acid/base evidence classification and pH adapter provenance checks passed.');
