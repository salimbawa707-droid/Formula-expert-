import assert from 'node:assert/strict';
import { runN2AcidBaseDataFoundationTestSuite } from '../src/utils/__tests__/p2PhaseN2AcidBaseDataFoundation.regression.test.ts';
import { mapFormulationIngredientToPHEngineInput } from '../src/utils/pHEngineAdapter.ts';
import { calculateAlkaliConsumption } from '../src/utils/calculators.ts';
import { StoichiometricNeutralizationEngine } from '../src/domain/ph/stoichiometricNeutralizationEngine.ts';
import { runPHEngineV2TestSuite } from '../src/utils/__tests__/pHEngineV2.regression.test.ts';
import { PHEngineV2 } from '../src/domain/ph/pHEngineV2.ts';

const result = runN2AcidBaseDataFoundationTestSuite();
const pHEngineResult = runPHEngineV2TestSuite();
assert.equal(pHEngineResult.failed, 0, 'pH engine provenance and scientific regression suite must pass');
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

const scenarioIngredients = [
  { name: 'LABSA Custom Batch', percentage: 10, activeMatterPct: 94.5, activeMatterInputSource: 'USER_ENTERED' as const },
  { name: 'Caustic Soda Lye 50%', percentage: 2, activeMatterPct: 50, activeMatterInputSource: 'USER_ENTERED' as const }
];

const pHScenario = PHEngineV2.calculatePH([
  { name: 'LABSA', rawPercent: 10, activePercent: 94.5, activeMatterInputSource: 'USER_ENTERED' },
  { name: 'NaOH 50%', rawPercent: 2, activePercent: 50, activeMatterInputSource: 'USER_ENTERED' }
], 100);
assert.ok(Number.isFinite(pHScenario.pH), 'pH may remain available as a numeric scenario prediction');
assert.equal(pHScenario.confidence, 0, 'unverified explicit assays must not receive pH confidence');
assert.equal(pHScenario.modelValidity, 'LOW');
assert.ok(
  pHScenario.warnings.some(w => /PH_ASSAY_UNVERIFIED/.test(w)),
  'pH result must disclose unverified assay scenario inputs'
);

const neutralization = StoichiometricNeutralizationEngine.evaluatePrimaryNeutralization(scenarioIngredients, 100);
assert.ok(
  neutralization.value.warnings.some(w => /scenario input/i.test(w)),
  'stoichiometric neutralization must disclose unverified assays as scenario-only'
);
assert.equal(neutralization.maturity, 'MODEL_PREDICTION');

const alkaliConsumption = calculateAlkaliConsumption(scenarioIngredients);
assert.equal(alkaliConsumption.confidence, 0, 'unverified explicit assays must not receive 100% confidence');
assert.ok(
  alkaliConsumption.limitations.some(w => /scenario-only/i.test(w)),
  'alkali-consumption result must disclose unverified assay limitations'
);

console.log('test-p0-ph-assay-provenance: acid/base evidence classification and pH adapter provenance checks passed.');
