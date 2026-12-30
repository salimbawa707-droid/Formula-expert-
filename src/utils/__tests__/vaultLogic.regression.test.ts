/**
 * ============================================================================
 * SCIENTIFIC ROADMAP & EVIDENCE VAULT REGRESSION TEST SUITE
 * ============================================================================
 * 
 * Verifies:
 * 1. Initial roadmap state: Phase 4B is active and Phase 5 locked
 * 2. 64/55/97 inventory units are distinct; historical 59 is not the current verified manifest count
 * 3. SurfPro raw files and numerical inspection are tracked accurately
 * 4. At least one experimental dataset has a positive source-record count
 * 5. Pricing Integrity: Missing prices remain strictly null (never coerced to 0.00)
 * 6. Phase 5 Gate Rule: cannot unlock while Phase 4B active or unverified
 * 7. Promotion Rule: engine cannot be marked ready for validation without inspected data
 * 8. JSON export and import validator preserves state and detects corruption
 * 9. CSV export generates valid schema headers
 * 10. Forensic Audit: roundtrip preserves null prices and row counts
 * 11. Robust import error handling for malformed or missing arrays
 * 12. Duplicate Evidence and Dataset IDs detection
 * 13. Round-9 Forensic Audit: Artifact Consistency (JSON vs CSV vs MD)
 * 14. Round-10 Forensic Audit: Comprehensive Positive & Negative Gate Tests
 * ============================================================================
 */

import fs from 'node:fs';
import { INITIAL_VAULT_STATE } from '../../domain/vault/initialData';
import {
  calculateVaultMetrics,
  getDatasetInspectionSummary,
  computeBatchCostWithNullIntegrity,
  canUnlockPhase5,
  canPromoteEngineToValidation,
  validateAndParseVaultJSON,
  exportVaultToCSV,
  generateMarkdownReport
} from '../vault/vaultLogic';
import {
  verifyWorkbookAuthenticity,
  canConsumeEvidenceInCalculations
} from '../vault/workbookVerification';

export interface VaultTestResult {
  group: string;
  name: string;
  passed: boolean;
  actual?: any;
  expected?: any;
  message?: string;
}

function parseRobustCsv(csv: string): any[] {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const result: any = {};
    let current = '';
    let inQuotes = false;
    let col = 0;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        result[headers[col]] = current.replace(/^"|"$/g, '');
        current = '';
        col++;
      } else current += char;
    }
    result[headers[col]] = current.replace(/^"|"$/g, '');
    return result;
  });
}

export function runVaultLogicTestSuite() {
  const results: VaultTestResult[] = [];

  function assert(condition: boolean, group: string, name: string, message?: string, actual?: any, expected?: any) {
    results.push({
      group,
      name,
      passed: Boolean(condition),
      actual,
      expected,
      message: condition ? 'PASSED' : `FAILED: ${message || 'Assertion failed'}`
    });
  }

  // 1. Initial roadmap present, Phase 4B is active and Phase 5 locked
  const metrics = calculateVaultMetrics(INITIAL_VAULT_STATE);
  assert(metrics.currentPhaseId === 'phase-4b', 'Roadmap State', 'Current Phase is Phase 4B');
  assert(metrics.lockedPhasesCount === 1, 'Roadmap State', 'Locked Phases Count is 1');
  assert(metrics.closedPhasesCount === 4, 'Roadmap State', 'Closed Phases Count is 4');

  const phase4B = INITIAL_VAULT_STATE.phases.find(p => p.phaseId === 'phase-4b');
  assert(Boolean(phase4B), 'Roadmap State', 'Phase 4B exists in state');
  assert(phase4B?.status === 'ACTIVE', 'Roadmap State', 'Phase 4B status is ACTIVE');
  assert(phase4B?.reportedClosed === false, 'Roadmap State', 'Phase 4B reportedClosed is false');

  const phase5 = INITIAL_VAULT_STATE.phases.find(p => p.phaseId === 'phase-5');
  assert(Boolean(phase5), 'Roadmap State', 'Phase 5 exists in state');
  assert(phase5?.status === 'LOCKED', 'Roadmap State', 'Phase 5 status is LOCKED');

  // 2. 64/59/97 engine-count discrepancy is explicitly preserved
  assert(metrics.engineDiscrepancyClaimedA === 64, 'Engine Discrepancy', 'Claimed A count is 64');
  assert(metrics.engineDiscrepancyReconciledFiles === 55, 'Engine Discrepancy', 'Reconciled files count is 55 verified unique legacy-manifest paths');
  assert(metrics.engineDiscrepancyClaimedSubmodules === 97, 'Engine Discrepancy', 'Claimed submodules count is 97');
  assert(metrics.engineDiscrepancyStatus === 'REPORTED_UNVERIFIED', 'Engine Discrepancy', 'Status is REPORTED_UNVERIFIED');

  // 3. SurfPro source files are present and its former retrieval blocker is cleared
  const blocker = INITIAL_VAULT_STATE.activeBlockers.find(b => b.id === 'BLK-001');
  assert(!blocker, 'Active Blockers', 'BLK-001 is cleared because verified raw CSV artifacts are checked in');
  const surfproEvidence = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-002');
  assert(surfproEvidence?.downloadStatus === 'DOWNLOADED', 'Dataset Inspection', 'EVD-002 records the checked-in CSV as downloaded');
  assert(surfproEvidence?.numericalInspectionStatus === 'NUMERICALLY_INSPECTED', 'Dataset Inspection', 'EVD-002 records the reproducible numerical inspection');
  assert(INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-001')?.numericalInspectionStatus === 'UNINSPECTED', 'Dataset Inspection', 'EVD-001 remains an uninspected lead seed');
  assert(!INITIAL_VAULT_STATE.evidence.some(e => e.id === 'EVD-003'), 'Evidence Identity', 'Out-of-scope personal-care dataset is not registered in the laundry evidence vault');
  assert(INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-004')?.accessStatus === 'BLOCKED', 'Evidence Identity', 'EVD-004 citation mismatch remains quarantined');
  assert(INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-007')?.title.includes('aqueous surfactant phase behavior'), 'Evidence Identity', 'EVD-007 metadata matches the PhDat paper');
  const evd014 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-014');
  assert(evd014?.doi === '10.5650/jos.ess24197', 'Evidence Identity', 'EVD-014 identifies the 2025 J-Oleo-Science dishwashing study');
  assert(evd014?.licenseReviewStatus === 'PERMITTED_FOR_COMMERCIAL_REUSE', 'Evidence Rights', 'EVD-014 article-level CC BY 4.0 license is recorded');
  assert(evd014?.supportedEngineIds.includes('ENG-002'), 'Evidence Mapping', 'EVD-014 is linked to the mixed-CMC evidence scope');
  assert(evd014?.applicabilityMismatches.some(item => item.includes('not a direct foam-height')), 'Evidence Scope', 'EVD-014 cannot be misused as direct foam half-life validation');
  assert(INITIAL_VAULT_STATE.engines.find(engine => engine.id === 'ENG-002')?.existingEvidenceIds.includes('EVD-014'), 'Evidence Mapping', 'ENG-002 references EVD-014');
  const evd015 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-015');
  assert(evd015?.doi === '10.1007/s11743-008-1089-z', 'Evidence Identity', 'EVD-015 identifies the APG dishwashing formulation study');
  assert(evd015?.sampleCount === 30, 'Evidence Inventory', 'EVD-015 records 30 central-composite design runs');
  assert(evd015?.licenseReviewStatus === 'REVIEW_PENDING', 'Evidence Rights', 'EVD-015 cannot be reused commercially until rights are confirmed');
  assert(evd015?.applicabilityMismatches.some(item => item.includes('kinematic viscosity')), 'Evidence Scope', 'EVD-015 is not directly comparable to dynamic-viscosity output');
  const evd016 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-016');
  assert(evd016?.doi === '10.1007/s11743-015-1784-5', 'Evidence Identity', 'EVD-016 identifies the 2016 SLES/AOS nonionic dishwashing study');
  assert(evd016?.licenseReviewStatus === 'REVIEW_PENDING', 'Evidence Rights', 'EVD-016 numeric data remain blocked pending reuse-rights review');
  assert(evd016?.supportedEngineIds.includes('ENG-002'), 'Evidence Mapping', 'EVD-016 is linked to bounded mixed-CMC evidence');
  assert(evd016?.applicabilityMismatches.some(item => item.includes('foam decay')), 'Evidence Scope', 'EVD-016 foam-height figure is not foam half-life validation');
  assert(INITIAL_VAULT_STATE.engines.find(engine => engine.id === 'ENG-002')?.existingEvidenceIds.includes('EVD-016'), 'Evidence Mapping', 'ENG-002 references EVD-016');
  const evd017 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-017');
  assert(evd017?.evidenceType === 'REFERENCE_DATABASE', 'Evidence Identity', 'EVD-017 is a regulatory reference, not an experimental dataset');
  assert(evd017?.supportedClaims.some(claim => claim.includes('0.1 wt.%')), 'Regulatory Scope', 'EVD-017 records the EU domestic-cleaning NPE threshold');
  assert(evd017?.conditions.includes('prohibits placing on the market or use'), 'Regulatory Scope', 'EVD-017 follows the legal restriction wording rather than implying a manufacturing ban');
  assert(evd017?.conditions.includes('article-weight threshold'), 'Regulatory Scope', 'EVD-017 keeps Entry 46a textile article weight distinct from detergent mixture concentration');
  assert(evd017?.applicabilityMismatches.some(item => item.includes('does not establish the legal status of NPE in India')), 'Regulatory Scope', 'EU restrictions are not misrepresented as Indian law');
  const evd018 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-018');
  assert(evd018?.licenseReviewStatus === 'REVIEW_PENDING', 'Evidence Rights', 'EVD-018 patent data remain rights-pending');
  assert(evd018?.applicabilityMismatches.some(item => item.includes('incremental benefit of adding AEC')), 'Evidence Scope', 'EVD-018 is not misrepresented as isolated nonionic efficacy');
  assert(evd018?.supportedEngineIds.length === 0, 'Evidence Mapping', 'EVD-018 does not validate an existing engine');
  const evd019 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-019');
  assert(evd019?.doi === '10.3139/113.110145', 'Evidence Identity', 'EVD-019 identifies the LAS/AE interaction study');
  assert(evd019?.numericalInspectionStatus === 'NUMERICALLY_INSPECTED', 'Evidence Inspection', 'EVD-019 Tables 1 and 2 have AI transcription and text/arithmetic cross-check; direct PDF-image second-pass review remains incomplete');
  assert(evd019?.licenseReviewStatus === 'REVIEW_PENDING', 'Evidence Rights', 'EVD-019 numerical reuse remains rights-pending');
  assert(evd019?.supportedEngineIds.includes('ENG-002'), 'Evidence Mapping', 'EVD-019 is a bounded CMC interaction reference');
  assert(evd019?.applicabilityMismatches.some(item => item.includes('Gibbs adsorption n-factor')), 'Evidence Scope', 'EVD-019 source-level Gibbs adsorption n-factor ambiguity remains explicitly flagged');
  const evd020 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-020');
  assert(evd020?.doi === '10.14457/CU.the.2018.161', 'Evidence Identity', 'EVD-020 identifies the Chulalongkorn laundry detergency thesis');
  assert(evd020?.licenseReviewStatus === 'REVIEW_PENDING', 'Evidence Rights', 'EVD-020 numerical reuse remains rights-pending');
  assert(evd020?.supportedEngineIds.includes('ENG-002'), 'Evidence Mapping', 'EVD-020 is a bounded pure-CMC benchmark candidate');
  assert(evd020?.limitations.some(item => item.includes('74.4%') && item.includes('74.5%')), 'Evidence Discrepancy', 'EVD-020 preserves its internal 74.4/74.5 result discrepancy');
  assert(evd020?.supportedClaims.some(claim => claim.includes('oil removal was 73.5% and 73.9%')), 'Evidence Scope', 'EVD-020 preserves the AE7/AE9 oil-versus-particulate endpoint trade-off');
  assert(evd020?.supportedClaims.some(claim => claim.includes('1.85 wt.% alcohol ethoxylate')), 'Evidence Scope', 'EVD-020 preserves the commercial comparator nonionic fraction without assuming active basis');
  assert(evd020?.supportedClaims.some(claim => claim.includes('AE7 89 μM') && claim.includes('AE9 92 μM')), 'Evidence Numerics', 'EVD-020 preserves the source-reported AE7/AE9 CMC values');
  assert(evd020?.applicabilityMismatches.some(item => item.includes('not equivalent to water hardness')), 'Evidence Scope', 'EVD-020 NaCl salinity is not conflated with water hardness');
  const evd021 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-021');
  assert(evd021?.evidenceType === 'MANUFACTURER_SPECIFICATION', 'Evidence Identity', 'EVD-021 is manufacturer specification evidence, not experimental data');
  assert(evd021?.supportedClaims.some(claim => claim.includes('40% EO')), 'Evidence Identity', 'EVD-021 preserves the PE 6400 EO content');
  assert(evd021?.numericalInspectionStatus === 'NUMERICALLY_INSPECTED', 'Evidence Inspection', 'EVD-021 BASF product-range numeric specifications are inspected');
  assert(evd021?.conditions.includes('Low-foaming Nonionic Surfactants'), 'Evidence Classification', 'EVD-021 is recorded in BASF low-foaming nonionic product section');
  assert(evd021?.supportedClaims.some(claim => claim.includes('approx. 2,900 mPa·s')), 'Evidence Specification', 'EVD-021 preserves the source-reported viscosity specification');
  assert(evd021?.applicabilityMismatches.some(item => item.includes('not a measured foam-suppression curve')), 'Evidence Scope', 'EVD-021 manufacturer classification is not promoted to formula-specific foam validation');
  const evd022 = INITIAL_VAULT_STATE.evidence.find(e => e.id === 'EVD-022');
  assert(evd022?.evidenceType === 'MANUFACTURER_SPECIFICATION', 'Evidence Identity', 'EVD-022 is manufacturer specification evidence, not experimental data');
  assert(evd022?.originalUrl === 'https://www.crodabeauty.com/en-gb/products/product/198-croduret_1_40', 'Evidence Provenance', 'EVD-022 points to the direct Croda product page');
  assert(evd022?.conditions.includes('category as Skin care'), 'Evidence Category', 'EVD-022 is not mislabelled as a Home Care product category');
  assert(evd022?.applicabilityMismatches.some(item => item.includes('does not list Home Care as a product category')), 'Evidence Scope', 'EVD-022 detergent superfatting statement is not treated as detergent validation');
  assert(evd022?.supportedClaims.some(claim => claim.includes('emulsifying and solubilising')), 'Evidence Scope', 'EVD-022 is classified as auxiliary solubiliser/emulsifier evidence');
  assert(evd022?.applicabilityMismatches.some(item => item.includes('does not establish PEG-40 HCO as a primary')), 'Evidence Scope', 'EVD-022 does not promote PEG-40 HCO to a primary laundry surfactant');

  assert(metrics.experimentalDatasetsNumericallyInspected >= 1, 'Dataset Inspection', 'At least one source dataset has a positive inspected row count');

  // DS-001 is reproducible from the checked-in source CSVs; its component-level scope
  // remains distinct from matched mixed-formula validation.
  const ds001 = INITIAL_VAULT_STATE.datasets.find(ds => ds.id === 'DS-001');
  assert(Boolean(ds001), 'Dataset Inspection', 'DS-001 SURFPRO dataset exists');
  assert(ds001?.inspectionStatus === 'NUMERICALLY_INSPECTED', 'Dataset Inspection', 'DS-001 numerical inspection is recorded');
  assert(ds001?.actualRowCount === 1624, 'Dataset Inspection', 'DS-001 master-record count is source rows, not formula observations');
  assert(ds001?.actualColumnCount === 31, 'Dataset Inspection', 'DS-001 master schema width is recorded');
  assert(ds001?.numericalValidationReadiness === 'DEFICIENT', 'Dataset Inspection', 'DS-001 remains ineligible for mixed-formula validation');
  assert(ds001?.designation === 'BENCHMARK', 'Dataset Inspection', 'DS-001 uses a supported dataset designation');
  assert(Boolean(ds001?.sha256Hash === '316a136630ab08097454518231b952c78d65773a125627ae38d874b889b8d841'), 'Dataset Inspection', 'DS-001 canonical CSV SHA-256 is recorded');

  // 4. Dataset inspection states must reflect the evidence vault's current source audit.
  // DS-002 is numerically inspected at workbook/parser level, but it is NOT a count of
  // independent physical observations and is NOT eligible for formula-level validation.
  const ds002 = INITIAL_VAULT_STATE.datasets.find(ds => ds.id === 'DS-002');
  assert(Boolean(ds002), 'Dataset Inspection', 'DS-002 descriptive rheology dataset exists');
  assert(ds002?.inspectionStatus === 'NUMERICALLY_INSPECTED', 'Dataset Inspection', 'DS-002 source workbooks are parser-inspected');
  assert(!INITIAL_VAULT_STATE.datasets.some(ds => ds.id === 'DS-003'), 'Dataset Inspection', 'Out-of-scope personal-care dataset is not registered');
  assert(ds002?.actualRowCount === 11626, 'Dataset Inspection', 'DS-002 records 11,626 numeric-bearing worksheet rows; physical observation count remains unresolved');
  assert(ds002?.numericalValidationReadiness === 'DEFICIENT', 'Dataset Inspection', 'DS-002 is not formula-validation-ready');
  const ds005 = INITIAL_VAULT_STATE.datasets.find(ds => ds.id === 'DS-005');
  assert(Boolean(ds005), 'Dataset Inspection', 'DS-005 RepOD source is registered');
  assert(ds005?.inspectionStatus === 'NUMERICALLY_INSPECTED', 'Dataset Inspection', 'DS-005 both source worksheets are parsed and inspected');
  assert(ds005?.actualRowCount === 23, 'Dataset Inspection', 'DS-005 records 23 concentration-level rows; independent replicate count remains unresolved');
  const ds004 = INITIAL_VAULT_STATE.datasets.find(ds => ds.id === 'DS-004');
  assert(ds004?.inspectionStatus === 'NUMERICALLY_INSPECTED', 'Dataset Inspection', 'DS-004 PhDat arrays passed the recorded source integrity audit');
  assert(ds004?.actualRowCount === 143, 'Dataset Inspection', 'DS-004 row count reflects source chemical records, not independent experiments');
  assert(ds004?.numericalValidationReadiness === 'DEFICIENT', 'Dataset Inspection', 'DS-004 remains ineligible for formula validation');
  assert(ds005?.actualColumnCount === 23, 'Dataset Inspection', 'DS-005 normalized worksheet schema has 23 columns');
  assert(ds005?.numericalValidationReadiness === 'DEFICIENT', 'Dataset Inspection', 'DS-005 is not formula-validation-ready');
  assert(Boolean(ds005?.sha256Hash?.startsWith('3665c4386fbf7553')), 'Dataset Inspection', 'DS-005 verified source SHA-256 is recorded');
  assert(Boolean(ds005?.inspectionNotes?.includes('Unit/variable conflicts')), 'Dataset Inspection', 'DS-005 records the unresolved source unit conflict');
  for (const ds of INITIAL_VAULT_STATE.datasets) {
    assert(ds.inspectionStatus === 'NUMERICALLY_INSPECTED' && Number.isInteger(ds.actualRowCount) && (ds.actualRowCount ?? 0) > 0,
      'Dataset Inspection', `Dataset ${ds.id} has an explicit numerical inspection status and positive parsed row count`);
  }

  const datasetInspectionSummary = getDatasetInspectionSummary(INITIAL_VAULT_STATE.datasets);
  assert(datasetInspectionSummary.totalCount === INITIAL_VAULT_STATE.datasets.length, 'Dataset Inspection Summary', 'Summary counts every registered dataset');
  assert(datasetInspectionSummary.inspectedCount === INITIAL_VAULT_STATE.datasets.length, 'Dataset Inspection Summary', 'All eight registered datasets have numerical/structural inspection records');
  assert(datasetInspectionSummary.uninspectedDatasets.length === 0, 'Dataset Inspection Summary', 'No registered dataset is falsely listed as uninspected');
  const partiallyInspectedDatasets = INITIAL_VAULT_STATE.datasets.map((dataset, index) =>
    index === 0 ? { ...dataset, inspectionStatus: 'UNINSPECTED' as const, actualRowCount: null } : dataset
  );
  const partialSummary = getDatasetInspectionSummary(partiallyInspectedDatasets);
  assert(partialSummary.inspectedCount === INITIAL_VAULT_STATE.datasets.length - 1, 'Dataset Inspection Summary', 'A dataset without explicit inspection and positive rows is excluded');
  assert(partialSummary.uninspectedDatasets[0]?.id === INITIAL_VAULT_STATE.datasets[0]?.id, 'Dataset Inspection Summary', 'Uninspected dataset identity is retained');
  const emptyDatasetSummary = getDatasetInspectionSummary([]);
  assert(emptyDatasetSummary.totalCount === 0 && emptyDatasetSummary.inspectedCount === 0 && emptyDatasetSummary.uninspectedDatasets.length === 0, 'Dataset Inspection Summary', 'Empty dataset inventory remains explicitly zero rather than implying evidence coverage');

  // 5. Missing prices remain strictly null, never coerced to 0.00
  const unpricedItems = INITIAL_VAULT_STATE.pricingRecords.filter(p => p.pricePerKg === null);
  assert(unpricedItems.length >= 2, 'Pricing Integrity', 'At least 2 unpriced items preserved as null');

  const componentsWithNull = [
    { ingredientId: 'ING-LAS-001', weightFraction: 0.15, pricePerKg: 1.85 },
    { ingredientId: 'ING-SPECIAL-004', weightFraction: 0.05, pricePerKg: null },
    { ingredientId: 'ING-WATER', weightFraction: 0.80, pricePerKg: 0.02 },
  ];
  const resultWithNull = computeBatchCostWithNullIntegrity(componentsWithNull);
  assert(resultWithNull.totalCostPerKg === null, 'Pricing Integrity', 'Batch cost with null price returns null');
  assert(resultWithNull.isComplete === false, 'Pricing Integrity', 'Batch cost with null price isComplete is false');
  assert(resultWithNull.unpricedCount === 1, 'Pricing Integrity', 'Unpriced count is 1');
  assert(Boolean(resultWithNull.costWarning), 'Pricing Integrity', 'Cost warning is present');

  const componentsAllKnown = [
    { ingredientId: 'ING-LAS-001', weightFraction: 0.10, pricePerKg: 2.0 },
    { ingredientId: 'ING-SLES-002', weightFraction: 0.20, pricePerKg: 1.5 },
  ];
  const resultAllKnown = computeBatchCostWithNullIntegrity(componentsAllKnown);
  assert(resultAllKnown.totalCostPerKg === 0.5, 'Pricing Integrity', 'Batch cost with all prices computes 0.5');
  assert(resultAllKnown.isComplete === true, 'Pricing Integrity', 'Batch cost with all prices isComplete is true');

  // 6. Phase 5 Gate Rule: Phase 5 cannot be unlocked while Phase 4B is active
  const gateCheck = canUnlockPhase5(INITIAL_VAULT_STATE);
  assert(gateCheck.allowed === false, 'Phase 5 Gate', 'Phase 5 unlock blocked on active 4B');
  assert(Boolean(/Phase 4B is still ACTIVE\/OPEN/i.test(gateCheck.reason)), 'Phase 5 Gate', 'Gate check gives reason');
  const phase4BAIReviewPending = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  const pendingReviewPhase = phase4BAIReviewPending.phases.find((phase: any) => phase.phaseId === 'phase-4b');
  pendingReviewPhase.status = 'CLOSED';
  pendingReviewPhase.reportedClosed = true;
  pendingReviewPhase.independentVerificationStatus = 'UNESTABLISHED';
  const aiReviewGate = canUnlockPhase5(phase4BAIReviewPending);
  assert(
    aiReviewGate.allowed === false &&
      /AI review status is not PASSED/i.test(aiReviewGate.reason),
    'Phase 5 AI Review Gate',
    'Phase 5 requires the documented AI dual-pass review state, not a human-reviewer identity'
  );

  const confirmedWithoutAIReview = JSON.parse(JSON.stringify(phase4BAIReviewPending));
  confirmedWithoutAIReview.phases.find((phase: any) => phase.phaseId === 'phase-4b').independentVerificationStatus = 'CONFIRMED';
  const confirmedWithoutAIReviewGate = canUnlockPhase5(confirmedWithoutAIReview);
  assert(
    confirmedWithoutAIReviewGate.allowed === false &&
      /complete AI dual-pass review route has not passed/i.test(confirmedWithoutAIReviewGate.reason),
    'Phase 5 AI Review Gate',
    'CONFIRMED status cannot bypass the mandatory AI dual-pass review'
  );

  const emptyInventoryState = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  const emptyInventoryPhase4B = emptyInventoryState.phases.find((phase: any) => phase.phaseId === 'phase-4b');
  emptyInventoryPhase4B.status = 'CLOSED';
  emptyInventoryPhase4B.reportedClosed = true;
  emptyInventoryPhase4B.independentVerificationStatus = 'CONFIRMED';
  emptyInventoryPhase4B.blockers = [];
  emptyInventoryState.datasets = [];
  emptyInventoryState.authoritativeProvenanceStatus = 'VERIFIED';
  emptyInventoryState.accountingReconciliationStatus = 'RECONCILED';
  emptyInventoryState.ledgerConsistencyStatus = 'CONSISTENT';
  emptyInventoryState.activeBlockers = [];
  emptyInventoryState.audits = emptyInventoryState.audits.map((audit: any) => ({ ...audit, approvalStatus: 'APPROVED' }));
  const emptyInventoryGate = canUnlockPhase5(emptyInventoryState);
  assert(emptyInventoryGate.allowed === false, 'Phase 5 Gate', 'An empty dataset inventory cannot unlock Phase 5');
  assert(/no datasets are registered/i.test(emptyInventoryGate.reason), 'Phase 5 Gate', 'Empty inventory receives an explicit fail-closed reason');


  // 7. Scientific Status Rules: Engine cannot be marked ready without inspected dataset
  const engine = INITIAL_VAULT_STATE.engines[0];
  const promoteCheck = canPromoteEngineToValidation(engine, INITIAL_VAULT_STATE.datasets);
  assert(promoteCheck.allowed === false, 'Scientific Status', 'Structurally inspected but DEFICIENT benchmark datasets cannot promote an engine');
  assert(/READY eligibility/i.test(promoteCheck.reason), 'Scientific Status', 'Promotion failure explains the missing validation eligibility gate');
  const eligibleValidationDataset = {
    ...INITIAL_VAULT_STATE.datasets[0],
    applicableEngineIds: [engine.id],
    inspectionStatus: 'NUMERICALLY_INSPECTED' as const,
    actualRowCount: 10,
    numericalValidationReadiness: 'READY' as const,
    designation: 'VALIDATION' as const,
  };
  const eligiblePromotion = canPromoteEngineToValidation(engine, [eligibleValidationDataset]);
  assert(eligiblePromotion.allowed === true, 'Scientific Status', 'Only a READY inspected dataset explicitly designated VALIDATION may satisfy engine promotion');

  // 8. JSON export and import validator
  const exported = JSON.stringify(INITIAL_VAULT_STATE, null, 2);
  const validation = validateAndParseVaultJSON(exported);
  assert(validation.valid === true, 'JSON Schema', 'Exported JSON passes validation');
  assert(validation.errors.length === 0, 'JSON Schema', 'Zero validation errors');
  assert(validation.parsedState?.engines.length === INITIAL_VAULT_STATE.engines.length, 'JSON Schema', 'Engine count preserved');

  // Duplicate ID detection test
  const corruptedState = JSON.parse(exported);
  corruptedState.engines.push({ ...corruptedState.engines[0] });
  const corruptValidation = validateAndParseVaultJSON(JSON.stringify(corruptedState));
  assert(corruptValidation.valid === false, 'JSON Schema', 'Duplicate engine ID detected');

  // 9. CSV Export formatting
  const engineCSV = exportVaultToCSV('engines', INITIAL_VAULT_STATE);
  assert(engineCSV.startsWith('ID,Name,Category,Source File'), 'CSV Export', 'Engine CSV header correct');
  const evidenceCSV = exportVaultToCSV('evidence', INITIAL_VAULT_STATE);
  assert(evidenceCSV.startsWith('ID,Title,Evidence Type'), 'CSV Export', 'Evidence CSV header correct');
  const datasetCSV = exportVaultToCSV('datasets', INITIAL_VAULT_STATE);
  assert(datasetCSV.includes('NULL_UNINSPECTED'), 'CSV Export', 'Dataset CSV preserves uninspected null placeholder');

  // 10. Forensic Audit: Serialized export/import preserves nulls
  const serialized = JSON.stringify(INITIAL_VAULT_STATE);
  const parsed = JSON.parse(serialized);
  assert(parsed.datasets.length === INITIAL_VAULT_STATE.datasets.length, 'Roundtrip Preservation', 'Dataset length preserved');
  assert(
    parsed.datasets.every((ds: any) => INITIAL_VAULT_STATE.datasets.find(source => source.id === ds.id)?.actualRowCount === ds.actualRowCount),
    'Roundtrip Preservation',
    'Every dataset row inventory, including DS-006–DS-009, is preserved exactly without changing readiness'
  );
  assert(parsed.datasets.find((ds: any) => ds.id === 'DS-001')?.actualRowCount === 1624, 'Roundtrip Preservation', 'Historical DS-001 master-record count survives roundtrip');
  const unpricedLAS = parsed.pricingRecords.find((p: any) => p.ingredientId === 'ING-SPECIAL-004');
  assert(Boolean(unpricedLAS), 'Roundtrip Preservation', 'Unpriced ingredient found');
  assert(unpricedLAS?.pricePerKg === null, 'Roundtrip Preservation', 'Price remains strictly null');

  // 11. Malformed JSON import error handling
  const corrupted = '{ "bad_json": [1, 2, ';
  const resultBadJson = validateAndParseVaultJSON(corrupted);
  assert(resultBadJson.valid === false, 'Import Error Handling', 'Malformed JSON is invalid');
  assert(resultBadJson.errors.length > 0, 'Import Error Handling', 'Errors logged for malformed JSON');

  const missingArrays = JSON.stringify({ version: '1.0.0', phases: [] });
  const missingResult = validateAndParseVaultJSON(missingArrays);
  assert(missingResult.valid === false, 'Import Error Handling', 'Missing arrays detected as invalid');

  // 11b. Versioned schema, count semantics, and non-promotion invariants
  const unsupportedVersion = JSON.parse(exported);
  unsupportedVersion.version = '2.1.0';
  const unsupportedVersionResult = validateAndParseVaultJSON(JSON.stringify(unsupportedVersion));
  assert(unsupportedVersionResult.valid === false, 'Schema Versioning', 'Unsupported schema version is rejected instead of being cast as current state');

  const legacyV1State = JSON.parse(exported);
  legacyV1State.version = '1.0.0';
  delete legacyV1State.inventoryMetrics;
  delete legacyV1State.historicalReconciliations;
  delete legacyV1State.daviesActivityModels;
  delete legacyV1State.surfactantPhaseProperties;
  const legacyMigrationResult = validateAndParseVaultJSON(JSON.stringify(legacyV1State));
  assert(legacyMigrationResult.valid === true, 'Schema Migration', 'Valid v1.0.0 backup migrates without losing core records');
  assert(legacyMigrationResult.parsedState?.version === '1.1.0', 'Schema Migration', 'Legacy backup is upgraded to schema v1.1.0');
  assert((legacyMigrationResult.parsedState?.inventoryMetrics.length || 0) >= 5, 'Schema Migration', 'Migration adds only explicitly reported inventory metrics');
  assert(legacyMigrationResult.parsedState?.historicalReconciliations[0]?.reconciliationStatus === 'UNRESOLVED', 'Schema Migration', 'Historical 27,982 claim remains unresolved after migration');
  assert(
    Boolean(legacyMigrationResult.parsedState?.datasets.every(ds =>
      INITIAL_VAULT_STATE.datasets.find(source => source.id === ds.id)?.actualRowCount === ds.actualRowCount
    )),
    'Schema Migration',
    'Legacy migration preserves every explicitly recorded dataset row inventory, including DS-006–DS-009'
  );
  assert(canUnlockPhase5(legacyMigrationResult.parsedState || INITIAL_VAULT_STATE).allowed === false, 'Schema Migration', 'Migration cannot unlock Phase 5');

  const optionalScientificExtensions = JSON.parse(exported);
  optionalScientificExtensions.daviesActivityModels.push({
    id: 'DAVIES-TEST-UNKNOWN',
    modelName: 'Davies activity coefficient model',
    modelVersion: 'test-fixture',
    temperatureK: null,
    ionicStrengthM: null,
    speciesCharges: [],
    applicabilityStatus: 'UNKNOWN',
    sourceReference: 'test fixture only; no scientific evidence asserted',
    assumptions: [],
    notes: 'Null parameters are intentionally unknown; this is not a model result.',
  });
  optionalScientificExtensions.surfactantPhaseProperties.push({
    id: 'KRAFFT-TEST-UNKNOWN',
    surfactantId: null,
    reportedName: 'Commercial surfactant mixture (identity incomplete)',
    composition: null,
    propertyName: 'KRAFFT_POINT',
    value: null,
    unit: '°C',
    concentration: null,
    concentrationUnit: null,
    solutionComposition: null,
    measurementMethod: null,
    valueOrigin: 'UNKNOWN',
    evidenceStatus: 'UNVERIFIED',
    uncertaintyValue: null,
    uncertaintyUnit: null,
    sourceReference: 'test fixture only; no scientific evidence asserted',
    notes: 'No Krafft-point measurement is asserted.',
  });
  const optionalExtensionsResult = validateAndParseVaultJSON(JSON.stringify(optionalScientificExtensions));
  assert(optionalExtensionsResult.valid === true, 'Optional Scientific Modules', 'Davies and Krafft records support explicitly unknown values and incomplete mixture identity');

  const invalidDavies = JSON.parse(exported);
  invalidDavies.daviesActivityModels.push({
    id: 'DAVIES-TEST-NEGATIVE-I',
    modelName: 'Davies activity coefficient model',
    modelVersion: 'test-fixture',
    temperatureK: 298.15,
    ionicStrengthM: -0.1,
    speciesCharges: [-1, 1],
    applicabilityStatus: 'UNKNOWN',
    sourceReference: 'test fixture only',
    assumptions: [],
    notes: 'Invalid negative ionic strength.',
  });
  const invalidDaviesResult = validateAndParseVaultJSON(JSON.stringify(invalidDavies));
  assert(invalidDaviesResult.valid === false, 'Optional Scientific Modules', 'Negative ionic strength is rejected without imposing a universal upper cutoff');

  const knownZeroCounts = JSON.parse(exported);
  knownZeroCounts.datasets[0].actualRowCount = 0;
  knownZeroCounts.datasets[0].actualColumnCount = 0;
  const knownZeroResult = validateAndParseVaultJSON(JSON.stringify(knownZeroCounts));
  assert(knownZeroResult.valid === true, 'Null Versus Zero', 'Known zero row/column counts remain valid distinct values');

  const negativeCount = JSON.parse(exported);
  negativeCount.datasets[0].actualRowCount = -1;
  const negativeCountResult = validateAndParseVaultJSON(JSON.stringify(negativeCount));
  assert(negativeCountResult.valid === false, 'Count Validation', 'Negative dataset row count is rejected');

  const fractionalCount = JSON.parse(exported);
  fractionalCount.datasets[0].actualColumnCount = 1.5;
  const fractionalCountResult = validateAndParseVaultJSON(JSON.stringify(fractionalCount));
  assert(fractionalCountResult.valid === false, 'Count Validation', 'Fractional dataset column count is rejected');

  const negativeMissingCount = JSON.parse(exported);
  const columnBearingDataset = negativeMissingCount.datasets.find(
    (dataset: any) => Array.isArray(dataset.columns) && dataset.columns.length > 0
  );
  if (columnBearingDataset) {
    columnBearingDataset.columns[0].missingCount = -1;
  }
  const negativeMissingCountResult = validateAndParseVaultJSON(JSON.stringify(negativeMissingCount));
  assert(
    Boolean(columnBearingDataset) && negativeMissingCountResult.valid === false,
    'Count Validation',
    'Negative column missingCount is rejected for a dataset that actually contains columns'
  );

  const unknownMissingCount = JSON.parse(exported);
  const unknownColumnDataset = unknownMissingCount.datasets.find(
    (dataset: any) => Array.isArray(dataset.columns) && dataset.columns.length > 0
  );
  if (unknownColumnDataset) unknownColumnDataset.columns[0].missingCount = null;
  const unknownMissingCountResult = validateAndParseVaultJSON(JSON.stringify(unknownMissingCount));
  assert(
    Boolean(unknownColumnDataset) && unknownMissingCountResult.valid === true,
    'Null Versus Zero',
    'Unknown missing-value count is represented as null and remains valid'
  );

  const zeroMissingCount = JSON.parse(exported);
  const zeroColumnDataset = zeroMissingCount.datasets.find(
    (dataset: any) => Array.isArray(dataset.columns) && dataset.columns.length > 0
  );
  if (zeroColumnDataset) zeroColumnDataset.columns[0].missingCount = 0;
  const zeroMissingCountResult = validateAndParseVaultJSON(JSON.stringify(zeroMissingCount));
  assert(
    Boolean(zeroColumnDataset) && zeroMissingCountResult.valid === true,
    'Null Versus Zero',
    'Known zero missing-value count remains distinct from unknown null'
  );

  const legacyLicenseMetadata = JSON.parse(exported);
  for (const evidenceRecord of legacyLicenseMetadata.evidence) {
    delete evidenceRecord.licenseReviewStatus;
    delete evidenceRecord.licenseEvidenceReference;
    delete evidenceRecord.licenseReviewedAt;
    delete evidenceRecord.licenseRestrictions;
  }
  const legacyLicenseResult = validateAndParseVaultJSON(JSON.stringify(legacyLicenseMetadata));
  assert(legacyLicenseResult.valid === true, 'License Integrity', 'Missing license review metadata is safely normalized');
  assert(
    Boolean(legacyLicenseResult.parsedState?.evidence.every(e => e.licenseReviewStatus === 'UNREVIEWED')),
    'License Integrity',
    'A license string alone never implies commercial reuse permission'
  );

  const unsubstantiatedCommercialPermission = JSON.parse(exported);
  unsubstantiatedCommercialPermission.evidence[0].licenseReviewStatus = 'PERMITTED_FOR_COMMERCIAL_REUSE';
  unsubstantiatedCommercialPermission.evidence[0].licenseEvidenceReference = null;
  unsubstantiatedCommercialPermission.evidence[0].licenseReviewedAt = null;
  const unsubstantiatedCommercialResult = validateAndParseVaultJSON(JSON.stringify(unsubstantiatedCommercialPermission));
  assert(
    unsubstantiatedCommercialResult.valid === false,
    'License Integrity',
    'Commercial permission without evidence reference and review date is rejected'
  );

  const structurallyCompleteLicenseReview = JSON.parse(exported);
  structurallyCompleteLicenseReview.evidence[0].licenseReviewStatus = 'PERMITTED_FOR_COMMERCIAL_REUSE';
  structurallyCompleteLicenseReview.evidence[0].licenseEvidenceReference = 'https://example.invalid/license-review-fixture';
  structurallyCompleteLicenseReview.evidence[0].licenseReviewedAt = '2026-10-23T00:00:00Z';
  structurallyCompleteLicenseReview.evidence[0].licenseRestrictions = ['Test fixture only; not a real clearance'];
  const structurallyCompleteLicenseResult = validateAndParseVaultJSON(JSON.stringify(structurallyCompleteLicenseReview));
  assert(
    structurallyCompleteLicenseResult.valid === true,
    'License Integrity',
    'Structurally complete review metadata is accepted without claiming the license itself was externally verified'
  );

  const missingRequiredCollection = JSON.parse(exported);
  delete missingRequiredCollection.pricingRecords;
  const missingRequiredCollectionResult = validateAndParseVaultJSON(JSON.stringify(missingRequiredCollection));
  assert(missingRequiredCollectionResult.valid === false, 'Structural Validation', 'Missing pricingRecords collection is rejected');

  const maturityInput = JSON.parse(exported);
  maturityInput.engines[0].scientificMaturity = 'LAB_VALIDATED';
  const maturityResult = validateAndParseVaultJSON(JSON.stringify(maturityInput));
  assert(maturityResult.valid === true, 'Scientific Status Integrity', 'Structurally valid record can be inspected without automatic status mutation');
  assert(maturityResult.parsedState?.engines[0].scientificMaturity === 'LAB_VALIDATED', 'Scientific Status Integrity', 'Validator preserves supplied maturity value and does not silently promote or downgrade it');
  assert(canUnlockPhase5(maturityResult.parsedState || INITIAL_VAULT_STATE).allowed === false, 'Scientific Status Integrity', 'Changing one engine maturity field cannot bypass Phase 5 gate');


  // 12. Duplicate Evidence and Dataset IDs detected
  const stateCopy = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  stateCopy.evidence.push({ ...stateCopy.evidence[0] });
  const evResult = validateAndParseVaultJSON(JSON.stringify(stateCopy));
  assert(evResult.valid === false, 'Duplicate Detection', 'Duplicate evidence ID rejected');

  const dsStateCopy = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  dsStateCopy.datasets.push({ ...dsStateCopy.datasets[0] });
  const dsResult = validateAndParseVaultJSON(JSON.stringify(dsStateCopy));
  assert(dsResult.valid === false, 'Duplicate Detection', 'Duplicate dataset ID rejected');

  // 13. Round-9 Forensic Audit: Artifact Consistency (JSON vs CSV vs MD)
  const jsonRaw = fs.readFileSync('evidence_vault/datasets/zenodo_18961871/round5_integrity_verification.json', 'utf8');
  const csvRaw = fs.readFileSync('evidence_vault/datasets/zenodo_18961871/round5_observation_ledger.csv', 'utf8');
  const parsedJson = JSON.parse(jsonRaw);
  const parsedCsv = parseRobustCsv(csvRaw);

  assert(parsedCsv.length === 10, 'Round 9 Audit', 'CSV contains 10 worksheet records');
  for (const file of parsedJson.files) {
    for (const [sname, sheet] of Object.entries(file.sheets)) {
      const csvRecord = parsedCsv.find(r => r.filename === file.filename && r.sheet_name === sname);
      assert(Boolean(csvRecord), 'Round 9 Audit', `Worksheet found in CSV: ${file.filename} -> ${sname}`);
      if (csvRecord) {
        const s = sheet as any;
        assert(parseInt(csvRecord.used_range_rows, 10) === s.usedRangeRows, 'Round 9 Audit', `Row match for ${sname}`);
        assert(parseInt(csvRecord.numeric_cells, 10) === s.numericCells, 'Round 9 Audit', `Cell match for ${sname}`);
      }
    }
  }

  const mdGenerated = generateMarkdownReport(parsedJson);
  assert(mdGenerated.includes(parsedJson.totals.usedRangeRows.toString()), 'Round 9 Audit', 'MD report contains used range rows total');
  assert(mdGenerated.includes(parsedJson.totals.numericCells.toString()), 'Round 9 Audit', 'MD report contains numeric cells total');

  // 14. Phase 4B dataset row-count semantics: parser rows are not independent experiments.
  const zenodoDataset = INITIAL_VAULT_STATE.datasets.find((d: any) => d.id === 'DS-002');
  const repodDataset = INITIAL_VAULT_STATE.datasets.find((d: any) => d.id === 'DS-005');
  assert(
    zenodoDataset?.actualRowCount === 11626 &&
    zenodoDataset.inspectionStatus === 'NUMERICALLY_INSPECTED' &&
    zenodoDataset.inspectionNotes?.includes('NOT a count of independent physical observations'),
    'Phase 4B Dataset Inspection',
    'Zenodo 18961871 records 11,626 numeric-bearing worksheet rows without treating them as independent physical observations'
  );
  assert(
    repodDataset?.actualRowCount === 23 &&
    repodDataset.inspectionStatus === 'NUMERICALLY_INSPECTED' &&
    repodDataset.inspectionNotes?.includes('NOT an independent replicate/sample count'),
    'Phase 4B Dataset Inspection',
    'RepOD MKCDUM records 23 concentration-level rows without treating them as replicate/sample counts'
  );

  // 15. Round-10 Forensic Audit: Comprehensive Positive & Negative Gate Tests
  const stateActive = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  assert(canUnlockPhase5(stateActive).allowed === false, 'Round 10 Audit', 'Phase 4B active blocks Phase 5');

  const stateProv = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  stateProv.phases.forEach((p: any) => { if (p.phaseId === 'phase-4b') { p.status = 'CLOSED'; p.reportedClosed = true; p.independentVerificationStatus = 'CONFIRMED'; } });
  stateProv.authoritativeProvenanceStatus = 'NOT_INDEPENDENTLY_VERIFIED';
  assert(canUnlockPhase5(stateProv).allowed === false, 'Round 10 Audit', 'Unverified provenance blocks Phase 5');

  const stateAcct = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  stateAcct.phases.forEach((p: any) => { if (p.phaseId === 'phase-4b') { p.status = 'CLOSED'; p.reportedClosed = true; p.independentVerificationStatus = 'CONFIRMED'; } });
  stateAcct.authoritativeProvenanceStatus = 'VERIFIED';
  stateAcct.accountingReconciliationStatus = 'UNRESOLVED';
  assert(canUnlockPhase5(stateAcct).allowed === false, 'Round 10 Audit', 'Unresolved accounting blocks Phase 5');

  const stateSatisfied = JSON.parse(JSON.stringify(INITIAL_VAULT_STATE));
  stateSatisfied.phases.forEach((p: any) => { if (p.phaseId === 'phase-4b') { p.status = 'CLOSED'; p.reportedClosed = true; p.independentVerificationStatus = 'CONFIRMED'; } });
  for (const ds of stateSatisfied.datasets) {
    ds.inspectionStatus = 'NUMERICALLY_INSPECTED';
    ds.actualRowCount = 500;
  }
  for (const ad of stateSatisfied.audits) {
    ad.approvalStatus = 'APPROVED';
  }
  stateSatisfied.activeBlockers = [];
  stateSatisfied.authoritativeProvenanceStatus = 'VERIFIED';
  stateSatisfied.accountingReconciliationStatus = 'RECONCILED';
  stateSatisfied.ledgerConsistencyStatus = 'CONSISTENT';
  const reviewHashA = 'a'.repeat(64);
  const reviewHashB = 'b'.repeat(64);
  const reviewHashC = 'c'.repeat(64);
  const reviewHashD = 'd'.repeat(64);
  const reviewHashE = 'e'.repeat(64);
  const reviewHashF = 'f'.repeat(64);
  const reviewHashG = '1'.repeat(64);
  const reviewHashH = '2'.repeat(64);
  const reviewHashI = '3'.repeat(64);
  const reviewManifestRef = 'evidence_vault/ai_review/manifest.json';
  const reviewProtocolRef = 'evidence_vault/ai_review/protocol-v2.json';
  const makeReviewPass = (method: 'SOURCE_FIRST_TRANSCRIPTION' | 'INDEPENDENT_SOURCE_RECHECK', suffix: 'a' | 'b') => ({
    method,
    reviewerTool: suffix === 'a' ? 'ChatGPT' : 'GitHub Copilot Code Review',
    reviewerModel: 'independent-test-model',
    executionId: `phase4b-test-pass-${suffix}`,
    sessionId: `phase4b-test-session-${suffix}`,
    promptRef: `evidence_vault/ai_review/pass-${suffix}-prompt.md`,
    promptSha256: suffix === 'a' ? '4'.repeat(64) : '5'.repeat(64),
    startedAt: suffix === 'a' ? '2026-12-01T10:00:00.000Z' : '2026-12-01T10:02:00.000Z',
    completedAt: suffix === 'a' ? '2026-12-01T10:01:00.000Z' : '2026-12-01T10:03:00.000Z',
    sourceManifestRef: reviewManifestRef,
    sourceManifestSha256: reviewHashA,
    inputBundleRef: `evidence_vault/ai_review/pass-${suffix}-input.json`,
    inputBundleSha256: suffix === 'a' ? reviewHashB : reviewHashC,
    protocolVersionRef: reviewProtocolRef,
    protocolVersionHash: reviewHashD,
    resultArtifactRef: `evidence_vault/ai_review/pass-${suffix}-result.json`,
    resultSha256: suffix === 'a' ? reviewHashE : reviewHashF,
    reviewedItemIds: ['scope-item-1'],
    executionReceiptRef: `evidence_vault/ai_review/pass-${suffix}-receipt.json`,
    executionReceiptSha256: suffix === 'a' ? reviewHashG : reviewHashH,
    blindToOtherPasses: true,
  });
  stateSatisfied.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview = {
    status: 'PASSED',
    protocolVersion: 'phase4b-ai-review-v2',
    scope: 'PHASE_4B_COMPLETE',
    coveragePct: 100,
    unresolvedDiscrepancyCount: 0,
    sourceHashesPinned: true,
    artifactIntegrityStatus: 'VERIFIED',
    automatedValidationStatus: 'PASSED',
    evidenceRefs: [stateSatisfied.evidence[0].id, stateSatisfied.datasets[0].id],
    manifestChecklist: [{
      id: 'scope-item-1',
      sourceRef: reviewManifestRef,
      sourceSha256: reviewHashA,
      required: true,
    }],
    discrepancyLedger: [],
    reviewPasses: [
      makeReviewPass('SOURCE_FIRST_TRANSCRIPTION', 'a'),
      makeReviewPass('INDEPENDENT_SOURCE_RECHECK', 'b'),
    ],
    comparisonArtifactRef: 'evidence_vault/ai_review/comparison.json',
    comparisonArtifactSha256: reviewHashI,
    comparisonCompletedAt: '2026-12-01T10:04:00.000Z',
    humanReviewPerformed: false,
  };
  const missingArtifactIntegrity = JSON.parse(JSON.stringify(stateSatisfied));
  missingArtifactIntegrity.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview.artifactIntegrityStatus = 'NOT_VERIFIED';
  const missingArtifactIntegrityCheck = canUnlockPhase5(missingArtifactIntegrity);
  assert(missingArtifactIntegrityCheck.allowed === false && /artifact bytes/.test(missingArtifactIntegrityCheck.reason), 'Round 10 Audit', 'Unverified committed artifact bytes block Phase 5');
  const satisfiedCheck = canUnlockPhase5(stateSatisfied);
  assert(satisfiedCheck.allowed === true, 'Round 10 Audit', 'Controlled fully verified state allows Phase 5');

  const missingSessionSchema = JSON.parse(JSON.stringify(stateSatisfied));
  delete missingSessionSchema.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview.reviewPasses[0].sessionId;
  const missingSessionValidation = validateAndParseVaultJSON(JSON.stringify(missingSessionSchema));
  assert(
    missingSessionValidation.valid === false,
    'Phase 4B AI Receipt Schema',
    'Reject pass records without a session ID'
  );

  const missingPromptSchema = JSON.parse(JSON.stringify(stateSatisfied));
  delete missingPromptSchema.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview.reviewPasses[1].promptSha256;
  const missingPromptValidation = validateAndParseVaultJSON(JSON.stringify(missingPromptSchema));
  assert(
    missingPromptValidation.valid === false,
    'Phase 4B AI Receipt Schema',
    'Reject pass records without a pinned prompt hash'
  );

  const assertInvalidReviewTimestamp = (
    timestamp: string,
    field: 'startedAt' | 'completedAt' | 'comparisonCompletedAt',
    passIndex = 0,
    name = timestamp
  ) => {
    const invalidTimestampState = JSON.parse(JSON.stringify(stateSatisfied));
    const review = invalidTimestampState.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview;
    if (field === 'comparisonCompletedAt') review.comparisonCompletedAt = timestamp;
    else review.reviewPasses[passIndex][field] = timestamp;
    const check = canUnlockPhase5(invalidTimestampState);
    const expectedReason = field === 'comparisonCompletedAt'
      ? /timezone-aware ISO 8601/.test(check.reason)
      : /timestamps must be valid ISO timestamps/.test(check.reason);
    assert(
      check.allowed === false && expectedReason,
      'Phase 4B Timestamp Strictness',
      name,
      check.reason
    );
  };

  assertInvalidReviewTimestamp('2026-02-31T10:00:00.000Z', 'startedAt', 0, 'Reject impossible calendar date');
  assertInvalidReviewTimestamp('2025-02-29T10:00:00Z', 'startedAt', 0, 'Reject non-leap-year February 29');
  assertInvalidReviewTimestamp('2026-12-01T25:00:00Z', 'startedAt', 0, 'Reject hour outside 00–23');
  assertInvalidReviewTimestamp('2026-12-01T10:00:00+24:00', 'startedAt', 0, 'Reject timezone offset hour outside 00–23');
  assertInvalidReviewTimestamp('2026-12-01T10:00:00+05:60', 'startedAt', 0, 'Reject timezone offset minute outside 00–59');
  assertInvalidReviewTimestamp('2026-12-01T10:00:00', 'comparisonCompletedAt', 0, 'Reject timezone-less comparison timestamp');

  const validLeapDayOffsetState = JSON.parse(JSON.stringify(stateSatisfied));
  const validLeapReview = validLeapDayOffsetState.phases.find((p: any) => p.phaseId === 'phase-4b').aiReview;
  validLeapReview.reviewPasses[0].startedAt = '2024-02-29T10:00:00+05:30';
  validLeapReview.reviewPasses[0].completedAt = '2024-02-29T10:01:00+05:30';
  validLeapReview.reviewPasses[1].startedAt = '2024-02-29T10:02:00+05:30';
  validLeapReview.reviewPasses[1].completedAt = '2024-02-29T10:03:00+05:30';
  validLeapReview.comparisonCompletedAt = '2024-02-29T10:04:00+05:30';
  const validLeapCheck = canUnlockPhase5(validLeapDayOffsetState);
  assert(
    validLeapCheck.allowed === true,
    'Phase 4B Timestamp Strictness',
    'Accept valid leap-day timestamps with explicit UTC offset',
    validLeapCheck.reason
  );

  // 15. Issue 2: Scientific Evidence Vault Corrupted Workbook Quarantine & Recovery
  // Case 1: Quarantined 9-byte text files are rejected as invalid workbooks
  const qFlowCurves = verifyWorkbookAuthenticity(
    Buffer.from('corrupted', 'utf8'),
    'cd5bfd6e95fc65e412807d53935c2d96'
  );
  assert(
    qFlowCurves.valid === false && qFlowCurves.status === 'QUARANTINED_CORRUPTED',
    'Issue 2 Recovery',
    'Quarantined SolutionFlowCurves stub rejected as QUARANTINED_CORRUPTED'
  );

  const qFilmThickness = verifyWorkbookAuthenticity(
    Buffer.from('corrupted', 'utf8'),
    'bc9582baafecd6552f6014216a0844e6'
  );
  assert(
    qFilmThickness.valid === false && qFilmThickness.status === 'QUARANTINED_CORRUPTED',
    'Issue 2 Recovery',
    'Quarantined FilmThickness stub rejected as QUARANTINED_CORRUPTED'
  );

  // Case 2: Only readable, checksum-verified originals receive verified status
  const authenticFlowCurves = verifyWorkbookAuthenticity(
    'evidence_vault/datasets/zenodo_18961871/Supplementary_SolutionFlowCurves.xlsx',
    'cd5bfd6e95fc65e412807d53935c2d96'
  );
  assert(
    authenticFlowCurves.valid === true && authenticFlowCurves.status === 'VERIFIED',
    'Issue 2 Recovery',
    'Authentic SolutionFlowCurves workbook verified with matching MD5 (cd5bfd6e...)'
  );

  const authenticFilmThickness = verifyWorkbookAuthenticity(
    'evidence_vault/datasets/zenodo_18961871/Supplementary_FilmThickness_v1.xlsx',
    'bc9582baafecd6552f6014216a0844e6'
  );
  assert(
    authenticFilmThickness.valid === true && authenticFilmThickness.status === 'VERIFIED',
    'Issue 2 Recovery',
    'Authentic FilmThickness workbook verified with matching MD5 (bc9582ba...)'
  );

  // Case 3: A checksum mismatch remains quarantined
  const tamperedFlowCurves = verifyWorkbookAuthenticity(
    'evidence_vault/datasets/zenodo_18961871/Supplementary_SolutionFlowCurves.xlsx',
    '00000000000000000000000000000000'
  );
  assert(
    tamperedFlowCurves.valid === false && tamperedFlowCurves.status === 'QUARANTINED_CHECKSUM_MISMATCH',
    'Issue 2 Recovery',
    'Checksum mismatch remains quarantined as QUARANTINED_CHECKSUM_MISMATCH'
  );

  // Case 4: Missing source files or network failures produce explicit unavailable state, not fabricated data
  const missingFile = verifyWorkbookAuthenticity(
    'evidence_vault/datasets/zenodo_18961871/NonExistent_Workbook.xlsx',
    'abcdef1234567890abcdef1234567890'
  );
  assert(
    missingFile.valid === false && missingFile.status === 'BLOCKED_UNAVAILABLE',
    'Issue 2 Recovery',
    'Missing workbook file produces explicit BLOCKED_UNAVAILABLE state'
  );

  // Case 5: Evidence manifests accurately reflect file state and quarantine ledger
  const manifestRaw = fs.readFileSync('evidence_vault/corrupted_quarantine/QUARANTINE_MANIFEST.md', 'utf8');
  assert(
    manifestRaw.includes('STUBS_REMOVED_AFTER_CANONICAL_RECOVERY') &&
    manifestRaw.includes('Supplementary_FilmThickness_v1.xlsx') &&
    manifestRaw.includes('Supplementary_SolutionFlowCurves.xlsx'),
    'Issue 2 Recovery',
    'Quarantine ledger records removal of corrupt stubs after canonical recovery'
  );
  assert(
    !fs.existsSync('evidence_vault/corrupted_quarantine/Supplementary_SolutionFlowCurves.xlsx') &&
    !fs.existsSync('evidence_vault/corrupted_quarantine/Supplementary_FilmThickness_v1.xlsx'),
    'Issue 2 Recovery',
    'Corrupt workbook stubs are not retained as files in the quarantine directory'
  );

  // Case 6: Scientific calculations do not silently consume corrupted or unverified files
  assert(
    canConsumeEvidenceInCalculations(qFlowCurves.status) === false &&
    canConsumeEvidenceInCalculations(qFilmThickness.status) === false &&
    canConsumeEvidenceInCalculations('QUARANTINED_CHECKSUM_MISMATCH') === false &&
    canConsumeEvidenceInCalculations('BLOCKED_UNAVAILABLE') === false &&
    canConsumeEvidenceInCalculations(authenticFlowCurves.status) === true,
    'Issue 2 Recovery',
    'Scientific calculations strictly block quarantined/unverified evidence and allow only VERIFIED'
  );

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;
  if (failedCount > 0) {
    console.error('[VAULT REGRESSION FAILURE DETAILS]');
    for (const failure of results.filter(r => !r.passed)) {
      console.error(JSON.stringify(failure));
    }
  }

  console.log('--------------------------------------------------------------------------------');
  console.log(`TOTAL VAULT REGRESSION TESTS: ${results.length}`);
  console.log(`PASSED                      : ${passedCount}`);
  console.log(`FAILED                      : ${failedCount}`);
  console.log('--------------------------------------------------------------------------------');

  return {
    total: results.length,
    passed: passedCount,
    failed: failedCount,
    results
  };
}

if (process.argv[1] && process.argv[1].includes('vaultLogic.regression.test')) {
  const summary = runVaultLogicTestSuite();
  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}
