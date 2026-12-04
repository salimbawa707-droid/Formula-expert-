/**
 * ============================================================================
 * PHASE 5B-2 — MATHEMATICALLY BOUNDED NEUTRALIZATION & MASS-BASIS ENGINE
 * ============================================================================
 * Pure, fail-closed, unit-explicit interval engine for strong-acid / strong-base
 * primary stoichiometric neutralization with strict mass-basis validation,
 * evidence provenance governance, and excluded-chemistry isolation.
 *
 * AUTHORITATIVE BOUNDARIES:
 * - Does NOT replace PHEngineV2 as the aqueous thermodynamic equilibrium solver.
 * - Does NOT fabricate missing assays, molecular weights, supplier COAs, or
 *   mass balances.
 * - Commercial LABSA (multi-isomer technical acid slurry with free H2SO4) is
 *   blocked from pure single-molecule MW (326.49 g/mol) assumptions unless a
 *   validated composition or capacity/acid-value model with traceable evidence
 *   is explicitly supplied.
 * - Sampled scenarios are never represented as guaranteed mathematical bounds.
 * - `releaseEligible` is always `false`.
 * ============================================================================
 */

export const PHASE_5B2_UNITS = {
  molecularWeight: 'g/mol',
  reactiveFunctionality: 'eq/mol',
  equivalentWeight: 'g/eq',
  mass: 'kg',
  assayFraction: 'dimensionless (kg_active / kg_raw, [0, 1])',
  equivalentsPerKg: 'eq/kg',
  batchEquivalents: 'eq/batch',
  neutralizationFraction: 'dimensionless ([0, 1])',
  waterGenerated: 'g/batch',
  acidValue: 'mg KOH/g',
  titrationCapacity: 'meq/g (= eq/kg)',
} as const;

export const PHASE_5B2_STOICHIOMETRIC_EPSILON_EQ = 1e-6;
export const PHASE_5B2_DENOMINATOR_EPSILON_EQ = 1e-9;
export const PHASE_5B2_STOICHIOMETRIC_RELATIVE_TOLERANCE = 1e-4;
export const PHASE_5B2_WATER_MW_G_PER_MOL = 18.015;
export const PHASE_5B2_KOH_MW_G_PER_MOL = 56.1056;

export interface BatchMassTolerance {
  relativeTolerance: number;
  absoluteToleranceKg: number;
}

export const PHASE_5B2_DEFAULT_BATCH_MASS_TOLERANCE: BatchMassTolerance = {
  relativeTolerance: 5e-4, // 0.05% relative (0.05 kg per 100 kg batch)
  absoluteToleranceKg: 1e-4,
};

export type EvidenceProvenanceClass =
  | 'LOT_COA'
  | 'SUPPLIER_TDS'
  | 'SUPPLIER_DECLARATION'
  | 'PUBLISHED_REFERENCE'
  | 'LABORATORY_MEASUREMENT'
  | 'ENGINEERING_ESTIMATE'
  | 'AI_REVIEWED_UNVERIFIED'
  | 'CATALOG_DEFAULT'
  | 'USER_ENTERED'
  | 'NAME_PARSED_ESTIMATE'
  | 'UNKNOWN';

export interface ProvenanceClaim {
  provenanceClass: EvidenceProvenanceClass;
  evidenceId?: string;
  sourceRef?: string;
  documentReference?: string;
  uncertaintyNote?: string;
  reviewStatus?: string;
  isPureReferenceChemical?: boolean;
}

export interface ProvenanceValidationResult {
  validForPreliminaryBoundedCalc: boolean;
  isSourceVerified: boolean;
  isSupplierLotVerified: boolean;
  isSupplierSpecified: boolean;
  provenanceClass: EvidenceProvenanceClass;
  normalizedSourceRef?: string;
  errors: string[];
  warnings: string[];
}

export interface IntervalValue {
  lower: number;
  upper: number;
  nominal: number | null;
  unit: string;
}

export type MassBasisKind = 'RAW_KG' | 'WEIGHT_KG' | 'PERCENTAGE';

export interface StrictIngredientMassResult {
  valid: boolean;
  basisUsed: MassBasisKind | null;
  massNominalKg: number | null;
  massLowerKg: number | null;
  massUpperKg: number | null;
  errors: string[];
}

export type NeutralizationOutcomeClass =
  | 'UNDER_NEUTRALIZED'
  | 'FULLY_NEUTRALIZED'
  | 'BASE_EXCESS';

export type BoundedNeutralizationStatus =
  | 'INVALID_INPUT'
  | 'INSUFFICIENT_DATA'
  | 'BLOCKED_EXCLUDED_CHEMISTRY'
  | 'BLOCKED_INCOMPLETE_MASS_BALANCE'
  | 'SCOPED_SUBSYSTEM_ONLY'
  | 'NO_REACTION'
  | 'UNDER_NEUTRALIZED'
  | 'FULLY_NEUTRALIZED'
  | 'BASE_EXCESS'
  | 'AMBIGUOUS_REACTION_SYSTEM';

export type AccountingScope =
  | 'FULL_FORMULA_BALANCE'
  | 'PRIMARY_REACTANT_SUBSYSTEM_ONLY'
  | 'INCOMPLETE_FORMULA_MASS_BALANCE'
  | 'INVALID_MASS_INPUT';

export type ExcludedChemistryCategory =
  | 'WEAK_ACID'
  | 'POLYPROTIC_SYSTEM'
  | 'CONJUGATE_BASE_OR_BUFFER'
  | 'CARBONATE_OR_SILICATE_BUILDER'
  | 'WEAK_AMINE_BASE'
  | 'CHELATOR_OR_PHOSPHONATE'
  | 'BLOCKED_COMMERCIAL_LABSA'
  | 'UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY';

export interface ExcludedChemistryEntry {
  ingredientId: string;
  name: string;
  massKg: number | null;
  category: ExcludedChemistryCategory;
  reason: string;
}

export interface BoundedReactantInput {
  id: string;
  name: string;
  role: 'PRIMARY_ACID' | 'PRIMARY_BASE';
  massKg: {
    nominal: number | null;
    lower: number;
    upper: number;
  };
  /**
   * Quantitative capacity model:
   * - 'PURE_OR_EXPLICIT_EW': n_eq = (m_kg * 1000 * assayFraction) / equivalentWeightGPerEq
   * - 'ACID_VALUE_MG_KOH_G': n_eq = m_kg * (acidValueMgKOHg / 56.1056)
   * - 'TITRATION_CAPACITY_MEQ_G': n_eq = m_kg * titrationCapacityMeqG
   */
  capacityModel:
    | {
        kind: 'PURE_OR_EXPLICIT_EW';
        assayFraction: {
          nominal: number | null;
          lower: number;
          upper: number;
        };
        equivalentWeightGPerEq: {
          nominal: number | null;
          lower: number;
          upper: number;
        };
        molecularWeightGPerMol?: number;
        reactiveFunctionalityEqPerMol?: number;
      }
    | {
        kind: 'ACID_VALUE_MG_KOH_G';
        acidValueMgKOHg: {
          nominal: number | null;
          lower: number;
          upper: number;
        };
      }
    | {
        kind: 'TITRATION_CAPACITY_MEQ_G';
        titrationCapacityMeqG: {
          nominal: number | null;
          lower: number;
          upper: number;
        };
      };
  provenance: ProvenanceClaim;
  isCommercialLabsa?: boolean;
  hasValidatedLabsaCapacityModel?: boolean;
  /** Must explicitly confirm independent uncertainties for multiplicative [m] * [a] / [EW]. */
  assumeIndependentIntervals?: boolean;
  evidenceIndicatesCorrelatedVariation?: boolean;
}

export interface BoundedReactantEquivalentsSummary {
  id: string;
  name: string;
  role: 'PRIMARY_ACID' | 'PRIMARY_BASE';
  capacityModelUsed: string;
  equivalentsIntervalEq: IntervalValue;
  provenance: ProvenanceValidationResult;
  independenceAssumptionDocumented: boolean;
}

export interface IntervalNeutralizationArithmeticResult {
  valid: boolean;
  status:
    | 'INVALID_INPUT'
    | 'NO_REACTION'
    | 'UNDER_NEUTRALIZED'
    | 'FULLY_NEUTRALIZED'
    | 'BASE_EXCESS'
    | 'AMBIGUOUS_REACTION_SYSTEM';
  possibleOutcomes: NeutralizationOutcomeClass[];
  possibleLimitingReagents: Array<'ACID' | 'BASE' | 'STOICHIOMETRIC_EQUIVALENCE'>;
  acidEquivalentsEq: IntervalValue | null;
  baseEquivalentsEq: IntervalValue | null;
  extentEquivalentsEq: IntervalValue | null;
  residualAcidEquivalentsEq: IntervalValue | null;
  residualBaseEquivalentsEq: IntervalValue | null;
  waterGeneratedGrams: IntervalValue | null;
  neutralizationFraction: IntervalValue | null;
  neutralizationFractionStatus:
    | 'COMPUTED'
    | 'UNDEFINED_ZERO_ACID_DENOMINATOR'
    | 'UNDEFINED_NEAR_ZERO_ACID_LOWER_BOUND'
    | 'NO_ACID_OR_BASE_REACTANTS'
    | 'INVALID_INPUT';
  errors: string[];
  warnings: string[];
}

export interface BoundedNeutralizationReport {
  status: BoundedNeutralizationStatus;
  formulaClassificationStatus:
    | 'BLOCKED_EXCLUDED_CHEMISTRY'
    | 'BLOCKED_INCOMPLETE_MASS_BALANCE'
    | 'INSUFFICIENT_DATA'
    | 'INVALID_INPUT'
    | 'NO_REACTION'
    | 'UNDER_NEUTRALIZED'
    | 'FULLY_NEUTRALIZED'
    | 'BASE_EXCESS'
    | 'AMBIGUOUS_REACTION_SYSTEM';
  formulaNeutralizationStatus: NeutralizationOutcomeClass | 'AMBIGUOUS_REACTION_SYSTEM' | 'NO_REACTION' | null;
  formulaLevelClassificationBlocked: boolean;
  accountingScope: AccountingScope;
  massBalanced: boolean;
  declaredBatchSizeKg: number | null;
  totalFormulaMassKg: number | null;
  massBalanceToleranceKg: number | null;
  massBalanceDiscrepancyKg: number | null;
  units: typeof PHASE_5B2_UNITS;
  reactants: BoundedReactantEquivalentsSummary[];
  excludedChemistry: ExcludedChemistryEntry[];
  inertOrSolventIngredients: Array<{ id: string; name: string; massKg: number }>;
  arithmetic: IntervalNeutralizationArithmeticResult | null;
  scopedSubsystem: {
    scope: 'STRONG_ACID_STRONG_BASE_SUBSYSTEM_ONLY';
    available: boolean;
    status: IntervalNeutralizationArithmeticResult['status'] | 'INSUFFICIENT_DATA' | 'INVALID_INPUT';
    arithmetic: IntervalNeutralizationArithmeticResult | null;
    excludesOtherChemistry: boolean;
    excludedChemistryCount: number;
  };
  authoritativeEquilibriumAuthority: 'PHEngineV2';
  missingInputs: string[];
  errors: string[];
  warnings: string[];
  assumptions: string[];
  limitations: string[];
  releaseEligible: false;
}

const SYNTHETIC_REFERENCE_PATTERNS = [
  /^registry:/i,
  /^synthetic:/i,
  /^generated:/i,
  /^mock:/i,
  /^placeholder/i,
  /^auto[-_]?generated/i,
  /^fabricated/i,
];

export function isSyntheticEvidenceReference(value: string | undefined | null): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return SYNTHETIC_REFERENCE_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function validateEvidenceProvenance(claim: ProvenanceClaim | null | undefined): ProvenanceValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!claim || claim.provenanceClass === 'UNKNOWN') {
    return {
      validForPreliminaryBoundedCalc: false,
      isSourceVerified: false,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: 'UNKNOWN',
      errors: ['PROVENANCE_UNKNOWN: Missing verifiable assay or capacity provenance.'],
      warnings,
    };
  }

  const rawRef = claim.evidenceId?.trim() || claim.sourceRef?.trim() || claim.documentReference?.trim() || '';

  if (
    isSyntheticEvidenceReference(claim.evidenceId) ||
    isSyntheticEvidenceReference(claim.sourceRef) ||
    isSyntheticEvidenceReference(claim.documentReference)
  ) {
    errors.push(
      `SYNTHETIC_EVIDENCE_REFERENCE_REJECTED: "${rawRef}" is a synthetic/generated identifier and is not admissible supplier or scientific evidence.`
    );
  }

  if (claim.reviewStatus === 'AI_REVIEWED_NOT_SOURCE_VERIFIED' || claim.provenanceClass === 'AI_REVIEWED_UNVERIFIED') {
    errors.push(
      'AI_REVIEWED_METADATA_NOT_QUANTITATIVE_EVIDENCE: AI-reviewed metadata is not source-verified and cannot unlock quantitative neutralization bounds.'
    );
    return {
      validForPreliminaryBoundedCalc: false,
      isSourceVerified: false,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: 'AI_REVIEWED_UNVERIFIED',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'CATALOG_DEFAULT' || claim.provenanceClass === 'NAME_PARSED_ESTIMATE') {
    errors.push(
      `${claim.provenanceClass}_INSUFFICIENT_FOR_BOUNDED_NEUTRALIZATION: Unverified catalog defaults or name-parsed percentages cannot establish quantitative neutralization bounds.`
    );
    return {
      validForPreliminaryBoundedCalc: false,
      isSourceVerified: false,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: claim.provenanceClass,
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'LOT_COA') {
    if (!rawRef) {
      errors.push('LOT_COA_MISSING_EVIDENCE_REFERENCE: Lot-specific CoA requires a traceable evidenceId or documentReference.');
    }
    const combinedDoc = `${claim.evidenceId ?? ''} ${claim.documentReference ?? ''} ${claim.sourceRef ?? ''}`;
    if (/\bTDS\b/i.test(combinedDoc) && !/\bCOA\b/i.test(combinedDoc)) {
      errors.push('TDS_CANNOT_BE_LABELED_AS_LOT_COA: A technical data sheet (TDS) reference cannot be classified as a lot-specific CoA.');
    }
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: errors.length === 0,
      isSupplierLotVerified: errors.length === 0,
      isSupplierSpecified: errors.length === 0,
      provenanceClass: 'LOT_COA',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'SUPPLIER_TDS') {
    if (!rawRef) {
      errors.push('SUPPLIER_TDS_MISSING_EVIDENCE_REFERENCE: Supplier TDS claims require a traceable evidenceId or documentReference.');
    }
    warnings.push('SUPPLIER_TDS_NOT_LOT_COA: Supplier TDS reflects typical/specification grade bounds, not lot-specific CoA verification.');
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: errors.length === 0,
      isSupplierLotVerified: false,
      isSupplierSpecified: errors.length === 0,
      provenanceClass: 'SUPPLIER_TDS',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'SUPPLIER_DECLARATION') {
    if (!rawRef) {
      errors.push('SUPPLIER_DECLARATION_MISSING_REFERENCE: Supplier declaration requires a traceable declaration reference.');
    }
    warnings.push('SUPPLIER_DECLARATION_ONLY: Supplier declaration is not a lot CoA or accredited laboratory titration.');
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: false,
      isSupplierLotVerified: false,
      isSupplierSpecified: errors.length === 0,
      provenanceClass: 'SUPPLIER_DECLARATION',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'LABORATORY_MEASUREMENT') {
    if (!rawRef) {
      errors.push('LAB_MEASUREMENT_MISSING_REFERENCE: Laboratory measurement requires a traceable measurement record reference.');
    }
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: errors.length === 0,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: 'LABORATORY_MEASUREMENT',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'PUBLISHED_REFERENCE') {
    if (!rawRef) {
      errors.push('PUBLISHED_REFERENCE_MISSING_CITATION: Published literature/handbook reference requires a traceable citation/sourceRef.');
    }
    if (claim.isPureReferenceChemical === false) {
      warnings.push('PUBLISHED_REFERENCE_ON_NON_PURE_MATERIAL: Handbook constants do not replace lot-specific commercial grade assay.');
    }
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: errors.length === 0,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: 'PUBLISHED_REFERENCE',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  if (claim.provenanceClass === 'ENGINEERING_ESTIMATE') {
    if (!claim.uncertaintyNote?.trim()) {
      errors.push('ENGINEERING_ESTIMATE_MISSING_UNCERTAINTY_NOTE: Engineering estimates require an explicit uncertaintyNote.');
    }
    warnings.push('ENGINEERING_ESTIMATE_SCENARIO: Interval reflects engineering sensitivity bounds, not supplier or laboratory verification.');
    return {
      validForPreliminaryBoundedCalc: errors.length === 0,
      isSourceVerified: false,
      isSupplierLotVerified: false,
      isSupplierSpecified: false,
      provenanceClass: 'ENGINEERING_ESTIMATE',
      normalizedSourceRef: rawRef || undefined,
      errors,
      warnings,
    };
  }

  // USER_ENTERED
  warnings.push('USER_ENTERED_UNVERIFIED: User-entered values represent unverified assumptions until backed by lot CoA, TDS, or lab titration.');
  return {
    validForPreliminaryBoundedCalc: errors.length === 0,
    isSourceVerified: false,
    isSupplierLotVerified: false,
    isSupplierSpecified: false,
    provenanceClass: 'USER_ENTERED',
    normalizedSourceRef: rawRef || undefined,
    errors,
    warnings,
  };
}

function parseStrictFiniteNumber(raw: unknown): { present: boolean; valid: boolean; value: number } {
  if (raw === undefined) {
    return { present: false, valid: true, value: Number.NaN };
  }
  if (raw === null) {
    return { present: true, valid: false, value: Number.NaN };
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    return { present: true, valid: false, value: Number.NaN };
  }
  if (typeof raw === 'boolean') {
    return { present: true, valid: false, value: Number.NaN };
  }
  const parsed = Number(raw);
  return { present: true, valid: Number.isFinite(parsed), value: parsed };
}

/**
 * Strictly validates mass-basis inputs for a single formulation ingredient.
 * Rejects simultaneous rawKg, weightKg, and percentage representations, as well
 * as negative, non-finite, empty, missing, or out-of-range values.
 */
export function resolveStrictIngredientMassKg(
  ingredient: Record<string, any>,
  declaredBatchSizeKg: number,
  label: string
): StrictIngredientMassResult {
  const errors: string[] = [];

  if (!Number.isFinite(declaredBatchSizeKg) || declaredBatchSizeKg <= 0) {
    return {
      valid: false,
      basisUsed: null,
      massNominalKg: null,
      massLowerKg: null,
      massUpperKg: null,
      errors: [`${label}: declaredBatchSizeKg must be a finite number strictly greater than zero.`],
    };
  }

  if (!ingredient || typeof ingredient !== 'object') {
    return {
      valid: false,
      basisUsed: null,
      massNominalKg: null,
      massLowerKg: null,
      massUpperKg: null,
      errors: [`${label}: ingredient record is missing.`],
    };
  }

  const rawKgField = parseStrictFiniteNumber(ingredient.rawKg);
  const weightKgField = parseStrictFiniteNumber(ingredient.weightKg);

  const pctKeys = ['percentage', 'percent', 'percentageInFormula', 'rawPercent'] as const;
  const presentPctEntries = pctKeys
    .filter((k) => ingredient[k] !== undefined)
    .map((k) => ({ key: k, parsed: parseStrictFiniteNumber(ingredient[k]) }));

  if (rawKgField.present && (!rawKgField.valid || rawKgField.value < 0)) {
    errors.push(`${label}: rawKg must be a finite number >= 0.`);
  }
  if (weightKgField.present && (!weightKgField.valid || weightKgField.value < 0)) {
    errors.push(`${label}: weightKg must be a finite number >= 0.`);
  }
  for (const entry of presentPctEntries) {
    if (!entry.parsed.valid || entry.parsed.value < 0 || entry.parsed.value > 100) {
      errors.push(`${label}: ${entry.key} must be a finite number between 0 and 100.`);
    }
  }

  const activeRepresentationCategories: MassBasisKind[] = [];
  if (rawKgField.present) activeRepresentationCategories.push('RAW_KG');
  if (weightKgField.present) activeRepresentationCategories.push('WEIGHT_KG');
  if (presentPctEntries.length > 0) activeRepresentationCategories.push('PERCENTAGE');

  if (activeRepresentationCategories.length === 0) {
    errors.push(`${label}: missing mass representation (supply exactly one of rawKg, weightKg, or percentage/rawPercent).`);
  } else if (activeRepresentationCategories.length > 1) {
    errors.push(
      `${label}: conflicting simultaneous mass representations (${activeRepresentationCategories.join(' + ')}); supply exactly one mass basis.`
    );
  }

  if (presentPctEntries.length > 1) {
    errors.push(
      `${label}: multiple percentage fields provided simultaneously (${presentPctEntries.map((e) => e.key).join(', ')}); supply only one.`
    );
  }

  if (errors.length > 0) {
    return {
      valid: false,
      basisUsed: null,
      massNominalKg: null,
      massLowerKg: null,
      massUpperKg: null,
      errors,
    };
  }

  const basisUsed = activeRepresentationCategories[0];
  let nominalKg: number;
  if (basisUsed === 'RAW_KG') {
    nominalKg = rawKgField.value;
  } else if (basisUsed === 'WEIGHT_KG') {
    nominalKg = weightKgField.value;
  } else {
    nominalKg = (presentPctEntries[0].parsed.value / 100) * declaredBatchSizeKg;
  }

  // Optional mass uncertainty bounds
  let lowerKg = nominalKg;
  let upperKg = nominalKg;

  const hasKgBounds = ingredient.massLowerKg !== undefined || ingredient.massUpperKg !== undefined;
  const hasPctBounds = ingredient.rawPercentLower !== undefined || ingredient.rawPercentUpper !== undefined;

  if (hasKgBounds && hasPctBounds) {
    errors.push(`${label}: conflicting kg and percentage mass uncertainty bounds.`);
  } else if (hasKgBounds) {
    if (basisUsed === 'PERCENTAGE') {
      errors.push(`${label}: kg uncertainty bounds cannot be mixed with percentage nominal basis.`);
    } else {
      const l = ingredient.massLowerKg !== undefined ? parseStrictFiniteNumber(ingredient.massLowerKg) : { present: true, valid: true, value: nominalKg };
      const u = ingredient.massUpperKg !== undefined ? parseStrictFiniteNumber(ingredient.massUpperKg) : { present: true, valid: true, value: nominalKg };
      if (!l.valid || !u.valid || l.value < 0 || u.value < 0) {
        errors.push(`${label}: mass uncertainty bounds must be finite numbers >= 0.`);
      } else if (l.value > u.value || nominalKg < l.value || nominalKg > u.value) {
        errors.push(`${label}: invalid mass interval (require 0 <= lower <= nominal <= upper).`);
      } else {
        lowerKg = l.value;
        upperKg = u.value;
      }
    }
  } else if (hasPctBounds) {
    if (basisUsed !== 'PERCENTAGE') {
      errors.push(`${label}: percentage uncertainty bounds cannot be mixed with kg nominal basis.`);
    } else {
      const pctNom = presentPctEntries[0].parsed.value;
      const l = ingredient.rawPercentLower !== undefined ? parseStrictFiniteNumber(ingredient.rawPercentLower) : { present: true, valid: true, value: pctNom };
      const u = ingredient.rawPercentUpper !== undefined ? parseStrictFiniteNumber(ingredient.rawPercentUpper) : { present: true, valid: true, value: pctNom };
      if (!l.valid || !u.valid || l.value < 0 || u.value > 100) {
        errors.push(`${label}: percentage uncertainty bounds must be finite numbers in [0, 100].`);
      } else if (l.value > u.value || pctNom < l.value || pctNom > u.value) {
        errors.push(`${label}: invalid percentage interval (require 0 <= lower <= nominal <= upper <= 100).`);
      } else {
        lowerKg = (l.value / 100) * declaredBatchSizeKg;
        upperKg = (u.value / 100) * declaredBatchSizeKg;
      }
    }
  }

  if (errors.length > 0) {
    return {
      valid: false,
      basisUsed: null,
      massNominalKg: null,
      massLowerKg: null,
      massUpperKg: null,
      errors,
    };
  }

  return {
    valid: true,
    basisUsed,
    massNominalKg: nominalKg,
    massLowerKg: lowerKg,
    massUpperKg: upperKg,
    errors: [],
  };
}

/**
 * Computes Equivalent Weight:
 *   EW (g/eq) = MW (g/mol) / z (eq/mol)
 */
export function calculateEquivalentWeightGPerEq(
  molecularWeightGPerMol: number,
  reactiveFunctionalityEqPerMol: number
): { valid: boolean; equivalentWeightGPerEq: number | null; unit: 'g/eq'; error?: string } {
  if (!Number.isFinite(molecularWeightGPerMol) || molecularWeightGPerMol <= 0) {
    return {
      valid: false,
      equivalentWeightGPerEq: null,
      unit: 'g/eq',
      error: `Invalid molecularWeightGPerMol (${molecularWeightGPerMol}): must be finite and > 0.`,
    };
  }
  if (!Number.isFinite(reactiveFunctionalityEqPerMol) || reactiveFunctionalityEqPerMol <= 0) {
    return {
      valid: false,
      equivalentWeightGPerEq: null,
      unit: 'g/eq',
      error: `Invalid reactiveFunctionalityEqPerMol (${reactiveFunctionalityEqPerMol}): must be finite and > 0.`,
    };
  }
  return {
    valid: true,
    equivalentWeightGPerEq: molecularWeightGPerMol / reactiveFunctionalityEqPerMol,
    unit: 'g/eq',
  };
}

/**
 * Positive-domain interval calculation for batch reactive equivalents:
 *
 *   n_eq = (mass_kg * 1000 * assay_fraction) / EW
 *   n_eq_lower = (mass_lower * 1000 * assay_lower) / EW_upper
 *   n_eq_upper = (mass_upper * 1000 * assay_upper) / EW_lower
 *
 * Strictly enforces positive/finite/non-crossed bounds and documented
 * independence assumptions.
 */
export function calculateBoundedReactiveEquivalentsFromMW(params: {
  massKg: { nominal: number | null; lower: number; upper: number };
  assayFraction: { nominal: number | null; lower: number; upper: number };
  equivalentWeightGPerEq: { nominal: number | null; lower: number; upper: number };
  assumeIndependentIntervals?: boolean;
  evidenceIndicatesCorrelatedVariation?: boolean;
}): { valid: boolean; interval: IntervalValue | null; errors: string[]; assumptions: string[] } {
  const errors: string[] = [];
  const assumptions: string[] = [];

  if (params.evidenceIndicatesCorrelatedVariation) {
    errors.push(
      'CORRELATED_UNCERTAINTY_VIOLATION: Evidence indicates correlated assay/equivalent-weight variation; independent product-interval propagation is invalid. Supply directly measured titration capacity (meq/g) or acid value bounds instead.'
    );
  }
  if (params.assumeIndependentIntervals === false) {
    errors.push(
      'INDEPENDENCE_ASSUMPTION_NOT_SATISFIED: Interval propagation requires independent bounded variation across mass, assay, and equivalent weight.'
    );
  }

  const { massKg, assayFraction, equivalentWeightGPerEq } = params;

  if (!Number.isFinite(massKg.lower) || !Number.isFinite(massKg.upper) || massKg.lower < 0 || massKg.lower > massKg.upper) {
    errors.push(`Invalid mass interval [${massKg.lower}, ${massKg.upper}] kg.`);
  }
  if (
    massKg.nominal !== null &&
    (!Number.isFinite(massKg.nominal) || massKg.nominal < massKg.lower || massKg.nominal > massKg.upper)
  ) {
    errors.push(`Nominal mass (${massKg.nominal} kg) must be finite and within [${massKg.lower}, ${massKg.upper}].`);
  }

  if (
    !Number.isFinite(assayFraction.lower) ||
    !Number.isFinite(assayFraction.upper) ||
    assayFraction.lower < 0 ||
    assayFraction.upper > 1 ||
    assayFraction.lower > assayFraction.upper
  ) {
    errors.push(`Invalid assay fraction interval [${assayFraction.lower}, ${assayFraction.upper}].`);
  }
  if (
    assayFraction.nominal !== null &&
    (!Number.isFinite(assayFraction.nominal) ||
      assayFraction.nominal < assayFraction.lower ||
      assayFraction.nominal > assayFraction.upper)
  ) {
    errors.push(
      `Nominal assay fraction (${assayFraction.nominal}) must be finite and within [${assayFraction.lower}, ${assayFraction.upper}].`
    );
  }

  if (
    !Number.isFinite(equivalentWeightGPerEq.lower) ||
    !Number.isFinite(equivalentWeightGPerEq.upper) ||
    equivalentWeightGPerEq.lower <= 0 ||
    equivalentWeightGPerEq.lower > equivalentWeightGPerEq.upper
  ) {
    errors.push(
      `Invalid equivalent weight interval [${equivalentWeightGPerEq.lower}, ${equivalentWeightGPerEq.upper}] g/eq (must be strictly positive and non-crossed).`
    );
  }
  if (
    equivalentWeightGPerEq.nominal !== null &&
    (!Number.isFinite(equivalentWeightGPerEq.nominal) ||
      equivalentWeightGPerEq.nominal < equivalentWeightGPerEq.lower ||
      equivalentWeightGPerEq.nominal > equivalentWeightGPerEq.upper)
  ) {
    errors.push(
      `Nominal equivalent weight (${equivalentWeightGPerEq.nominal} g/eq) must lie within [${equivalentWeightGPerEq.lower}, ${equivalentWeightGPerEq.upper}].`
    );
  }

  if (errors.length > 0) {
    return { valid: false, interval: null, errors, assumptions };
  }

  const lower = (massKg.lower * 1000 * assayFraction.lower) / equivalentWeightGPerEq.upper;
  const upper = (massKg.upper * 1000 * assayFraction.upper) / equivalentWeightGPerEq.lower;
  const nominal =
    massKg.nominal !== null && assayFraction.nominal !== null && equivalentWeightGPerEq.nominal !== null
      ? (massKg.nominal * 1000 * assayFraction.nominal) / equivalentWeightGPerEq.nominal
      : null;

  assumptions.push(
    'Independent positive-domain interval propagation: n_eq_lower = (mass_lower * 1000 * assay_lower) / EW_upper; n_eq_upper = (mass_upper * 1000 * assay_upper) / EW_lower.'
  );

  return {
    valid: true,
    interval: {
      lower,
      upper,
      nominal,
      unit: PHASE_5B2_UNITS.batchEquivalents,
    },
    errors: [],
    assumptions,
  };
}

/**
 * Exact closed-form positive-domain interval neutralization arithmetic over:
 *   A = [aL, aU], B = [bL, bU] (unit: eq/batch)
 *
 * Exact mathematical bounds:
 *   extent = [min(aL, bL), min(aU, bU)]
 *   residualAcid = [max(aL - bU, 0), max(aU - bL, 0)]
 *   residualBase = [max(bL - aU, 0), max(bU - aL, 0)]
 *   neutralizationFraction = [min(bL / aU, 1), min(bU / aL, 1)]  (strictly requires aL > epsilon)
 */
export function computeIntervalNeutralizationArithmetic(
  acidInterval: { lower: number; upper: number; nominal?: number | null },
  baseInterval: { lower: number; upper: number; nominal?: number | null },
  options: {
    relativeTolerance?: number;
    stoichiometricEpsilonEq?: number;
    denominatorEpsilonEq?: number;
  } = {}
): IntervalNeutralizationArithmeticResult {
  const relTol = options.relativeTolerance ?? PHASE_5B2_STOICHIOMETRIC_RELATIVE_TOLERANCE;
  const epsEq = options.stoichiometricEpsilonEq ?? PHASE_5B2_STOICHIOMETRIC_EPSILON_EQ;
  const denomEps = options.denominatorEpsilonEq ?? PHASE_5B2_DENOMINATOR_EPSILON_EQ;
  const errors: string[] = [];
  const warnings: string[] = [];

  const aL = acidInterval.lower;
  const aU = acidInterval.upper;
  const aNom = acidInterval.nominal ?? null;
  const bL = baseInterval.lower;
  const bU = baseInterval.upper;
  const bNom = baseInterval.nominal ?? null;

  if (!Number.isFinite(aL) || !Number.isFinite(aU) || aL < 0 || aL > aU) {
    errors.push(`Invalid acid equivalents interval [${aL}, ${aU}] eq/batch.`);
  }
  if (aNom !== null && (!Number.isFinite(aNom) || aNom < aL || aNom > aU)) {
    errors.push(`Nominal acid equivalents (${aNom}) must lie within [${aL}, ${aU}].`);
  }
  if (!Number.isFinite(bL) || !Number.isFinite(bU) || bL < 0 || bL > bU) {
    errors.push(`Invalid base equivalents interval [${bL}, ${bU}] eq/batch.`);
  }
  if (bNom !== null && (!Number.isFinite(bNom) || bNom < bL || bNom > bU)) {
    errors.push(`Nominal base equivalents (${bNom}) must lie within [${bL}, ${bU}].`);
  }
  if (!Number.isFinite(relTol) || relTol < 0 || relTol >= 1) {
    errors.push(`Invalid relativeTolerance (${relTol}): must satisfy 0 <= relTol < 1.`);
  }

  if (errors.length > 0) {
    return {
      valid: false,
      status: 'INVALID_INPUT',
      possibleOutcomes: [],
      possibleLimitingReagents: [],
      acidEquivalentsEq: null,
      baseEquivalentsEq: null,
      extentEquivalentsEq: null,
      residualAcidEquivalentsEq: null,
      residualBaseEquivalentsEq: null,
      waterGeneratedGrams: null,
      neutralizationFraction: null,
      neutralizationFractionStatus: 'INVALID_INPUT',
      errors,
      warnings,
    };
  }

  const acidEquivalentsEq: IntervalValue = {
    lower: aL,
    upper: aU,
    nominal: aNom,
    unit: PHASE_5B2_UNITS.batchEquivalents,
  };
  const baseEquivalentsEq: IntervalValue = {
    lower: bL,
    upper: bU,
    nominal: bNom,
    unit: PHASE_5B2_UNITS.batchEquivalents,
  };

  if (aU <= epsEq && bU <= epsEq) {
    return {
      valid: true,
      status: 'NO_REACTION',
      possibleOutcomes: [],
      possibleLimitingReagents: [],
      acidEquivalentsEq,
      baseEquivalentsEq,
      extentEquivalentsEq: { lower: 0, upper: 0, nominal: 0, unit: PHASE_5B2_UNITS.batchEquivalents },
      residualAcidEquivalentsEq: { lower: aL, upper: aU, nominal: aNom, unit: PHASE_5B2_UNITS.batchEquivalents },
      residualBaseEquivalentsEq: { lower: bL, upper: bU, nominal: bNom, unit: PHASE_5B2_UNITS.batchEquivalents },
      waterGeneratedGrams: { lower: 0, upper: 0, nominal: 0, unit: PHASE_5B2_UNITS.waterGenerated },
      neutralizationFraction: null,
      neutralizationFractionStatus: 'NO_ACID_OR_BASE_REACTANTS',
      errors: [],
      warnings: ['No active strong-acid or strong-base equivalents exceed stoichiometric noise threshold.'],
    };
  }

  const extentLower = Math.min(aL, bL);
  const extentUpper = Math.min(aU, bU);
  const extentNominal = aNom !== null && bNom !== null ? Math.min(aNom, bNom) : null;
  const extentEquivalentsEq: IntervalValue = {
    lower: extentLower,
    upper: extentUpper,
    nominal: extentNominal,
    unit: PHASE_5B2_UNITS.batchEquivalents,
  };

  const resAcidLower = Math.max(aL - bU, 0);
  const resAcidUpper = Math.max(aU - bL, 0);
  const resAcidNominal = aNom !== null && bNom !== null ? Math.max(aNom - bNom, 0) : null;
  const residualAcidEquivalentsEq: IntervalValue = {
    lower: resAcidLower,
    upper: resAcidUpper,
    nominal: resAcidNominal,
    unit: PHASE_5B2_UNITS.batchEquivalents,
  };

  const resBaseLower = Math.max(bL - aU, 0);
  const resBaseUpper = Math.max(bU - aL, 0);
  const resBaseNominal = aNom !== null && bNom !== null ? Math.max(bNom - aNom, 0) : null;
  const residualBaseEquivalentsEq: IntervalValue = {
    lower: resBaseLower,
    upper: resBaseUpper,
    nominal: resBaseNominal,
    unit: PHASE_5B2_UNITS.batchEquivalents,
  };

  const waterGeneratedGrams: IntervalValue = {
    lower: extentLower * PHASE_5B2_WATER_MW_G_PER_MOL,
    upper: extentUpper * PHASE_5B2_WATER_MW_G_PER_MOL,
    nominal: extentNominal !== null ? extentNominal * PHASE_5B2_WATER_MW_G_PER_MOL : null,
    unit: PHASE_5B2_UNITS.waterGenerated,
  };

  // Neutralization fraction requires strictly positive non-singular acid denominator (aL > denomEps)
  let neutralizationFraction: IntervalValue | null = null;
  let neutralizationFractionStatus: IntervalNeutralizationArithmeticResult['neutralizationFractionStatus'] = 'COMPUTED';

  if (aU <= denomEps) {
    neutralizationFractionStatus = 'UNDEFINED_ZERO_ACID_DENOMINATOR';
    warnings.push('Neutralization fraction is undefined because acid equivalents upper bound is zero/near-zero.');
  } else if (aL <= denomEps) {
    neutralizationFractionStatus = 'UNDEFINED_NEAR_ZERO_ACID_LOWER_BOUND';
    warnings.push(
      `Neutralization fraction interval withheld because lower bound on acid equivalents (aL=${aL} eq) can reach zero/near-zero (<= ${denomEps} eq).`
    );
  } else {
    const fLower = Math.min(bL / aU, 1);
    const fUpper = Math.min(bU / aL, 1);
    const fNominal = aNom !== null && bNom !== null ? Math.min(bNom / aNom, 1) : null;
    neutralizationFraction = {
      lower: Math.max(0, fLower),
      upper: Math.max(0, Math.min(1, fUpper)),
      nominal: fNominal !== null ? Math.max(0, Math.min(1, fNominal)) : null,
      unit: PHASE_5B2_UNITS.neutralizationFraction,
    };
  }

  // Exact continuous 2D box regime analysis over [aL, aU] x [bL, bU]
  // Point classification:
  //   - FULLY_NEUTRALIZED iff |a - b| <= relTol * max(a, b, epsEq)
  //   - UNDER_NEUTRALIZED iff a > b AND (a - b) > relTol * max(a, b, epsEq)
  //   - BASE_EXCESS       iff b > a AND (b - a) > relTol * max(a, b, epsEq)
  const possibleOutcomes: NeutralizationOutcomeClass[] = [];
  const possibleLimitingReagents: Array<'ACID' | 'BASE' | 'STOICHIOMETRIC_EQUIVALENCE'> = [];

  const underWitnessGap = aU - bL;
  const underWitnessDenom = Math.max(aU, bL, epsEq);
  const canUnderNeutralize = underWitnessGap > 0 && underWitnessGap / underWitnessDenom > relTol;

  const baseWitnessGap = bU - aL;
  const baseWitnessDenom = Math.max(aL, bU, epsEq);
  const canBaseExcess = baseWitnessGap > 0 && baseWitnessGap / baseWitnessDenom > relTol;

  // Cone intersection: there exists (a, b) in [aL, aU] x [bL, bU] with max(a,b) >= epsEq
  // (or trivial a, b both > epsEq) and |a - b| <= relTol * max(a, b, epsEq).
  // Exact check for cone overlap on non-zero region:
  // For b >= (1 - relTol)*a and a >= (1 - relTol)*b with max(a, b) >= epsEq:
  // In the positive quadrant outside [0, epsEq)^2, wait: even for 0 < max(a,b) <= epsEq,
  // (aU <= epsEq && bU <= epsEq) already returned NO_REACTION above.
  // If bU >= (1 - relTol) * aL - relTol * epsEq and aU >= (1 - relTol) * bL - relTol * epsEq:
  // Wait: require actual non-trivial reaction overlap where max(a, b) > epsEq, i.e.,
  // either (aU > epsEq and bU >= max((1 - relTol) * aL, aL - relTol * epsEq, 0)) ...
  // Checking exact linear constraints on (a, b) in [aL, aU] x [bL, bU]:
  //   1. If max(aL, bL) > epsEq: max(a,b) > epsEq holds everywhere on the box, and the cone
  //      (1 - relTol) * a <= b <= a / (1 - relTol) intersects [aL, aU] x [bL, bU] iff
  //      bU >= (1 - relTol) * aL AND aU >= (1 - relTol) * bL.
  //   2. If max(aL, bL) <= epsEq (box touches near-zero corner): points with max(a,b) <= epsEq
  //      where |a-b| <= relTol*epsEq also satisfy |a-b| <= relTol*max(a,b,epsEq), e.g., if aL=0, bL=0,
  //      then (a=epsEq, b=epsEq) is inside the box iff min(aU, bU) >= (1 - relTol)*epsEq, wait — even
  //      (a=epsEq, b=0) has |a-b| = epsEq > relTol*epsEq! While (a=relTol*epsEq, b=0) IS within relTol*epsEq,
  //      it represents near-zero reaction noise rather than equivalence unless a and b overlap.
  const canEquivalenceHighDomain = bU >= (1 - relTol) * aL && aU >= (1 - relTol) * bL;
  const canEquivalenceNearZero = aU > epsEq && bU > epsEq && bU >= (1 - relTol) * Math.max(aL, epsEq) && aU >= (1 - relTol) * Math.max(bL, epsEq);
  const canEquivalence = Math.max(aL, bL) > epsEq ? canEquivalenceHighDomain : canEquivalenceNearZero;

  if (canUnderNeutralize) {
    possibleOutcomes.push('UNDER_NEUTRALIZED');
    possibleLimitingReagents.push('BASE');
  }
  if (canEquivalence) {
    possibleOutcomes.push('FULLY_NEUTRALIZED');
    possibleLimitingReagents.push('STOICHIOMETRIC_EQUIVALENCE');
  }
  if (canBaseExcess) {
    possibleOutcomes.push('BASE_EXCESS');
    possibleLimitingReagents.push('ACID');
  }

  let status: IntervalNeutralizationArithmeticResult['status'];
  if (possibleOutcomes.length === 1) {
    status = possibleOutcomes[0];
  } else if (possibleOutcomes.length > 1) {
    status = 'AMBIGUOUS_REACTION_SYSTEM';
    warnings.push(
      `AMBIGUOUS_REACTION_SYSTEM: Uncertainty intervals allow multiple distinct stoichiometric regimes (${possibleOutcomes.join(', ')}).`
    );
  } else {
    // Fallback safeguard (unreachable when epsEq > 0 and max(aU,bU) > epsEq, unless degenerate near-zero edge)
    status = 'AMBIGUOUS_REACTION_SYSTEM';
  }

  return {
    valid: true,
    status,
    possibleOutcomes,
    possibleLimitingReagents,
    acidEquivalentsEq,
    baseEquivalentsEq,
    extentEquivalentsEq,
    residualAcidEquivalentsEq,
    residualBaseEquivalentsEq,
    waterGeneratedGrams,
    neutralizationFraction,
    neutralizationFractionStatus,
    errors: [],
    warnings,
  };
}

export interface EvaluateBoundedNeutralizationParams {
  reactants: BoundedReactantInput[];
  excludedChemistry?: ExcludedChemistryEntry[];
  inertOrSolventIngredients?: Array<{ id: string; name: string; massKg: number }>;
  declaredBatchSizeKg: number;
  /** Sum of ALL ingredients present in the batch (including inert/solvent/excluded) */
  totalDeclaredFormulaMassKg: number;
  massValidationErrors?: string[];
  missingInputs?: string[];
  accountingMode?: 'FULL_FORMULA' | 'PRIMARY_REACTANT_SUBSYSTEM_ONLY';
  massBalanceTolerance?: BatchMassTolerance;
  relativeTolerance?: number;
}

/**
 * Evaluates full Phase 5B-2 bounded neutralization across validated primary reactants,
 * checking evidence provenance, commercial LABSA prohibitions, full-formula mass
 * balance vs scoped subsystem accounting, and excluded-chemistry blockers.
 */
export function evaluateBoundedNeutralization(
  params: EvaluateBoundedNeutralizationParams
): BoundedNeutralizationReport {
  const tolerance = params.massBalanceTolerance ?? PHASE_5B2_DEFAULT_BATCH_MASS_TOLERANCE;
  const errors: string[] = [...(params.massValidationErrors ?? [])];
  const warnings: string[] = [];
  const missingInputs: string[] = [...(params.missingInputs ?? [])];
  const assumptions: string[] = [
    'Stoichiometric neutralization extent uses positive-domain interval arithmetic: extent=[min(aL,bL), min(aU,bU)], residualAcid=[max(aL-bU,0), max(aU-bL,0)], residualBase=[max(bL-aU,0), max(bU-aL,0)], neutralizationFraction=[min(bL/aU,1), min(bU/aL,1)] strictly requiring aL > 0.',
    'Stoichiometric water generation uses 18.015 g/mol H2O per equivalent neutralized.',
    'Authoritative aqueous pH equilibrium, speciation, weak-acid dissociation, and ionic-strength effects belong strictly to PHEngineV2.',
  ];
  const limitations: string[] = [
    'Primary strong-acid/strong-base subsystem bounds do not compute equilibrium pH, buffer capacity, or polyprotic speciation.',
    'Independent component uncertainty propagation assumes uncorrelated errors across mass, assay, and equivalent weight unless direct titration capacity/acid value intervals are supplied.',
  ];

  const declaredBatchSizeKg = params.declaredBatchSizeKg;
  const totalFormulaMassKg = params.totalDeclaredFormulaMassKg;
  const excludedChemistry: ExcludedChemistryEntry[] = [...(params.excludedChemistry ?? [])];
  const inertOrSolventIngredients = [...(params.inertOrSolventIngredients ?? [])];

  if (!Number.isFinite(declaredBatchSizeKg) || declaredBatchSizeKg <= 0) {
    errors.push(`Invalid declaredBatchSizeKg (${declaredBatchSizeKg}): must be finite and > 0.`);
  }
  if (!Number.isFinite(totalFormulaMassKg) || totalFormulaMassKg < 0) {
    errors.push(`Invalid totalDeclaredFormulaMassKg (${totalFormulaMassKg}): must be finite and >= 0.`);
  }

  const tolKg = Number.isFinite(declaredBatchSizeKg) && declaredBatchSizeKg > 0
    ? Math.max(tolerance.absoluteToleranceKg, declaredBatchSizeKg * tolerance.relativeTolerance)
    : null;
  const discrepancyKg =
    Number.isFinite(declaredBatchSizeKg) && Number.isFinite(totalFormulaMassKg) && tolKg !== null
      ? totalFormulaMassKg - declaredBatchSizeKg
      : null;

  let accountingScope: AccountingScope = 'INVALID_MASS_INPUT';
  let massBalanced = false;

  if (errors.length === 0 && discrepancyKg !== null && tolKg !== null) {
    if (discrepancyKg > tolKg) {
      errors.push(
        `BATCH_MASS_EXCEEDED: Total formula mass (${totalFormulaMassKg.toFixed(4)} kg) exceeds declared batch mass (${declaredBatchSizeKg.toFixed(4)} kg) by ${discrepancyKg.toFixed(4)} kg (tolerance ±${tolKg.toFixed(4)} kg).`
      );
      accountingScope = 'INVALID_MASS_INPUT';
    } else if (Math.abs(discrepancyKg) <= tolKg) {
      massBalanced = true;
      accountingScope =
        params.accountingMode === 'PRIMARY_REACTANT_SUBSYSTEM_ONLY'
          ? 'PRIMARY_REACTANT_SUBSYSTEM_ONLY'
          : 'FULL_FORMULA_BALANCE';
    } else {
      massBalanced = false;
      accountingScope =
        params.accountingMode === 'PRIMARY_REACTANT_SUBSYSTEM_ONLY'
          ? 'PRIMARY_REACTANT_SUBSYSTEM_ONLY'
          : 'INCOMPLETE_FORMULA_MASS_BALANCE';
      warnings.push(
        `INCOMPLETE_BATCH_MASS_BALANCE: Formula ingredients sum to ${totalFormulaMassKg.toFixed(4)} kg vs declared batch ${declaredBatchSizeKg.toFixed(4)} kg (unaccounted mass ${Math.abs(discrepancyKg).toFixed(4)} kg exceeds tolerance ±${tolKg.toFixed(4)} kg).`
      );
    }
  }

  const reactantSummaries: BoundedReactantEquivalentsSummary[] = [];
  let acidLowerSum = 0;
  let acidUpperSum = 0;
  let acidNomSum: number | null = 0;
  let baseLowerSum = 0;
  let baseUpperSum = 0;
  let baseNomSum: number | null = 0;

  let hasReactantInputError = false;
  let hasReactantInsufficientData = false;

  for (const reactant of params.reactants) {
    const provCheck = validateEvidenceProvenance(reactant.provenance);
    warnings.push(...provCheck.warnings);

    if (!provCheck.validForPreliminaryBoundedCalc) {
      const hasSyntheticErr = provCheck.errors.some((e) => e.includes('SYNTHETIC_EVIDENCE_REFERENCE_REJECTED'));
      if (hasSyntheticErr) {
        hasReactantInputError = true;
        errors.push(...provCheck.errors);
      } else {
        hasReactantInsufficientData = true;
        missingInputs.push(...provCheck.errors);
      }
      continue;
    }

    if (reactant.isCommercialLabsa && !reactant.hasValidatedLabsaCapacityModel) {
      hasReactantInsufficientData = true;
      const msg = `COMMERCIAL_LABSA_PURE_MW_BLOCKED (${reactant.name}): Commercial LABSA cannot assume pure single-species MW (326.49 g/mol) due to alkyl chain distribution and free H2SO4 content; provide a validated acid-value or titration-capacity model with traceable evidence.`;
      missingInputs.push(msg);
      excludedChemistry.push({
        ingredientId: reactant.id,
        name: reactant.name,
        massKg: reactant.massKg.nominal,
        category: 'BLOCKED_COMMERCIAL_LABSA',
        reason: msg,
      });
      continue;
    }

    let interval: IntervalValue | null = null;
    let modelUsed = '';
    let independenceDoc = false;

    if (reactant.capacityModel.kind === 'PURE_OR_EXPLICIT_EW') {
      modelUsed = 'PURE_OR_EXPLICIT_EW';
      independenceDoc = true;
      const res = calculateBoundedReactiveEquivalentsFromMW({
        massKg: reactant.massKg,
        assayFraction: reactant.capacityModel.assayFraction,
        equivalentWeightGPerEq: reactant.capacityModel.equivalentWeightGPerEq,
        assumeIndependentIntervals: reactant.assumeIndependentIntervals,
        evidenceIndicatesCorrelatedVariation: reactant.evidenceIndicatesCorrelatedVariation,
      });
      if (!res.valid || !res.interval) {
        hasReactantInputError = true;
        errors.push(...res.errors.map((e) => `${reactant.name}: ${e}`));
        continue;
      }
      interval = res.interval;
      assumptions.push(...res.assumptions);
    } else if (reactant.capacityModel.kind === 'ACID_VALUE_MG_KOH_G') {
      modelUsed = 'ACID_VALUE_MG_KOH_G';
      independenceDoc = true;
      const av = reactant.capacityModel.acidValueMgKOHg;
      const m = reactant.massKg;
      if (
        !Number.isFinite(av.lower) ||
        !Number.isFinite(av.upper) ||
        av.lower <= 0 ||
        av.lower > av.upper ||
        (av.nominal !== null && (!Number.isFinite(av.nominal) || av.nominal < av.lower || av.nominal > av.upper))
      ) {
        hasReactantInputError = true;
        errors.push(`${reactant.name}: invalid acidValueMgKOHg interval [${av.lower}, ${av.upper}] mg KOH/g.`);
        continue;
      }
      if (!Number.isFinite(m.lower) || !Number.isFinite(m.upper) || m.lower < 0 || m.lower > m.upper) {
        hasReactantInputError = true;
        errors.push(`${reactant.name}: invalid mass interval [${m.lower}, ${m.upper}] kg.`);
        continue;
      }
      interval = {
        lower: (m.lower * av.lower) / PHASE_5B2_KOH_MW_G_PER_MOL,
        upper: (m.upper * av.upper) / PHASE_5B2_KOH_MW_G_PER_MOL,
        nominal:
          m.nominal !== null && av.nominal !== null
            ? (m.nominal * av.nominal) / PHASE_5B2_KOH_MW_G_PER_MOL
            : null,
        unit: PHASE_5B2_UNITS.batchEquivalents,
      };
    } else {
      modelUsed = 'TITRATION_CAPACITY_MEQ_G';
      independenceDoc = true;
      const cap = reactant.capacityModel.titrationCapacityMeqG;
      const m = reactant.massKg;
      if (
        !Number.isFinite(cap.lower) ||
        !Number.isFinite(cap.upper) ||
        cap.lower <= 0 ||
        cap.lower > cap.upper ||
        (cap.nominal !== null && (!Number.isFinite(cap.nominal) || cap.nominal < cap.lower || cap.nominal > cap.upper))
      ) {
        hasReactantInputError = true;
        errors.push(`${reactant.name}: invalid titrationCapacityMeqG interval [${cap.lower}, ${cap.upper}] meq/g.`);
        continue;
      }
      if (!Number.isFinite(m.lower) || !Number.isFinite(m.upper) || m.lower < 0 || m.lower > m.upper) {
        hasReactantInputError = true;
        errors.push(`${reactant.name}: invalid mass interval [${m.lower}, ${m.upper}] kg.`);
        continue;
      }
      interval = {
        lower: m.lower * cap.lower,
        upper: m.upper * cap.upper,
        nominal: m.nominal !== null && cap.nominal !== null ? m.nominal * cap.nominal : null,
        unit: PHASE_5B2_UNITS.batchEquivalents,
      };
    }

    reactantSummaries.push({
      id: reactant.id,
      name: reactant.name,
      role: reactant.role,
      capacityModelUsed: modelUsed,
      equivalentsIntervalEq: interval,
      provenance: provCheck,
      independenceAssumptionDocumented: independenceDoc,
    });

    if (reactant.role === 'PRIMARY_ACID') {
      acidLowerSum += interval.lower;
      acidUpperSum += interval.upper;
      acidNomSum = acidNomSum !== null && interval.nominal !== null ? acidNomSum + interval.nominal : null;
    } else {
      baseLowerSum += interval.lower;
      baseUpperSum += interval.upper;
      baseNomSum = baseNomSum !== null && interval.nominal !== null ? baseNomSum + interval.nominal : null;
    }
  }

  const hasInvalidMassOrReactant = errors.length > 0 || hasReactantInputError;

  let arithmetic: IntervalNeutralizationArithmeticResult | null = null;
  if (!hasInvalidMassOrReactant && !hasReactantInsufficientData) {
    arithmetic = computeIntervalNeutralizationArithmetic(
      { lower: acidLowerSum, upper: acidUpperSum, nominal: acidNomSum },
      { lower: baseLowerSum, upper: baseUpperSum, nominal: baseNomSum },
      { relativeTolerance: params.relativeTolerance }
    );
    warnings.push(...arithmetic.warnings);
    if (!arithmetic.valid) {
      errors.push(...arithmetic.errors);
    }
  }

  const hasExcludedChemistry = excludedChemistry.length > 0;
  const isSubsystemMode = params.accountingMode === 'PRIMARY_REACTANT_SUBSYSTEM_ONLY';
  const formulaLevelClassificationBlocked =
    hasInvalidMassOrReactant ||
    hasReactantInsufficientData ||
    missingInputs.length > 0 ||
    hasExcludedChemistry ||
    !massBalanced ||
    isSubsystemMode;

  let formulaClassificationStatus: BoundedNeutralizationReport['formulaClassificationStatus'];
  let status: BoundedNeutralizationStatus;
  let formulaNeutralizationStatus: BoundedNeutralizationReport['formulaNeutralizationStatus'] = null;

  if (hasInvalidMassOrReactant) {
    formulaClassificationStatus = 'INVALID_INPUT';
    status = 'INVALID_INPUT';
  } else if (hasReactantInsufficientData || missingInputs.length > 0) {
    formulaClassificationStatus = 'INSUFFICIENT_DATA';
    status = 'INSUFFICIENT_DATA';
  } else if (hasExcludedChemistry) {
    formulaClassificationStatus = 'BLOCKED_EXCLUDED_CHEMISTRY';
    status = isSubsystemMode ? 'SCOPED_SUBSYSTEM_ONLY' : 'BLOCKED_EXCLUDED_CHEMISTRY';
    warnings.push(
      `EXCLUDED_REACTIVE_OR_UNKNOWN_CHEMISTRY (${excludedChemistry.length}): Formula-level neutralization classification is blocked; use PHEngineV2 for full equilibrium speciation.`
    );
  } else if (!massBalanced || isSubsystemMode) {
    formulaClassificationStatus = 'BLOCKED_INCOMPLETE_MASS_BALANCE';
    status = isSubsystemMode ? 'SCOPED_SUBSYSTEM_ONLY' : 'BLOCKED_INCOMPLETE_MASS_BALANCE';
  } else if (arithmetic && arithmetic.valid) {
    formulaClassificationStatus = arithmetic.status === 'INVALID_INPUT' ? 'INVALID_INPUT' : arithmetic.status;
    status = formulaClassificationStatus;
    formulaNeutralizationStatus =
      arithmetic.status === 'INVALID_INPUT' ? null : arithmetic.status;
  } else {
    formulaClassificationStatus = 'INSUFFICIENT_DATA';
    status = 'INSUFFICIENT_DATA';
  }

  const subsystemAvailable = !hasInvalidMassOrReactant && !hasReactantInsufficientData && arithmetic !== null && arithmetic.valid;

  return {
    status,
    formulaClassificationStatus,
    formulaNeutralizationStatus,
    formulaLevelClassificationBlocked,
    accountingScope,
    massBalanced,
    declaredBatchSizeKg: Number.isFinite(declaredBatchSizeKg) ? declaredBatchSizeKg : null,
    totalFormulaMassKg: Number.isFinite(totalFormulaMassKg) ? totalFormulaMassKg : null,
    massBalanceToleranceKg: tolKg,
    massBalanceDiscrepancyKg: discrepancyKg,
    units: PHASE_5B2_UNITS,
    reactants: reactantSummaries,
    excludedChemistry,
    inertOrSolventIngredients,
    arithmetic: !formulaLevelClassificationBlocked ? arithmetic : null,
    scopedSubsystem: {
      scope: 'STRONG_ACID_STRONG_BASE_SUBSYSTEM_ONLY',
      available: subsystemAvailable,
      status: hasInvalidMassOrReactant
        ? 'INVALID_INPUT'
        : hasReactantInsufficientData || !arithmetic
        ? 'INSUFFICIENT_DATA'
        : arithmetic.status,
      arithmetic: subsystemAvailable ? arithmetic : null,
      excludesOtherChemistry: hasExcludedChemistry || !massBalanced || isSubsystemMode,
      excludedChemistryCount: excludedChemistry.length,
    },
    authoritativeEquilibriumAuthority: 'PHEngineV2',
    missingInputs,
    errors,
    warnings,
    assumptions,
    limitations,
    releaseEligible: false,
  };
}
