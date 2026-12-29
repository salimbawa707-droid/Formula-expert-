/**
 * Fail-closed validation for quantitative TDS / CoA test-method evidence.
 *
 * A verified method is not proof of supplier grade, lot assay, or finished-formula
 * conformity. Those remain separate evidence gates.
 */
export type MethodSourceKind = "RECOGNIZED_STANDARD" | "SUPPLIER_INTERNAL";
export type MethodCurrencyStatus = "CURRENT" | "WITHDRAWN" | "SUPERSEDED" | "UNKNOWN";
export type MethodScopeApplicability = "MATCHED" | "NOT_MATCHED" | "NOT_DEMONSTRATED";
export type QuantitativeMethodStatus = "METHOD_RECORD_COMPLETE" | "METHOD_UNVERIFIED" | "REFERENCE_ONLY";

export interface QuantitativeTestMethodEvidence {
  sourceKind: MethodSourceKind;
  issuingBody: string | null;
  standardFamily: string | null;
  standardIdentifier: string | null;
  editionYear: string | null;
  clauseOrMethodNumber: string | null;
  methodName: string | null;
  methodVersion: string | null;
  analyteScope: string | null;
  matrixScope: string | null;
  samplePreparation: string | null;
  concentrationBasis: string | null;
  units: string | null;
  criticalConditions: string | null;
  calculationReportingBasis: string | null;
  currencyStatus: MethodCurrencyStatus;
  scopeApplicability: MethodScopeApplicability;
  sourceEvidenceReference: string | null;
  currencyStatusEvidence: string | null;
  scopeApplicabilityEvidence: string | null;
  validationOrEquivalenceEvidence: string | null;
}

export interface QuantitativeMethodAssessment {
  status: QuantitativeMethodStatus;
  blockers: string[];
  methodLabel: string | null;
  isRecognizedStandardMethod: boolean;
}

const COMMON_REQUIRED: (keyof QuantitativeTestMethodEvidence)[] = [
  "issuingBody",
  "analyteScope",
  "matrixScope",
  "samplePreparation",
  "concentrationBasis",
  "units",
  "criticalConditions",
  "calculationReportingBasis",
  "sourceEvidenceReference",
  "currencyStatusEvidence",
  "scopeApplicabilityEvidence"
];

function present(value: string | null): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Checks record completeness only; it does not authenticate cited sources.
 * Separate AI dual-pass source review must confirm references and scope. Applicability is never inferred here.
 */
export function assessQuantitativeTestMethod(
  evidence: QuantitativeTestMethodEvidence
): QuantitativeMethodAssessment {
  const blockers: string[] = [];
  for (const field of COMMON_REQUIRED) {
    if (!present(evidence[field] as string | null)) blockers.push(`Missing ${field}`);
  }

  if (evidence.sourceKind === "RECOGNIZED_STANDARD") {
    if (!present(evidence.standardFamily)) blockers.push("Missing standard family");
    if (!present(evidence.standardIdentifier)) blockers.push("Missing exact standard identifier");
    if (!present(evidence.editionYear)) blockers.push("Missing standard edition/year");
    if (!present(evidence.clauseOrMethodNumber)) blockers.push("Missing clause or method number");
  } else {
    if (!present(evidence.methodName)) blockers.push("Missing supplier internal method name");
    if (!present(evidence.methodVersion)) blockers.push("Missing supplier internal method version");
    if (!present(evidence.validationOrEquivalenceEvidence)) {
      blockers.push("Missing internal-method validation or equivalence evidence");
    }
  }

  if (evidence.currencyStatus !== "CURRENT") {
    blockers.push(`Method currency is ${evidence.currencyStatus.toLowerCase()}`);
  }

  if (evidence.scopeApplicability === "NOT_MATCHED") {
    return {
      status: "REFERENCE_ONLY",
      blockers: [...blockers, "Method scope does not match the stated analyte/matrix"],
      methodLabel: present(evidence.standardIdentifier) ? evidence.standardIdentifier : evidence.methodName,
      isRecognizedStandardMethod: evidence.sourceKind === "RECOGNIZED_STANDARD"
    };
  }

  if (evidence.scopeApplicability === "NOT_DEMONSTRATED") {
    blockers.push("Analyte/matrix scope applicability is not demonstrated");
  }

  if (blockers.length > 0) {
    return {
      status: "METHOD_UNVERIFIED",
      blockers,
      methodLabel: present(evidence.standardIdentifier) ? evidence.standardIdentifier : evidence.methodName,
      isRecognizedStandardMethod: evidence.sourceKind === "RECOGNIZED_STANDARD"
    };
  }

  return {
    status: "METHOD_RECORD_COMPLETE",
    blockers: [],
    methodLabel: evidence.sourceKind === "RECOGNIZED_STANDARD"
      ? evidence.standardIdentifier
      : evidence.methodName,
    isRecognizedStandardMethod: evidence.sourceKind === "RECOGNIZED_STANDARD"
  };
}

/** These are method metadata requirements, not supplier-grade or lot-release evidence. */
export const QUANTITATIVE_METHOD_REQUIRED_FIELDS = [
  "issuing body",
  "standard identifier and edition/year (for a recognized standard method)",
  "clause or method number",
  "analyte and matrix scope",
  "sample preparation and concentration basis",
  "units and critical temperature/other conditions",
  "calculation and reporting basis",
  "current / withdrawn / superseded status",
  "evidence that the method scope applies to the tested material and matrix",
  "for supplier internal methods: method name/version and validation or equivalence evidence"
] as const;
