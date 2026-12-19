import { evaluateLabValidationProximity } from '../labValidationProximity';

function assert(name: string, condition: boolean): void {
  if (!condition) throw new Error(`Lab validation proximity regression failed: ${name}`);
}

const screening = evaluateLabValidationProximity({
  computationallyValid: true, requiredTestKeys: ['pH', 'viscosity', 'cleaningScore'],
  completedTestKeys: [], matchingMeasuredRecords: [], isLabValidated: false
});
assert('calculation-only score is screening-only', screening.score === 20 && screening.level === 'FORMULA_SCREENING');
assert('calculation-only does not claim tests', screening.completedRequiredTests === 0 && screening.missingTests.length === 3);
assert('score is explicitly not probability', screening.isProbability === false);

const partial = evaluateLabValidationProximity({
  computationallyValid: true, requiredTestKeys: ['pH', 'viscosity', 'cleaningScore'],
  completedTestKeys: ['pH'], matchingMeasuredRecords: [{
    methodRef: 'METHOD-PH-01', testDate: '2026-12-20', instrumentId: 'PH-METER-01',
    instrumentCalibrationReference: 'CAL-2026-01', sourceDocumentReference: 'LAB-RECORD-001',
    targetRangeDisplay: '7.0-9.0', status: 'PASS'
  }], isLabValidated: false
});
assert('partial measured evidence increases score but cannot validate', partial.score > screening.score && partial.score < 100 && partial.level !== 'LAB_VALIDATED');
assert('missing tests remain visible', partial.missingTests.includes('viscosity') && partial.missingTests.includes('cleaningScore'));

const fullyDocumentedButNotApproved = evaluateLabValidationProximity({
  computationallyValid: true, requiredTestKeys: ['pH'], completedTestKeys: ['pH'],
  matchingMeasuredRecords: [{
    methodRef: 'METHOD-PH-01', testDate: '2026-12-20', instrumentId: 'PH-METER-01',
    instrumentCalibrationReference: 'CAL-2026-01', sourceDocumentReference: 'LAB-RECORD-001',
    targetRangeDisplay: '7.0-9.0', status: 'PASS'
  }], isLabValidated: false
});
assert('full bench evidence remains capped below validated without LIMS approval', fullyDocumentedButNotApproved.score === 99 && fullyDocumentedButNotApproved.level === 'NEAR_VALIDATION');

const validated = evaluateLabValidationProximity({
  computationallyValid: true, requiredTestKeys: ['pH'], completedTestKeys: ['pH'],
  matchingMeasuredRecords: [], isLabValidated: true
});
assert('only authoritative validated state reaches 100', validated.score === 100 && validated.level === 'LAB_VALIDATED');

console.log('Lab validation proximity regression tests passed.');
