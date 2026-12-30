import assert from 'node:assert/strict';
import { StoichiometricNeutralizationEngine } from '../src/domain/ph/stoichiometricNeutralizationEngine';

// Pure reference 1:1 case with explicit single mass basis and verifiable published reference provenance.
// 326.49 g pure monoprotic C12 LABSA = 1.0000 mol-equivalent.
// 40.00 g pure mono-equivalent NaOH = 1.0000 mol-equivalent.
// Balance remaining mass with water so FULL_FORMULA mass closure succeeds cleanly.
const supported = StoichiometricNeutralizationEngine.evaluatePrimaryNeutralization([
  {
    name: 'LABSA 100% Reference',
    rawKg: 0.32649,
    isPureReferenceChemical: true,
    activePercent: 100,
    assayProvenanceClass: 'PUBLISHED_REFERENCE',
    sourceRef: 'CRC / reference stoichiometric constant for pure C12 LAS acid',
  } as any,
  {
    name: 'NaOH 100% Reference',
    rawKg: 0.04,
    isPureReferenceChemical: true,
    activePercent: 100,
    assayProvenanceClass: 'PUBLISHED_REFERENCE',
    sourceRef: 'CRC Handbook of Chemistry and Physics',
  } as any,
  {
    name: 'Water',
    rawKg: 0.63351,
  } as any,
], 1).value;

assert.equal(supported.boundedNeutralizationInterval?.status, 'FULLY_NEUTRALIZED');
assert.equal(supported.boundedNeutralizationInterval?.formulaClassificationStatus, 'FULLY_NEUTRALIZED');
assert.equal(supported.boundedNeutralizationInterval?.releaseEligible, false);
assert.equal(supported.boundedNeutralizationInterval?.authoritativeEquilibriumAuthority, 'PHEngineV2');
assert.equal(supported.boundedNeutralizationInterval?.massBalanced, true);
assert(
  Math.abs((supported.boundedNeutralizationInterval?.arithmetic?.acidEquivalentsEq?.nominal ?? 0) - 1) < 1e-4,
  'Expected 1 mol-equivalent pure LABSA'
);
assert(
  Math.abs((supported.boundedNeutralizationInterval?.arithmetic?.baseEquivalentsEq?.nominal ?? 0) - 1) < 1e-4,
  'Expected 1 mol-equivalent pure NaOH'
);

// Commercial LABSA must NOT be treated as a pure single-molecule MW=326.49 acid.
// Even though the legacy nominal engine path still returns its backward-compatible state,
// the additive bounded assessment must explicitly fail closed.
const commercial = StoichiometricNeutralizationEngine.evaluatePrimaryNeutralization([
  {
    name: 'LABSA 90%',
    rawKg: 0.1,
    activePercent: 90,
    isCommercialGrade: true,
    assayProvenanceClass: 'SUPPLIER_TDS',
    documentReference: 'https://example.com/labsa-90-tds.pdf',
  } as any,
  {
    name: 'NaOH 100% Reference',
    rawKg: 0.012,
    isPureReferenceChemical: true,
    activePercent: 100,
    assayProvenanceClass: 'PUBLISHED_REFERENCE',
    sourceRef: 'CRC Handbook of Chemistry and Physics',
  } as any,
  {
    name: 'Water',
    rawKg: 0.888,
  } as any,
], 1).value;

assert.equal(commercial.boundedNeutralizationInterval?.releaseEligible, false);
assert.equal(commercial.boundedNeutralizationInterval?.formulaLevelClassificationBlocked, true);
assert.equal(commercial.boundedNeutralizationInterval?.arithmetic, null);
assert(
  commercial.boundedNeutralizationInterval?.status === 'BLOCKED_UNSUPPORTED_CHEMISTRY' ||
    commercial.boundedNeutralizationInterval?.status === 'INSUFFICIENT_DATA',
  `Expected commercial LABSA to block bounded neutralization, got ${commercial.boundedNeutralizationInterval?.status}`
);

// Conflicting simultaneous mass bases (rawKg + rawPercent) must fail closed in the bounded assessment.
const conflictingBasis = StoichiometricNeutralizationEngine.evaluatePrimaryNeutralization([
  {
    name: 'NaOH 100% Reference',
    rawKg: 0.04,
    rawPercent: 4,
    isPureReferenceChemical: true,
    activePercent: 100,
  } as any,
  {
    name: 'Water',
    rawKg: 0.96,
  } as any,
], 1).value;

assert.equal(conflictingBasis.boundedNeutralizationInterval?.status, 'INVALID_INPUT');
assert.equal(conflictingBasis.boundedNeutralizationInterval?.releaseEligible, false);
assert.equal(conflictingBasis.boundedNeutralizationInterval?.arithmetic, null);

// Empty formula still attaches boundedNeutralizationInterval on the early return path.
const empty = StoichiometricNeutralizationEngine.evaluatePrimaryNeutralization([], 1).value;
assert.equal(empty.boundedNeutralizationInterval?.status, 'INVALID_INPUT');
assert.equal(empty.boundedNeutralizationInterval?.releaseEligible, false);

console.log('PHASE 5B-2 STOICHIOMETRIC ENGINE INTEGRATION REGRESSION PASS');
