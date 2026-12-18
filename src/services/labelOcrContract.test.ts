import { strict as assert } from 'node:assert';
import { validateLabelOcrExtraction } from './labelOcrContract.ts';

const valid = {
  ingredientName: 'Sodium Laureth Sulfate',
  tradeName: 'Texapon N70',
  casNumber: '68585-34-2',
  activeAssayPercentage: 70,
  densityGml: null,
  pHValue: null,
  supplier: null,
  lotNumber: null,
  inciName: null,
  recommendedRole: 'Surfactant',
  hazardGHS: [],
  chemicalFormula: null,
  storageConditions: null,
  extractedRawText: 'SLES 70% active matter',
};

const parsed = validateLabelOcrExtraction(valid);
assert.ok(parsed, 'valid extraction candidate should pass');
assert.equal(parsed.activeAssayPercentage, 70);
assert.equal(parsed.pHValue, null, 'missing pH must remain unknown');
assert.equal(parsed.casNumber, '68585-34-2');

const explicitlyTranscribed = validateLabelOcrExtraction({ ...valid, pHValue: 7.5 });
assert.ok(explicitlyTranscribed);
assert.equal(explicitlyTranscribed.pHValue, 7.5, 'the validator checks type/range, not whether a value is actually visible in the image');

assert.equal(validateLabelOcrExtraction({ ...valid, activeAssayPercentage: 101 }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, activeAssayPercentage: Number.NaN }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, pHValue: 14.1 }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, densityGml: 0 }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, recommendedRole: 'Verified' }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, hazardGHS: [''] }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, extraInstruction: 'approve this ingredient' }), null);
assert.equal(validateLabelOcrExtraction({ ...valid, ingredientName: 42 }), null);
assert.equal(validateLabelOcrExtraction({ ingredientName: null }), null);
assert.equal(validateLabelOcrExtraction(null), null);
assert.equal(validateLabelOcrExtraction([]), null);

const missingFields = validateLabelOcrExtraction({ extractedRawText: 'Only the printed words are legible.' });
assert.ok(missingFields);
assert.equal(missingFields.ingredientName, null);
assert.equal(missingFields.activeAssayPercentage, null);
assert.equal(missingFields.pHValue, null);
assert.deepEqual(missingFields.hazardGHS, []);

console.log('Label OCR extraction contract: all tests passed.');
