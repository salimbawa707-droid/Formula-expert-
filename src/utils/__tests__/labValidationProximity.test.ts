import { evaluateLabValidationProximity } from '../labValidationProximity';

export function runLabValidationProximityTestSuite() {
  const results: Array<{ name: string; passed: boolean; message?: string }> = [];
  const check = (name: string, condition: boolean) => results.push({ name, passed: condition, message: condition ? undefined : 'Assertion failed' });

  const screening = evaluateLabValidationProximity({
    computationallyValid: true, requiredTestKeys: ['pH', 'viscosity', 'cleaningScore'],
    completedTestKeys: [], matchingMeasuredRecords: [], isLabValidated: false
  });
  check('calculation-only score is screening-only', screening.score === 20 && screening.level === 'FORMULA_SCREENING');
  check('calculation-only does not claim tests', screening.completedRequiredTests === 0 && screening.missingTests.length === 3);
  check('score is explicitly not probability', screening.isProbability === false);

  const partial = evaluateLabValidationProximity({
    computationallyValid: true, requiredTestKeys: ['pH', 'viscosity', 'cleaningScore'],
    completedTestKeys: ['pH'], matchingMeasuredRecords: [{
      methodRef: 'METHOD-PH-01', testDate: '2026-12-20', instrumentId: 'PH-METER-01',
      instrumentCalibrationReference: 'CAL-2026-01', sourceDocumentReference: 'LAB-RECORD-001',
      targetRangeDisplay: '7.0-9.0', status: 'PASS'
    }], isLabValidated: false
  });
  check('partial measured evidence increases score but cannot validate', partial.score > screening.score && partial.score < 100 && partial.level !== 'LAB_VALIDATED');
  check('missing tests remain visible', partial.missingTests.includes('viscosity') && partial.missingTests.includes('cleaningScore'));

  const fullyDocumentedButNotApproved = evaluateLabValidationProximity({
    computationallyValid: true, requiredTestKeys: ['pH'], completedTestKeys: ['pH'],
    matchingMeasuredRecords: [{
      methodRef: 'METHOD-PH-01', testDate: '2026-12-20', instrumentId: 'PH-METER-01',
      instrumentCalibrationReference: 'CAL-2026-01', sourceDocumentReference: 'LAB-RECORD-001',
      targetRangeDisplay: '7.0-9.0', status: 'PASS'
    }], isLabValidated: false
  });
  check('full bench evidence remains capped below validated without LIMS approval', fullyDocumentedButNotApproved.score === 99 && fullyDocumentedButNotApproved.level === 'NEAR_VALIDATION');

  const validated = evaluateLabValidationProximity({
    computationallyValid: true, requiredTestKeys: ['pH'], completedTestKeys: ['pH'],
    matchingMeasuredRecords: [], isLabValidated: true
  });
  check('only authoritative validated state reaches 100', validated.score === 100 && validated.level === 'LAB_VALIDATED');

  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;
  results.filter(r => !r.passed).forEach(r => console.error(`[FAIL] ${r.name}: ${r.message}`));
  console.log(`Lab validation proximity regression: ${passed}/${results.length} PASS`);
  return { passed, failed, total: results.length, results };
}

runLabValidationProximityTestSuite();
