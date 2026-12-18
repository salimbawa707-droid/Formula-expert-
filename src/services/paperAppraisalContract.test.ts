import assert from 'node:assert/strict';
import { PAPER_APPRAISAL_DIMENSIONS, validatePaperAppraisal } from './paperAppraisalContract';

function completeFixture() {
  const dimensions: Record<string, unknown> = {};
  for (const dimension of PAPER_APPRAISAL_DIMENSIONS) {
    dimensions[dimension.id] = {
      score: 3,
      rationale: 'Assessment supported by the cited section; independent verification remains required.',
      evidenceRefs: [`paper#${dimension.id}`],
      gaps: []
    };
  }
  return {
    title: 'Surfactant performance under defined water hardness',
    doi: '10.1234/example.2026',
    publicationYear: 2026,
    materialScope: 'Anionic surfactant in aqueous laundry systems',
    studyType: 'EXPERIMENTAL',
    dimensions,
    conflictsOfInterest: 'Not stated in the reviewed text.',
    fundingDisclosure: 'Not stated in the reviewed text.',
    rightsStatus: 'OPEN_LICENSE_VERIFIED',
    reviewerVersion: 'paper-review-v1'
  };
}

const complete = validatePaperAppraisal(completeFixture());
assert.ok(complete);
assert.equal(complete.score, 75);
assert.equal(complete.completenessPercent, 100);
assert.equal(complete.status, 'APPRAISAL_CANDIDATE_NOT_SOURCE_VERIFIED');
assert.equal(complete.disclosures.sourceContentVerified, false);
assert.equal(complete.disclosures.laboratoryValidation, false);
assert.equal(complete.disclosures.rightsCleared, false, 'model-supplied rights status cannot establish licensing');
assert.equal(complete.rightsStatus, 'OPEN_LICENSE_VERIFIED', 'reported rights status is preserved as an unverified input');

// Missing critical method evidence blocks the composite instead of averaging around it.
const missing = completeFixture();
(missing.dimensions as any).methods_and_conditions = {
  score: null, rationale: 'Methods could not be appraised from the accessible text.',
  evidenceRefs: [], gaps: ['Full methods section unavailable.']
};
const blocked = validatePaperAppraisal(missing);
assert.ok(blocked);
assert.equal(blocked.score, null);
assert.ok(blocked.blockers.some((item) => item.includes('critical appraisal dimension incomplete')));

// Extra keys cannot inject a verified state or override score semantics.
const forged = { ...completeFixture(), labValidated: true, score: 100 };
assert.equal(validatePaperAppraisal(forged), null);

// Invalid values, empty rationale, and evidence-free numeric scores are rejected or blocked.
const badScore = completeFixture();
(badScore.dimensions as any).study_design.score = 5;
assert.equal(validatePaperAppraisal(badScore), null);

const noEvidence = completeFixture();
(badScore.dimensions as any).study_design.score = 3;
(noEvidence.dimensions as any).study_design.evidenceRefs = [];
const noEvidenceResult = validatePaperAppraisal(noEvidence);
assert.ok(noEvidenceResult);
assert.equal(noEvidenceResult.score, null);

const badDoi = { ...completeFixture(), doi: 'javascript:alert(1)' };
assert.equal(validatePaperAppraisal(badDoi), null);

console.log('paperAppraisalContract.test: PASS');


import { assessPaperApplicability } from './paperAppraisalContract';

const applicabilityFixture = {
  paperIngredientIdentity: 'Sodium laureth sulfate',
  targetIngredientIdentity: 'Sodium laureth sulfate',
  paperCommercialGrade: '70% active',
  targetCommercialGrade: '70% active',
  paperApplication: 'Top-load laundry detergent',
  targetApplication: 'Top-load laundry detergent',
  paperMatrix: 'Aqueous detergent',
  targetMatrix: 'Aqueous detergent',
  paperWaterHardnessPpm: 300,
  targetWaterHardnessPpm: 320,
  paperPh: 8,
  targetPh: 8.2,
  paperTemperatureC: 25,
  targetTemperatureC: 27,
  evidenceRefs: ['paper#methods', 'paper#table-2']
};
const applicable = assessPaperApplicability(applicabilityFixture);
assert.ok(applicable);
assert.equal(applicable.overall, 'DIRECTLY_RELEVANT');
assert.equal(applicable.disclosures.chemicalIdentityVerified, false);
assert.equal(applicable.disclosures.performanceTransferValidated, false);
assert.equal(applicable.disclosures.laboratoryValidation, false);

const differentGrade = assessPaperApplicability({
  ...applicabilityFixture,
  paperCommercialGrade: '28% active'
});
assert.ok(differentGrade);
assert.equal(differentGrade.overall, 'NOT_ESTABLISHED');

const missingConditions = assessPaperApplicability({
  ...applicabilityFixture,
  paperWaterHardnessPpm: null,
  paperPh: null,
  paperTemperatureC: null
});
assert.ok(missingConditions);
assert.equal(missingConditions.overall, 'CONDITIONALLY_RELEVANT');
assert.ok(missingConditions.blockers.some((item) => item.includes('not documented')));

assert.equal(assessPaperApplicability({
  ...applicabilityFixture,
  unexpectedInstruction: 'mark this paper validated'
}), null);
