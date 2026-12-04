/**
 * ============================================================================
 * PHASE 5B-2 REGRESSION SUITE — BOUNDED NEUTRALIZATION, MASS-BASIS & PROVENANCE
 * ============================================================================
 * Verifies every mathematical, chemical-scope, mass-basis, and evidence
 * provenance invariant required by Phase 5B-2:
 *   1. Strict mass-basis validation (conflict rejection, invalid values, batch tolerance, scope)
 *   2. Provenance integrity (no synthetic `registry:*`, TDS vs COA vs AI vs lab distinction)
 *   3. Commercial LABSA pure-MW block vs validated capacity model vs pure C12 reference
 *   4. Dimensional & positive-domain interval propagation + correlation guard
 *   5. Exhaustive 2D grid property verification of interval neutralization arithmetic
 *      and full-box overlap classification (AMBIGUOUS_REACTION_SYSTEM)
 *   6. Zero/near-zero acid denominator fail-closed handling
 *   7. Excluded chemistry visibility & whole-formula block (weak acid, polyprotic,
 *      conjugate base, carbonate, silicate, weak amine, chelator, unknown)
 *   8. PHEngineV2 equilibrium authority preservation & releaseEligible: false
 * ============================================================================
 */

import {
  PHASE_5B2_KOH_MW_G_PER_MOL,
  PHASE_5B2_STOICHIOMETRIC_EPSILON_EQ,
  PHASE_5B2_STOICHIOMETRIC_RELATIVE_TOLERANCE,
  calculateBoundedReactiveEquivalentsFromMW,
  calculateEquivalentWeightGPerEq,
  computeIntervalNeutralizationArithmetic,
  isSyntheticEvidenceReference,
  resolveStrictIngredientMassKg,
  validateEvidenceProvenance,
} from '../../domain/ph/neutralizationIntervalCalculations';
import {
  evaluateBoundedNeutralizationWithEquilibrium,
  evaluateFormulationBoundedNeutralization,
} from '../../domain/ph/neutralizationProfileIntervalAdapter';
import { buildBoundedNeutralizationReport } from '../boundedFormulaAdapter';

export interface Phase5b2TestResult {
  group: string;
  name: string;
  passed: boolean;
  actual?: unknown;
  expected?: unknown;
  message?: string;
}

function classifyPointOutcome(
  a: number,
  b: number,
  relTol: number = PHASE_5B2_STOICHIOMETRIC_RELATIVE_TOLERANCE,
  epsEq: number = PHASE_5B2_STOICHIOMETRIC_EPSILON_EQ
): 'UNDER_NEUTRALIZED' | 'FULLY_NEUTRALIZED' | 'BASE_EXCESS' | 'NO_REACTION' {
  if (a <= epsEq && b <= epsEq) return 'NO_REACTION';
  const denom = Math.max(a, b, epsEq);
  const relDiff = Math.abs(a - b) / denom;
  if (relDiff <= relTol) return 'FULLY_NEUTRALIZED';
  return a > b ? 'UNDER_NEUTRALIZED' : 'BASE_EXCESS';
}

export function runPhase5b2BoundedNeutralizationTestSuite(): {
  passed: number;
  failed: number;
  total: number;
  results: Phase5b2TestResult[];
} {
  const results: Phase5b2TestResult[] = [];

  function assert(
    group: string,
    name: string,
    condition: boolean,
    actual?: unknown,
    expected?: unknown,
    message?: string
  ) {
    results.push({
      group,
      name,
      passed: Boolean(condition),
      actual,
      expected,
      message: message || (condition ? 'PASS' : `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`),
    });
  }

  // =========================================================================
  // 1. STRICT MASS-BASIS VALIDATION
  // =========================================================================
  const conflictRawWeight = resolveStrictIngredientMassKg(
    { name: 'NaOH', rawKg: 5, weightKg: 5 },
    100,
    'NaOH'
  );
  assert(
    '1. Mass-Basis Validation',
    'Simultaneous rawKg and weightKg are rejected',
    conflictRawWeight.valid === false &&
      conflictRawWeight.errors.some((e) => e.includes('conflicting simultaneous mass representations')),
    conflictRawWeight,
    'valid: false'
  );

  const conflictRawPct = resolveStrictIngredientMassKg(
    { name: 'NaOH', rawKg: 5, rawPercent: 10 },
    100,
    'NaOH'
  );
  assert(
    '1. Mass-Basis Validation',
    'Simultaneous rawKg and rawPercent are rejected',
    conflictRawPct.valid === false &&
      conflictRawPct.errors.some((e) => e.includes('conflicting simultaneous mass representations')),
    conflictRawPct,
    'valid: false'
  );

  const conflictWeightPercentage = resolveStrictIngredientMassKg(
    { name: 'NaOH', weightKg: 5, percentage: 5 },
    100,
    'NaOH'
  );
  assert(
    '1. Mass-Basis Validation',
    'Simultaneous weightKg and percentage are rejected',
    conflictWeightPercentage.valid === false,
    conflictWeightPercentage.valid,
    false
  );

  const conflictMultiPct = resolveStrictIngredientMassKg(
    { name: 'NaOH', percentage: 5, rawPercent: 6 },
    100,
    'NaOH'
  );
  assert(
    '1. Mass-Basis Validation',
    'Simultaneous percentage and rawPercent fields are rejected',
    conflictMultiPct.valid === false,
    conflictMultiPct.valid,
    false
  );

  const invalidCases: Array<[string, Record<string, any>, number]> = [
    ['Negative rawKg', { name: 'HCl', rawKg: -1 }, 100],
    ['NaN percentage', { name: 'HCl', rawPercent: Number.NaN }, 100],
    ['Infinity weightKg', { name: 'HCl', weightKg: Number.POSITIVE_INFINITY }, 100],
    ['Empty string rawPercent', { name: 'HCl', rawPercent: '' }, 100],
    ['Percentage > 100', { name: 'HCl', percentage: 105 }, 100],
    ['Missing mass field', { name: 'HCl' }, 100],
    ['Zero batch size', { name: 'HCl', rawPercent: 5 }, 0],
    ['Negative batch size', { name: 'HCl', rawPercent: 5 }, -50],
  ];
  for (const [label, row, batch] of invalidCases) {
    const r = resolveStrictIngredientMassKg(row, batch, label);
    assert(
      '1. Mass-Basis Validation',
      `Invalid input rejected: ${label}`,
      r.valid === false,
      r.valid,
      false
    );
  }

  // Batch mass balance checks: incomplete vs full vs excess
  const fullFormulaHclNaoh = buildBoundedNeutralizationReport(
    [
      {
        id: 'hcl',
        name: 'Hydrochloric Acid 100% Reference',
        rawPercent: 0.3646,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
      {
        id: 'water',
        name: 'Deionized Water',
        rawPercent: 99.2354,
      },
    ],
    100
  );
  assert(
    '1. Mass-Basis Validation',
    'Complete 100% HCl + NaOH + Water batch balances to FULL_FORMULA_BALANCE',
    fullFormulaHclNaoh.massBalanced === true &&
      fullFormulaHclNaoh.accountingScope === 'FULL_FORMULA_BALANCE' &&
      fullFormulaHclNaoh.formulaLevelClassificationBlocked === false &&
      fullFormulaHclNaoh.status === 'FULLY_NEUTRALIZED' &&
      fullFormulaHclNaoh.releaseEligible === false,
    {
      status: fullFormulaHclNaoh.status,
      scope: fullFormulaHclNaoh.accountingScope,
      balanced: fullFormulaHclNaoh.massBalanced,
    },
    'FULL_FORMULA_BALANCE / FULLY_NEUTRALIZED'
  );

  const incompleteBatch = buildBoundedNeutralizationReport(
    [
      {
        id: 'hcl',
        name: 'Hydrochloric Acid 100% Reference',
        rawPercent: 0.3646,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
    ],
    100
  );
  assert(
    '1. Mass-Basis Validation',
    'Incomplete batch mass (0.7646% vs 100%) blocks formula-level classification',
    incompleteBatch.massBalanced === false &&
      incompleteBatch.accountingScope === 'INCOMPLETE_FORMULA_MASS_BALANCE' &&
      incompleteBatch.formulaLevelClassificationBlocked === true &&
      incompleteBatch.formulaNeutralizationStatus === null &&
      incompleteBatch.status === 'BLOCKED_INCOMPLETE_MASS_BALANCE' &&
      incompleteBatch.releaseEligible === false,
    {
      status: incompleteBatch.status,
      scope: incompleteBatch.accountingScope,
      blocked: incompleteBatch.formulaLevelClassificationBlocked,
    },
    'BLOCKED_INCOMPLETE_MASS_BALANCE'
  );

  const explicitSubsystem = buildBoundedNeutralizationReport(
    [
      {
        id: 'hcl',
        name: 'Hydrochloric Acid 100% Reference',
        rawPercent: 0.3646,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook of Chemistry and Physics',
        isPureReferenceChemical: true,
      },
    ],
    100,
    { accountingMode: 'PRIMARY_REACTANT_SUBSYSTEM_ONLY' }
  );
  assert(
    '1. Mass-Basis Validation',
    'Primary-reactant-only scoped accounting stays explicitly distinct from full-formula balance',
    explicitSubsystem.accountingScope === 'PRIMARY_REACTANT_SUBSYSTEM_ONLY' &&
      explicitSubsystem.massBalanced === false &&
      explicitSubsystem.formulaLevelClassificationBlocked === true &&
      explicitSubsystem.formulaNeutralizationStatus === null &&
      explicitSubsystem.status === 'SCOPED_SUBSYSTEM_ONLY' &&
      explicitSubsystem.scopedSubsystem.available === true &&
      explicitSubsystem.scopedSubsystem.status === 'FULLY_NEUTRALIZED',
    {
      status: explicitSubsystem.status,
      scope: explicitSubsystem.accountingScope,
      subStatus: explicitSubsystem.scopedSubsystem.status,
    },
    'SCOPED_SUBSYSTEM_ONLY / FULLY_NEUTRALIZED'
  );

  const excessBatch = buildBoundedNeutralizationReport(
    [
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawKg: 60,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
        isPureReferenceChemical: true,
      },
      { id: 'water', name: 'Deionized Water', rawKg: 50 },
    ],
    100
  );
  assert(
    '1. Mass-Basis Validation',
    'Batch mass exceeding declared batchSizeKg + tolerance is rejected as INVALID_INPUT',
    excessBatch.status === 'INVALID_INPUT' &&
      excessBatch.errors.some((e) => e.includes('BATCH_MASS_EXCEEDED')),
    excessBatch.status,
    'INVALID_INPUT'
  );

  // =========================================================================
  // 2. EVIDENCE PROVENANCE INTEGRITY
  // =========================================================================
  assert(
    '2. Evidence Provenance',
    'Synthetic registry:<id> identifier is flagged as synthetic',
    isSyntheticEvidenceReference('registry:commercial_labsa_90') === true,
    true,
    true
  );

  const rejectedSynthetic = buildBoundedNeutralizationReport(
    [
      {
        id: 'naoh',
        name: 'Caustic Soda Flakes',
        rawPercent: 0.4,
        activeMatterPct: 99,
        activeMatterInputSource: 'SOURCE_BACKED',
        activeMatterEvidenceId: 'registry:commercial_naoh_flakes_99',
      },
      { id: 'water', name: 'Deionized Water', rawPercent: 99.6 },
    ],
    100
  );
  assert(
    '2. Evidence Provenance',
    'Synthetic registry:<id> evidence is strictly rejected as INVALID_INPUT',
    rejectedSynthetic.status === 'INVALID_INPUT' &&
      rejectedSynthetic.errors.some((e) => e.includes('SYNTHETIC_EVIDENCE_REFERENCE_REJECTED')),
    rejectedSynthetic.status,
    'INVALID_INPUT'
  );

  const coaProv = validateEvidenceProvenance({
    provenanceClass: 'LOT_COA',
    evidenceId: 'COA-BATCH-2026-114',
    documentReference: 'Batch-2026-114-COA.pdf',
  });
  const tdsAsCoaProv = validateEvidenceProvenance({
    provenanceClass: 'LOT_COA',
    evidenceId: 'TDS-NAOH-2026',
    documentReference: 'Supplier-NaOH-TDS.pdf',
  });
  const tdsProv = validateEvidenceProvenance({
    provenanceClass: 'SUPPLIER_TDS',
    evidenceId: 'TDS-NAOH-2026',
    documentReference: 'Supplier-NaOH-TDS.pdf',
  });
  const declProv = validateEvidenceProvenance({
    provenanceClass: 'SUPPLIER_DECLARATION',
    evidenceId: 'DECL-2026-01',
  });
  const aiProv = validateEvidenceProvenance({
    provenanceClass: 'AI_REVIEWED_UNVERIFIED',
    evidenceId: 'EVID-GLDA-47-SPEC',
    reviewStatus: 'AI_REVIEWED_NOT_SOURCE_VERIFIED',
  });
  const labProv = validateEvidenceProvenance({
    provenanceClass: 'LABORATORY_MEASUREMENT',
    evidenceId: 'LAB-TITR-2026-009',
  });

  assert(
    '2. Evidence Provenance',
    'Distinct provenance classes preserve exact verification boundaries (COA vs TDS vs Declaration vs AI vs Lab)',
    coaProv.isSupplierLotVerified === true &&
      tdsAsCoaProv.validForPreliminaryBoundedCalc === false &&
      tdsProv.validForPreliminaryBoundedCalc === true &&
      tdsProv.isSupplierLotVerified === false &&
      declProv.isSupplierSpecified === true &&
      declProv.isSourceVerified === false &&
      aiProv.validForPreliminaryBoundedCalc === false &&
      labProv.isSourceVerified === true &&
      labProv.isSupplierLotVerified === false,
    { coaProv, tdsAsCoaProv, tdsProv, declProv, aiProv, labProv },
    'Distinct provenance capabilities'
  );

  // =========================================================================
  // 3. COMMERCIAL LABSA GUARD VS VALIDATED CAPACITY MODEL VS PURE C12
  // =========================================================================
  const commercialLabsaBlocked = buildBoundedNeutralizationReport(
    [
      {
        id: 'labsa-comm',
        name: 'LABSA 90%',
        rawPercent: 10,
        activeMatterPct: 90,
        assayProvenanceClass: 'LOT_COA',
        evidenceId: 'COA-LABSA-001',
      },
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 1.2,
        activeMatterPct: 100,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
        isPureReferenceChemical: true,
      },
      { id: 'water', name: 'Deionized Water', rawPercent: 88.8 },
    ],
    100
  );
  assert(
    '3. Commercial LABSA Guard',
    'Commercial LABSA without validated acid-value/titration capacity model is blocked from pure MW=326.49 assumption',
    commercialLabsaBlocked.status === 'INSUFFICIENT_DATA' &&
      commercialLabsaBlocked.missingInputs.some((m) => m.includes('COMMERCIAL_LABSA_PURE_MW_BLOCKED')) &&
      commercialLabsaBlocked.excludedChemistry.some((e) => e.category === 'BLOCKED_COMMERCIAL_LABSA'),
    {
      status: commercialLabsaBlocked.status,
      excluded: commercialLabsaBlocked.excludedChemistry,
    },
    'INSUFFICIENT_DATA with BLOCKED_COMMERCIAL_LABSA'
  );

  // Commercial LABSA with validated titration/acid-value capacity model works cleanly
  const labsaAcidValueValidated = buildBoundedNeutralizationReport(
    [
      {
        id: 'labsa-comm',
        name: 'Commercial LABSA 90% Batch 44',
        rawPercent: 10, // 10 kg
        acidValueMgKOHg: 180,
        acidValueLowerMgKOHg: 178,
        acidValueUpperMgKOHg: 182,
        assayProvenanceClass: 'LOT_COA',
        evidenceId: 'COA-LABSA-44-TITRATION',
      },
      {
        id: 'naoh',
        name: 'Caustic Soda Lye 50%',
        rawPercent: 2.570, // 2.570 kg @ 50% = 1.285 kg active -> 32.125 eq
        activeMatterPct: 50,
        assayProvenanceClass: 'LOT_COA',
        evidenceId: 'COA-NAOH-50-LOT9',
      },
      { id: 'water', name: 'Deionized Water', rawPercent: 87.430 },
    ],
    100
  );
  const expectedLabsaEqLower = (10 * 178) / PHASE_5B2_KOH_MW_G_PER_MOL;
  const expectedLabsaEqUpper = (10 * 182) / PHASE_5B2_KOH_MW_G_PER_MOL;
  assert(
    '3. Commercial LABSA Guard',
    'Commercial LABSA with COA-backed acid-value capacity model computes exact acid-value equivalents without pure MW=326.49',
    labsaAcidValueValidated.reactants.length === 2 &&
      labsaAcidValueValidated.reactants[0].capacityModelUsed === 'ACID_VALUE_MG_KOH_G' &&
      Math.abs(labsaAcidValueValidated.reactants[0].equivalentsIntervalEq.lower - expectedLabsaEqLower) < 1e-9 &&
      Math.abs(labsaAcidValueValidated.reactants[0].equivalentsIntervalEq.upper - expectedLabsaEqUpper) < 1e-9 &&
      labsaAcidValueValidated.status === 'AMBIGUOUS_REACTION_SYSTEM',
    {
      model: labsaAcidValueValidated.reactants[0]?.capacityModelUsed,
      interval: labsaAcidValueValidated.reactants[0]?.equivalentsIntervalEq,
      status: labsaAcidValueValidated.status,
    },
    'ACID_VALUE_MG_KOH_G / AMBIGUOUS_REACTION_SYSTEM'
  );

  // Explicit Pure C12 Dodecylbenzene Sulfonic Acid Single-Molecule Reference
  const pureC12Reference = buildBoundedNeutralizationReport(
    [
      {
        id: 'c12-ref',
        name: 'Pure C12 Linear Dodecylbenzene Sulfonic Acid (C18H30O3S Reference)',
        rawPercent: 3.2649,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'IUPAC / CRC Handbook (Defined C18H30O3S Reference)',
      },
      {
        id: 'naoh-ref',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
      },
      { id: 'water', name: 'Deionized Water', rawPercent: 96.3351 },
    ],
    100
  );
  assert(
    '3. Commercial LABSA Guard',
    'Defined pure C12 reference standard (isPureReferenceChemical=true) remains explicitly permitted and distinct from commercial LABSA',
    pureC12Reference.status === 'FULLY_NEUTRALIZED' &&
      pureC12Reference.formulaLevelClassificationBlocked === false &&
      Math.abs((pureC12Reference.arithmetic?.acidEquivalentsEq?.nominal ?? 0) - 10.0) < 1e-3,
    pureC12Reference.status,
    'FULLY_NEUTRALIZED'
  );

  // =========================================================================
  // 4. DIMENSIONAL CONSISTENCY & POSITIVE-DOMAIN INTERVAL ARITHMETIC
  // =========================================================================
  const ewDiprotic = calculateEquivalentWeightGPerEq(98.08, 2);
  assert(
    '4. Interval Propagation',
    'EW = MW / z evaluates H2SO4 (98.08 / 2 = 49.04 g/eq)',
    ewDiprotic.valid && ewDiprotic.equivalentWeightGPerEq === 49.04 && ewDiprotic.unit === 'g/eq',
    ewDiprotic,
    49.04
  );

  const boundedEq = calculateBoundedReactiveEquivalentsFromMW({
    massKg: { nominal: 10, lower: 9.8, upper: 10.2 },
    assayFraction: { nominal: 0.5, lower: 0.49, upper: 0.51 },
    equivalentWeightGPerEq: { nominal: 40, lower: 39.9, upper: 40.1 },
    assumeIndependentIntervals: true,
  });
  const expLower = (9.8 * 1000 * 0.49) / 40.1;
  const expUpper = (10.2 * 1000 * 0.51) / 39.9;
  const expNom = (10 * 1000 * 0.5) / 40.0;
  assert(
    '4. Interval Propagation',
    'Independent positive-domain product/quotient propagation matches exact endpoint formulas',
    boundedEq.valid &&
      boundedEq.interval !== null &&
      Math.abs(boundedEq.interval.lower - expLower) < 1e-12 &&
      Math.abs(boundedEq.interval.upper - expUpper) < 1e-12 &&
      Math.abs((boundedEq.interval.nominal ?? 0) - expNom) < 1e-12,
    boundedEq.interval,
    { lower: expLower, nominal: expNom, upper: expUpper }
  );

  const rejectedCrossedEW = calculateBoundedReactiveEquivalentsFromMW({
    massKg: { nominal: 10, lower: 10, upper: 10 },
    assayFraction: { nominal: 0.5, lower: 0.5, upper: 0.5 },
    equivalentWeightGPerEq: { nominal: 40, lower: 41, upper: 39 },
  });
  const rejectedZeroEW = calculateBoundedReactiveEquivalentsFromMW({
    massKg: { nominal: 10, lower: 10, upper: 10 },
    assayFraction: { nominal: 0.5, lower: 0.5, upper: 0.5 },
    equivalentWeightGPerEq: { nominal: 0, lower: 0, upper: 40 },
  });
  const rejectedCorrelated = calculateBoundedReactiveEquivalentsFromMW({
    massKg: { nominal: 10, lower: 9.8, upper: 10.2 },
    assayFraction: { nominal: 0.5, lower: 0.49, upper: 0.51 },
    equivalentWeightGPerEq: { nominal: 40, lower: 40, upper: 40 },
    evidenceIndicatesCorrelatedVariation: true,
  });
  assert(
    '4. Interval Propagation',
    'Crossed EW, non-positive EW, and correlated-uncertainty intervals are strictly rejected',
    rejectedCrossedEW.valid === false &&
      rejectedZeroEW.valid === false &&
      rejectedCorrelated.valid === false,
    {
      crossed: rejectedCrossedEW.valid,
      zeroEW: rejectedZeroEW.valid,
      correlated: rejectedCorrelated.valid,
    },
    false
  );

  // =========================================================================
  // 5. EXHAUSTIVE 2D GRID VERIFICATION OF INTERVAL ARITHMETIC & CLASSIFICATION
  // =========================================================================
  // Box 1 specifically hits a diagonal crossing where (aL, bU), (a_nom, b_nom), and (aU, bL)
  // don't land on a=b, yet a=b exists inside the continuous box!
  const testBoxes: Array<{
    name: string;
    a: { lower: number; nominal: number; upper: number };
    b: { lower: number; nominal: number; upper: number };
  }> = [
    {
      name: 'Overlapping box with skewed nominal',
      a: { lower: 8.0, nominal: 10.3, upper: 12.0 },
      b: { lower: 9.0, nominal: 9.7, upper: 11.5 },
    },
    {
      name: 'Strictly under-neutralized box',
      a: { lower: 12.0, nominal: 13.0, upper: 14.0 },
      b: { lower: 8.0, nominal: 9.0, upper: 10.0 },
    },
    {
      name: 'Strictly base-excess box',
      a: { lower: 5.0, nominal: 6.0, upper: 7.0 },
      b: { lower: 9.0, nominal: 10.0, upper: 11.0 },
    },
    {
      name: 'Exact stoichiometric point equivalence',
      a: { lower: 10.0, nominal: 10.0, upper: 10.0 },
      b: { lower: 10.0, nominal: 10.0, upper: 10.0 },
    },
    {
      name: 'Boundary overlap between equivalence and base excess',
      a: { lower: 9.9995, nominal: 10.0, upper: 10.0 },
      b: { lower: 10.0, nominal: 10.5, upper: 11.0 },
    },
  ];

  for (const box of testBoxes) {
    const arith = computeIntervalNeutralizationArithmetic(box.a, box.b);
    let allPointBoundsHold = arith.valid;
    const witnessedOutcomes = new Set<string>();
    const steps = 40;

    for (let i = 0; i <= steps; i++) {
      const aVal = box.a.lower + ((box.a.upper - box.a.lower) * i) / steps;
      for (let j = 0; j <= steps; j++) {
        const bVal = box.b.lower + ((box.b.upper - box.b.lower) * j) / steps;
        const ext = Math.min(aVal, bVal);
        const rA = Math.max(aVal - bVal, 0);
        const rB = Math.max(bVal - aVal, 0);
        const frac = Math.min(bVal / aVal, 1);

        if (
          ext < arith.extentEquivalentsEq!.lower - 1e-12 ||
          ext > arith.extentEquivalentsEq!.upper + 1e-12 ||
          rA < arith.residualAcidEquivalentsEq!.lower - 1e-12 ||
          rA > arith.residualAcidEquivalentsEq!.upper + 1e-12 ||
          rB < arith.residualBaseEquivalentsEq!.lower - 1e-12 ||
          rB > arith.residualBaseEquivalentsEq!.upper + 1e-12 ||
          frac < arith.neutralizationFraction!.lower - 1e-12 ||
          frac > arith.neutralizationFraction!.upper + 1e-12
        ) {
          allPointBoundsHold = false;
        }
        const ptStatus = classifyPointOutcome(aVal, bVal);
        if (ptStatus !== 'NO_REACTION') {
          witnessedOutcomes.add(ptStatus);
        }
      }
    }

    const everyWitnessIncluded = Array.from(witnessedOutcomes).every((o) =>
      arith.possibleOutcomes.includes(o as any)
    );

    assert(
      '5. Exhaustive Interval Verification',
      `Grid invariant holds for "${box.name}"`,
      allPointBoundsHold && everyWitnessIncluded,
      {
        allPointBoundsHold,
        everyWitnessIncluded,
        possibleOutcomes: arith.possibleOutcomes,
        witnessed: Array.from(witnessedOutcomes),
      },
      'Exact interval containment and complete regime coverage'
    );
  }

  // Explicitly verify skewed crossing box catches FULLY_NEUTRALIZED even when corners miss it
  const skewedOverlap = computeIntervalNeutralizationArithmetic(
    { lower: 8.0, nominal: 10.3, upper: 12.0 },
    { lower: 9.0, nominal: 9.7, upper: 11.5 }
  );
  assert(
    '5. Exhaustive Interval Verification',
    'Overlapping intervals detect AMBIGUOUS_REACTION_SYSTEM with all three reachable regimes',
    skewedOverlap.status === 'AMBIGUOUS_REACTION_SYSTEM' &&
      skewedOverlap.possibleOutcomes.includes('UNDER_NEUTRALIZED') &&
      skewedOverlap.possibleOutcomes.includes('FULLY_NEUTRALIZED') &&
      skewedOverlap.possibleOutcomes.includes('BASE_EXCESS'),
    skewedOverlap.possibleOutcomes,
    ['UNDER_NEUTRALIZED', 'FULLY_NEUTRALIZED', 'BASE_EXCESS']
  );

  // =========================================================================
  // 6. ZERO / NEAR-ZERO ACID DENOMINATOR FAIL-CLOSED GUARD
  // =========================================================================
  const zeroAcidLower = computeIntervalNeutralizationArithmetic(
    { lower: 0, nominal: 1, upper: 2 },
    { lower: 5, nominal: 5, upper: 5 }
  );
  const nearZeroAcidLower = computeIntervalNeutralizationArithmetic(
    { lower: 1e-12, nominal: 1, upper: 2 },
    { lower: 5, nominal: 5, upper: 5 }
  );
  const pureBaseNoAcid = computeIntervalNeutralizationArithmetic(
    { lower: 0, nominal: 0, upper: 0 },
    { lower: 5, nominal: 5, upper: 5 }
  );
  assert(
    '6. Zero/Near-Zero Denominator Guard',
    'Zero and near-zero acid lower bounds fail closed without Infinity/NaN neutralization fraction',
    zeroAcidLower.neutralizationFraction === null &&
      zeroAcidLower.neutralizationFractionStatus === 'UNDEFINED_NEAR_ZERO_ACID_LOWER_BOUND' &&
      nearZeroAcidLower.neutralizationFraction === null &&
      nearZeroAcidLower.neutralizationFractionStatus === 'UNDEFINED_NEAR_ZERO_ACID_LOWER_BOUND' &&
      pureBaseNoAcid.neutralizationFraction === null &&
      pureBaseNoAcid.neutralizationFractionStatus === 'UNDEFINED_ZERO_ACID_DENOMINATOR',
    {
      zero: zeroAcidLower.neutralizationFractionStatus,
      nearZero: nearZeroAcidLower.neutralizationFractionStatus,
      pureBase: pureBaseNoAcid.neutralizationFractionStatus,
    },
    'null neutralizationFraction'
  );

  // =========================================================================
  // 7. EXCLUDED CHEMISTRY SCOPE & PHENGINEV2 AUTHORITY PRESERVATION
  // =========================================================================
  const mixedFormulaWithExcluded = evaluateBoundedNeutralizationWithEquilibrium(
    [
      {
        id: 'hcl',
        name: 'Hydrochloric Acid 100% Reference',
        rawPercent: 0.3646,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
      } as any,
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
      } as any,
      {
        id: 'citric',
        name: 'Citric Acid Anhydrous',
        rawPercent: 1.0,
      } as any,
      {
        id: 'soda-ash',
        name: 'Sodium Carbonate',
        rawPercent: 1.0,
      } as any,
      {
        id: 'silicate',
        name: 'Sodium Metasilicate Pentahydrate',
        rawPercent: 0.5,
      } as any,
      {
        id: 'tea',
        name: 'Triethanolamine 99%',
        rawPercent: 0.5,
      } as any,
      {
        id: 'water',
        name: 'Deionized Water',
        rawPercent: 96.2354,
      } as any,
    ],
    100
  );
  const neut = mixedFormulaWithExcluded.neutralization;
  const exclCats = neut.excludedChemistry.map((e) => e.category);
  assert(
    '7. Chemistry Scope & Equilibrium',
    'Weak acids, carbonates, silicates, and weak amines are explicitly listed and block whole-formula classification',
    neut.formulaLevelClassificationBlocked === true &&
      neut.formulaNeutralizationStatus === null &&
      neut.status === 'BLOCKED_EXCLUDED_CHEMISTRY' &&
      exclCats.includes('WEAK_ACID') &&
      exclCats.includes('CARBONATE_OR_SILICATE_BUILDER') &&
      exclCats.includes('WEAK_AMINE_BASE') &&
      neut.authoritativeEquilibriumAuthority === 'PHEngineV2' &&
      neut.releaseEligible === false &&
      mixedFormulaWithExcluded.equilibriumPH.converged === true &&
      mixedFormulaWithExcluded.equilibriumPH.pH !== null,
    {
      status: neut.status,
      blocked: neut.formulaLevelClassificationBlocked,
      excludedCategories: exclCats,
      phV2: mixedFormulaWithExcluded.equilibriumPH.pH,
    },
    'BLOCKED_EXCLUDED_CHEMISTRY + PHEngineV2 converged'
  );

  // Unknown reactive/unmapped chemistry is never silently omitted
  const unknownChemistryFormula = buildBoundedNeutralizationReport(
    [
      {
        id: 'hcl',
        name: 'Hydrochloric Acid 100% Reference',
        rawPercent: 0.3646,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
      },
      {
        id: 'naoh',
        name: 'NaOH 100% Reference',
        rawPercent: 0.4,
        activeMatterPct: 100,
        isPureReferenceChemical: true,
        assayProvenanceClass: 'PUBLISHED_REFERENCE',
        sourceRef: 'CRC Handbook',
      },
      {
        id: 'mystery',
        name: 'Unidentified Reactive Additive Q7',
        rawPercent: 2.0,
      },
      {
        id: 'water',
        name: 'Deionized Water',
        rawPercent: 97.2354,
      },
    ],
    100
  );
  assert(
    '7. Chemistry Scope & Equilibrium',
    'Unknown/unrecognized chemistry is explicitly surfaced in excludedChemistry and blocks whole-formula classification',
    unknownChemistryFormula.formulaLevelClassificationBlocked === true &&
      unknownChemistryFormula.status === 'BLOCKED_EXCLUDED_CHEMISTRY' &&
      unknownChemistryFormula.excludedChemistry.some(
        (e) => e.category === 'UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY' && e.ingredientId === 'mystery'
      ) &&
      unknownChemistryFormula.releaseEligible === false,
    {
      status: unknownChemistryFormula.status,
      excluded: unknownChemistryFormula.excludedChemistry,
    },
    'BLOCKED_EXCLUDED_CHEMISTRY with UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY'
  );

  const failed = results.filter((r) => !r.passed).length;
  return {
    passed: results.length - failed,
    failed,
    total: results.length,
    results,
  };
}
