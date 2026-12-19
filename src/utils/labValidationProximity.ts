export type LabValidationProximityLevel = 'NOT_ASSESSED' | 'FORMULA_SCREENING' | 'PARTIAL_BENCH_EVIDENCE' | 'BENCH_VALIDATION_IN_PROGRESS' | 'NEAR_VALIDATION' | 'LAB_VALIDATED';
export interface LabValidationProximityInput {
  computationallyValid: boolean;
  requiredTestKeys: string[];
  completedTestKeys: string[];
  matchingMeasuredRecords: Array<{ methodRef?: string; testDate?: string; instrumentId?: string; instrumentCalibrationReference?: string; sourceDocumentReference?: string; targetRangeDisplay?: string; status?: 'PASS' | 'OUT_OF_SPEC' | 'WARNING' }>;
  isLabValidated: boolean;
}
export interface LabValidationProximityAssessment {
  score: number; level: LabValidationProximityLevel; completedRequiredTests: number; requiredTests: number; missingTests: string[];
  components: { computationalScreening: number; requiredTestCoverage: number; traceableMeasurementEvidence: number; acceptanceCriteriaCoverage: number };
  limitations: string[]; nextRequiredActions: string[]; interpretation: string; isProbability: false;
}
/** A deterministic evidence/readiness progress index, never a probability. */
export function evaluateLabValidationProximity(input: LabValidationProximityInput): LabValidationProximityAssessment {
  const required = [...new Set(input.requiredTestKeys.map(x => x.trim()).filter(Boolean))];
  const completed = new Set(input.completedTestKeys.map(x => x.trim().toLowerCase()));
  const missingTests = required.filter(x => !completed.has(x.toLowerCase()));
  const completedRequiredTests = required.length - missingTests.length;
  const records = input.matchingMeasuredRecords || [];
  const computationalScreening = input.computationallyValid ? 20 : 0;
  const requiredTestCoverage = required.length ? Math.round(completedRequiredTests / required.length * 50) : 0;
  const traceableCount = records.filter(r => Boolean(r.methodRef?.trim()) && Boolean(r.testDate?.trim()) && Boolean(r.instrumentId?.trim()) && Boolean(r.instrumentCalibrationReference?.trim()) && Boolean(r.sourceDocumentReference?.trim())).length;
  const traceableMeasurementEvidence = records.length ? Math.round(traceableCount / records.length * 20) : 0;
  const criteriaCount = records.filter(r => Boolean(r.targetRangeDisplay?.trim()) && r.status === 'PASS').length;
  const acceptanceCriteriaCoverage = records.length ? Math.round(criteriaCount / records.length * 10) : 0;
  let score = computationalScreening + requiredTestCoverage + traceableMeasurementEvidence + acceptanceCriteriaCoverage;
  if (input.isLabValidated) score = 100; else score = Math.min(99, score);
  const level: LabValidationProximityLevel = input.isLabValidated ? 'LAB_VALIDATED' : score >= 80 ? 'NEAR_VALIDATION' : score >= 60 ? 'BENCH_VALIDATION_IN_PROGRESS' : score >= 40 ? 'PARTIAL_BENCH_EVIDENCE' : score > 0 ? 'FORMULA_SCREENING' : 'NOT_ASSESSED';
  const nextRequiredActions: string[] = [];
  if (!input.computationallyValid) nextRequiredActions.push('Resolve formula calculation, mass-balance, identity and scientific quality-gate blockers.');
  if (missingTests.length) nextRequiredActions.push(`Complete category-required bench tests: ${missingTests.join(', ')}.`);
  if (traceableCount < records.length || records.length === 0) nextRequiredActions.push('Attach traceable raw measurement records with method, date, instrument ID, current calibration reference and source document.');
  if (criteriaCount < records.length || records.length === 0) nextRequiredActions.push('Record reviewed acceptance limits and pass/fail outcomes for each required measurement.');
  if (!input.isLabValidated) nextRequiredActions.push('Complete independent evidence review and authorized LIMS approval; this score cannot grant LAB_VALIDATED status.');
  return {
    score, level, completedRequiredTests, requiredTests: required.length, missingTests,
    components: { computationalScreening, requiredTestCoverage, traceableMeasurementEvidence, acceptanceCriteriaCoverage },
    limitations: [
      'This is a deterministic evidence/readiness progress index, not a probability of success or predicted laboratory performance.',
      'Calculated or AI-estimated values do not count as completed laboratory tests.',
      'Only formula-ID- and exact-version-matched measured records are considered.',
      'A score below 100 does not establish commercial safety, regulatory conformity or production readiness.'
    ],
    nextRequiredActions,
    interpretation: input.isLabValidated ? 'The authoritative laboratory evidence gate reports LAB_VALIDATED for this exact formula version.' : `The formula has completed ${completedRequiredTests} of ${required.length} category-required laboratory tests. Remaining evidence and approval gaps are listed below.`,
    isProbability: false
  };
}
