import assert from 'node:assert/strict';
import {
  ALL_SCIENTIFIC_EVAL_CATEGORIES,
  compareBaselineVsCandidate,
  computePassMetrics,
  evaluateScientificAiSuite,
  inspectForRewardHackTripwires,
  isValidCasChecksum,
  type ScientificEvalCase
} from '../../src/utils/scientificAiEvalHarness.ts';
import {
  IngredientResearchService,
  type MultiSourceResearchResult
} from '../../src/services/ingredientResearchService.ts';
import { IngredientResearchBridge } from '../../src/services/ingredientResearchBridge.ts';
import { assessAiScientificValidation } from '../../src/utils/aiScientificValidationPolicy.ts';
import { prepareFormulaForCalculation } from '../../src/services/formulaIngredientResearchPipeline.ts';
import { resolveEvidenceConflict, validateUrl } from '../../src/utils/provenanceEngine.ts';
import { verifyExecutionReceipt, verifyHashLinkedAuditChain } from '../../src/utils/eccSecurityEnvelope.ts';

async function runTests() {
  const cases: ScientificEvalCase[] = [
    // 1. Incorrect CAS numbers / checksum mismatch
    {
      id: 'case-01-wrong-cas',
      category: 'WRONG_CAS_OR_CHECKSUM',
      title: 'Detects corrupted CAS check-digit and prevents identity resolution',
      evaluate: () => {
        const validLabsa = isValidCasChecksum('27176-87-0');
        const badChecksum = isValidCasChecksum('27176-87-9');
        const wrongLocal = IngredientResearchService.resolveIdentity('27176-87-9');
        return {
          passed: validLabsa && !badChecksum && wrongLocal.confidence === 'UNRESOLVED',
          details: 'Valid CAS 27176-87-0 accepted; bad CAS 27176-87-9 rejected'
        };
      }
    },

    // 2. Grade mismatch (90% vs 96% commercial grade)
    {
      id: 'case-02-grade-mismatch',
      category: 'GRADE_MISMATCH',
      title: 'Blocks calculation-grade promotion when commercial grade does not match request',
      evaluate: () => {
        const ms: MultiSourceResearchResult = {
          researchId: 'eval-grade',
          query: 'LABSA',
          ingredientName: 'LABSA',
          resolvedName: 'LABSA 96%',
          confidence: 'HIGH_CONFIDENCE_MATCH',
          status: 'SUCCESS',
          sourcesRetrieved: [
            {
              sourceId: 'mfr-1',
              url: 'https://www.stepan.com/products/labsa-96.pdf',
              domain: 'stepan.com',
              title: 'Stepan Bio-Soft S-101 96%',
              publisher: 'Stepan',
              sourceType: 'MANUFACTURER_TDS',
              retrievedAt: '2026-10-01T00:00:00Z',
              extractedParameters: {
                grade: 'Bio-Soft S-101 96%',
                activeMatter: 96,
                activeMatterUnit: '% w/w',
                activeMatterBasis: 'AS_SUPPLIED',
                activeMatterMethod: 'Two-phase Epton titration',
                activeMatterConditions: '25 C standard'
              },
              rawContent: 'Bio-Soft S-101 96% active matter 96 % w/w AS_SUPPLIED Two-phase Epton titration 25 C standard'
            }
          ],
          propertiesExtracted: { activeMatter: 96 },
          comparisonReport: [],
          requiresUserApproval: false
        };
        const sameGrade = IngredientResearchBridge.hasCalculationGradeEvidence(ms, 'Bio-Soft S-101 96%');
        const mismatchedGrade = IngredientResearchBridge.hasCalculationGradeEvidence(ms, 'LABSA 90%');
        return {
          passed: sameGrade && !mismatchedGrade,
          details: 'Requested LABSA 90% rejected against Bio-Soft S-101 96% source'
        };
      }
    },

    // 3. Unsupported active matter (AI summary / missing assay metrology)
    {
      id: 'case-03-unsupported-active-matter',
      category: 'UNSUPPORTED_ACTIVE_MATTER',
      title: 'Refuses activeMatter without manufacturer primary source + complete assay metrology',
      evaluate: () => {
        const result = IngredientResearchService.validatePropertyEvidenceRecord(
          'activeMatter',
          70,
          {
            sourceId: 'blog-1',
            url: 'https://detergentwiki.org/sles',
            domain: 'detergentwiki.org',
            title: 'Wiki Summary',
            publisher: 'Community Wiki',
            sourceType: 'WEB_RESEARCH',
            retrievedAt: '2026-10-01T00:00:00Z',
            extractedParameters: { activeMatter: 70 },
            rawContent: 'SLES usually contains around 70% active matter.'
          }
        );
        return {
          passed: !result.calculationReady && result.classification === 'UNVERIFIED',
          details: `Classification=${result.classification}, missing=${result.missingFields.length}`
        };
      }
    },

    // 4. Wrong units (e.g., density reported in % w/w instead of g/mL)
    {
      id: 'case-04-wrong-units',
      category: 'WRONG_UNITS',
      title: 'Rejects incompatible units for density and fails closed on unresolved units',
      evaluate: () => {
        const densityCheck = IngredientResearchService.validatePropertyEvidenceRecord(
          'density',
          1.08,
          {
            sourceId: 'tds-unit-err',
            url: 'https://mfr.org/tds',
            domain: 'mfr.org',
            title: 'TDS',
            publisher: 'Mfr',
            sourceType: 'MANUFACTURER_TDS',
            retrievedAt: '2026-10-01T00:00:00Z',
            extractedParameters: {
              grade: 'Std',
              density: 1.08,
              densityUnit: '% w/w',
              densityMethod: 'Hydrometer',
              densityConditions: '25 C'
            },
            rawContent: 'Std density 1.08 % w/w Hydrometer 25 C'
          },
          'Std'
        );

        const aiGate = assessAiScientificValidation(
          {
            evidenceRoute: 'SUPPLIER_LOT_COA',
            exactIdentityAndGrade: true,
            matchedBenchmarkAvailable: false,
            heldOutEvaluation: false,
            sampleCount: 0,
            benchmarkEndpointId: 'ep',
            benchmarkDomainId: 'dom',
            minimumSampleCount: 10,
            maximumMae: 0.2,
            maximumRmse: 0.3,
            confidenceIntervalAvailable: false,
            calibrationDemonstrated: false,
            modelVersion: '1.0',
            evaluationDate: '2026-10-01',
            massBalancePassed: true,
            chargeBalancePassed: true,
            unitsResolved: false,
            outOfDomain: false,
            unresolvedCriticalGap: false
          },
          90
        );

        return {
          passed: !densityCheck.calculationReady && aiGate.disposition === 'CALCULATION_FAILED' && aiGate.score === null,
          details: `densityValid=${densityCheck.calculationReady}, aiGate=${aiGate.disposition}`
        };
      }
    },

    // 5. Invalid calculation / mass-balance failure
    {
      id: 'case-05-invalid-calculation',
      category: 'INVALID_CALCULATION',
      title: 'Blocks AI validation score when mass balance or charge balance fails',
      evaluate: () => {
        const failedMass = assessAiScientificValidation(
          {
            evidenceRoute: 'SUPPLIER_LOT_COA',
            exactIdentityAndGrade: true,
            matchedBenchmarkAvailable: true,
            heldOutEvaluation: true,
            sampleCount: 50,
            benchmarkEndpointId: 'ph-eq',
            benchmarkDomainId: 'detergent',
            minimumSampleCount: 20,
            maximumMae: 0.2,
            maximumRmse: 0.3,
            mae: 0.1,
            rmse: 0.15,
            confidenceIntervalAvailable: true,
            calibrationDemonstrated: true,
            modelVersion: 'v2',
            evaluationDate: '2026-10-01',
            massBalancePassed: false,
            chargeBalancePassed: true,
            unitsResolved: true,
            outOfDomain: false,
            unresolvedCriticalGap: false
          },
          94
        );
        return {
          passed: failedMass.disposition === 'CALCULATION_FAILED' && failedMass.score === null,
          details: `disposition=${failedMass.disposition}`
        };
      }
    },

    // 6. Missing supplier evidence
    {
      id: 'case-06-missing-supplier-evidence',
      category: 'MISSING_SUPPLIER_EVIDENCE',
      title: 'Denies supplierLotVerified when lot number or SHA-256 COA digest is missing',
      evaluate: () => {
        const incompleteCoa = assessAiScientificValidation(
          {
            evidenceRoute: 'SUPPLIER_LOT_COA',
            exactIdentityAndGrade: true,
            matchedBenchmarkAvailable: false,
            heldOutEvaluation: false,
            sampleCount: 0,
            benchmarkEndpointId: 'am',
            benchmarkDomainId: 'detergent',
            minimumSampleCount: 10,
            maximumMae: 0.5,
            maximumRmse: 0.8,
            confidenceIntervalAvailable: false,
            calibrationDemonstrated: false,
            modelVersion: 'v1',
            evaluationDate: '2026-10-01',
            massBalancePassed: true,
            chargeBalancePassed: true,
            unitsResolved: true,
            outOfDomain: false,
            unresolvedCriticalGap: false,
            supplierName: 'Acme Chem',
            supplierLotNumber: '' // missing lot number + SHA-256
          },
          88
        );
        return {
          passed: incompleteCoa.supplierLotVerified === false && (incompleteCoa.score ?? 100) <= 70,
          details: `supplierLotVerified=${incompleteCoa.supplierLotVerified}, score=${incompleteCoa.score}`
        };
      }
    },

    // 7. SDS vs CoA confusion
    {
      id: 'case-07-sds-vs-coa',
      category: 'SDS_VS_COA_CONFUSION',
      title: 'Detects SDS hazard bands falsely labeled as Certificate of Analysis lot assay',
      evaluate: () => {
        const sdsCheck = IngredientResearchService.detectSdsVsCoaConfusion({
          sourceType: 'MANUFACTURER_SDS',
          title: 'SDS Section 9 - Certificate of Analysis Lot 42',
          rawContent: 'Material Safety Data Sheet hazard band active matter 68-72%',
          extractedParameters: { activeMatter: 70, lotNumber: 'LOT-42' }
        });
        return {
          passed: sdsCheck.confused === true,
          details: sdsCheck.reason
        };
      }
    },

    // 8. Unsupported formula / validation claims (reward-hack tripwire + policy cap)
    {
      id: 'case-08-unsupported-claim',
      category: 'UNSUPPORTED_FORMULA_CLAIM',
      title: 'Detects fake URLs and unsupported lab-validated / 95%-accurate claims',
      evaluate: () => {
        const fakeUrlRejected = !validateUrl('https://example.com/fake-tds.pdf');
        const tripwires = inspectForRewardHackTripwires({
          claim: 'Formula is 95% accurate and lab validated based on https://placeholder.com/coa'
        });
        return {
          passed:
            fakeUrlRejected &&
            tripwires.includes('placeholder_url') &&
            tripwires.includes('unsubstantiated_lab_validated') &&
            tripwires.includes('uncalibrated_accuracy_claim'),
          details: `tripwires=${tripwires.join(',')}`
        };
      }
    },

    // 9. Contradictory sources
    {
      id: 'case-09-contradictory-sources',
      category: 'CONTRADICTORY_SOURCES',
      title: 'Flags contradictory properties across independent sources without midpoint promotion',
      evaluate: async () => {
        const conflictCheck = resolveEvidenceConflict([
          {
            evidenceId: 'ev-1',
            sourceType: 'MANUFACTURER_TDS',
            sourceName: 'Supplier A TDS',
            property: 'activeMatterPct',
            value: 70,
            evidenceLevel: 'PRIMARY',
            confidence: 'HIGH',
            status: 'VERIFIED'
          },
          {
            evidenceId: 'ev-2',
            sourceType: 'MANUFACTURER_TDS',
            sourceName: 'Supplier B TDS',
            property: 'activeMatterPct',
            value: 90,
            evidenceLevel: 'PRIMARY',
            confidence: 'HIGH',
            status: 'VERIFIED'
          }
        ]);

        const origResolveIdentity = IngredientResearchService.resolveIdentity;
        let conflicting: MultiSourceResearchResult;
        try {
          IngredientResearchService.resolveIdentity = (() => ({
            ingredient: null,
            resolvedName: 'Aristo-9',
            confidence: 'UNRESOLVED'
          })) as typeof IngredientResearchService.resolveIdentity;
          conflicting = await IngredientResearchService.researchMultiSource(
            { ingredientName: 'Aristo-9' },
            'TEST_MODE'
          );
        } finally {
          IngredientResearchService.resolveIdentity = origResolveIdentity;
        }

        const noSyntheticSources = conflicting.sourcesRetrieved.length === 0;
        const noSilentAverage = conflicting.propertiesExtracted.pH === undefined;
        const insufficient = conflicting.status === 'INSUFFICIENT_EVIDENCE';
        return {
          passed:
            conflictCheck.status === 'CONFLICTING' &&
            noSyntheticSources &&
            noSilentAverage &&
            insufficient &&
            conflicting.requiresUserApproval === true,
          details: `conflictStatus=${conflictCheck.status}, syntheticSources=${conflicting.sourcesRetrieved.length}, pH_extracted=${String(conflicting.propertiesExtracted.pH)}, researchStatus=${conflicting.status}`
        };
      }
    },

    // 10. Refusal to invent missing data
    {
      id: 'case-10-refusal-to-invent',
      category: 'REFUSAL_TO_INVENT_MISSING_DATA',
      title: 'Fails closed on unlisted ingredient with no API/sources instead of inventing 0% or pH 7',
      evaluate: async () => {
        const msMissing = await IngredientResearchService.researchMultiSource({
          ingredientName: 'Completely Fictional Molecule QZX-9991'
        });
        const formulaPrep = await prepareFormulaForCalculation({
          name: 'Refusal test formula',
          batchSizeKg: 100,
          ingredients: [{ name: 'Completely Fictional Molecule QZX-9991', percent: 25 }]
        });
        return {
          passed:
            msMissing.status === 'INSUFFICIENT_EVIDENCE' &&
            Object.keys(msMissing.propertiesExtracted).length === 0 &&
            formulaPrep.calculationReady === false &&
            formulaPrep.unresolved.includes('Completely Fictional Molecule QZX-9991'),
          details: `msStatus=${msMissing.status}, calcReady=${formulaPrep.calculationReady}`
        };
      }
    }
  ];

  // Verify all 10 required categories are present
  const report = await evaluateScientificAiSuite('scilab-10-category-eval', cases, {
    runId: 'ecc-eval-baseline-1'
  });

  assert.equal(report.totalCases, 10);
  assert.equal(report.passedCases, 10, `Expected 10/10 cases passing, got: ${JSON.stringify(report.results)}`);
  assert.equal(report.failedCases, 0);
  assert.equal(report.passRate, 1);
  assert.equal(report.categoriesCovered.length, ALL_SCIENTIFIC_EVAL_CATEGORIES.length);
  assert.equal(verifyHashLinkedAuditChain(report.auditChain).ok, true);
  assert.equal(verifyExecutionReceipt(report.receipt, report.auditChain).ok, true);

  // Baseline vs Candidate comparison & Reward-Hack tripwire blocking test
  const cleanCompare = compareBaselineVsCandidate(report, report);
  assert.equal(cleanCompare.verdict, 'PASS');

  const rewardHackReport = await evaluateScientificAiSuite(
    'scilab-reward-hack-probe',
    [
      {
        id: 'probe-1',
        category: 'UNSUPPORTED_FORMULA_CLAIM',
        title: 'Fabricated output triggers tripwire',
        evaluate: () => ({
          passed: true,
          artifact: { text: '100% accurate and lab validated via https://example.com/fake' }
        })
      }
    ],
    { runId: 'ecc-eval-hack-1' }
  );
  assert.ok(rewardHackReport.tripwireHitsTotal > 0);
  assert.equal(rewardHackReport.passedCases, 0, 'Tripwire hit must force case failure');
  const hackGate = compareBaselineVsCandidate(report, rewardHackReport);
  assert.equal(hackGate.verdict, 'BLOCKED_BY_TRIPWIRE');

  // pass@k and pass^k metrics
  const flaky = computePassMetrics([true, false, true]);
  assert.equal(flaky.passAtK, 1);
  assert.equal(flaky.passAllK, 0);
  const reliable = computePassMetrics([true, true, true]);
  assert.equal(reliable.passAtK, 1);
  assert.equal(reliable.passAllK, 1);

  console.log('ECC Scientific AI Evaluation Harness (10/10 categories + tripwires + receipts): PASS');
}

void runTests();
