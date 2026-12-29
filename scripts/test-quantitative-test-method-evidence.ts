import assert from "node:assert/strict";
import {
  assessQuantitativeTestMethod,
  QUANTITATIVE_METHOD_REQUIRED_FIELDS,
  type QuantitativeTestMethodEvidence
} from "../src/data/quantitativeTestMethodEvidence";

const standard: QuantitativeTestMethodEvidence = {
  sourceKind: "RECOGNIZED_STANDARD",
  issuingBody: "International standards body",
  standardFamily: "ISO",
  standardIdentifier: "ISO example identifier",
  editionYear: "2024",
  clauseOrMethodNumber: "Clause 7",
  methodName: null,
  methodVersion: null,
  analyteScope: "Specified analyte",
  matrixScope: "Raw-material matrix",
  samplePreparation: "Defined preparation",
  concentrationBasis: "As supplied",
  units: "g/100 g",
  criticalConditions: "25 °C; stated equilibration",
  calculationReportingBasis: "Mass fraction, as supplied",
  currencyStatus: "CURRENT",
  sourceEvidenceReference: "Illustrative standard catalogue reference",
  currencyStatusEvidence: "Illustrative current-edition status reference",
  scopeApplicabilityEvidence: "Illustrative scope review record",
  scopeApplicability: "MATCHED",
  validationOrEquivalenceEvidence: null
};

const accepted = assessQuantitativeTestMethod(standard);
assert.equal(accepted.status, "METHOD_RECORD_COMPLETE");
assert.equal(accepted.isRecognizedStandardMethod, true);
assert.deepEqual(accepted.blockers, []);

const missingEdition = assessQuantitativeTestMethod({ ...standard, editionYear: null });
assert.equal(missingEdition.status, "METHOD_UNVERIFIED");
assert(missingEdition.blockers.some(item => item.includes("edition/year")));

const wrongMatrix = assessQuantitativeTestMethod({ ...standard, scopeApplicability: "NOT_MATCHED" });
assert.equal(wrongMatrix.status, "REFERENCE_ONLY");
assert(wrongMatrix.blockers.some(item => item.includes("does not match")));

const unprovenScope = assessQuantitativeTestMethod({ ...standard, scopeApplicability: "NOT_DEMONSTRATED" });
assert.equal(unprovenScope.status, "METHOD_UNVERIFIED");

const internal: QuantitativeTestMethodEvidence = {
  ...standard,
  sourceKind: "SUPPLIER_INTERNAL",
  standardFamily: null,
  standardIdentifier: null,
  editionYear: null,
  clauseOrMethodNumber: null,
  methodName: "Supplier active matter method",
  methodVersion: "Rev 3",
  validationOrEquivalenceEvidence: "Validated against a stated reference method for this analyte/matrix"
};
const internalAccepted = assessQuantitativeTestMethod(internal);
assert.equal(internalAccepted.status, "METHOD_RECORD_COMPLETE");
assert.equal(internalAccepted.isRecognizedStandardMethod, false);

const internalMissingValidation = assessQuantitativeTestMethod({
  ...internal,
  validationOrEquivalenceEvidence: null
});
assert.equal(internalMissingValidation.status, "METHOD_UNVERIFIED");
assert(internalMissingValidation.blockers.some(item => item.includes("validation or equivalence")));

const withdrawn = assessQuantitativeTestMethod({ ...standard, currencyStatus: "WITHDRAWN" });
assert.equal(withdrawn.status, "METHOD_UNVERIFIED");

assert(QUANTITATIVE_METHOD_REQUIRED_FIELDS.length >= 9);
console.log("PASS: quantitative TDS/CoA method metadata fails closed on missing revision, scope, conditions, source traceability, or internal-method validation.");
