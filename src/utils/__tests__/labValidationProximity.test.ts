import { evaluateLabValidationProximity } from '../labValidationProximity';
import { CATEGORY_EVIDENCE_MATRIX, getCategoryRequiredLabBattery } from '../labEvidenceEngine';
import { DossierGenerator } from '../dossierGenerator';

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


  // Canonical category coverage: every configured product category must have
  // a non-empty, unique, category-specific mandatory bench-test battery.
  const categoryIds = Object.keys(CATEGORY_EVIDENCE_MATRIX);
  const categoryBatteries = categoryIds.map(category => ({
    category,
    battery: getCategoryRequiredLabBattery(category as keyof typeof CATEGORY_EVIDENCE_MATRIX)
  }));
  check('all 13 canonical categories have explicit lab batteries', categoryIds.length === 13 && categoryBatteries.every(x => x.battery.length > 0));
  check('category batteries contain no duplicate test keys', categoryBatteries.every(x => new Set(x.battery.map(k => k.toLowerCase())).size === x.battery.length));
  check('unknown category fails closed without inventing test requirements', getCategoryRequiredLabBattery('UNKNOWN_PRODUCT_CATEGORY').length === 0);

  const dossierAssessment = evaluateLabValidationProximity({
    computationallyValid: true, requiredTestKeys: ['pH', 'viscosity'],
    completedTestKeys: ['pH'], matchingMeasuredRecords: [], isLabValidated: false
  });
  const dossier = DossierGenerator.generate({
    labValidationProximity: dossierAssessment,
    requiredLabTests: ['Measure viscosity at 25°C']
  }, 'Regression Formula', []);
  const dossierHtml = DossierGenerator.generateHtml(dossier);
  check('technical dossier carries proximity score and category test gaps', dossierHtml.includes(`${dossierAssessment.score}/100`) && dossierHtml.includes('viscosity') && dossierHtml.includes('not a probability'));
  check('technical dossier retains non-validation warning', dossierHtml.includes('AI/formula review is not laboratory validation'));

  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;
  results.filter(r => !r.passed).forEach(r => console.error(`[FAIL] ${r.name}: ${r.message}`));
  console.log(`Lab validation proximity regression: ${passed}/${results.length} PASS`);
  return { passed, failed, total: results.length, results };
}
