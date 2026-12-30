/**
 * ============================================================================
 * REAL SCIENTIFIC pH ENGINE v2 - TYPE DEFINITIONS
 * ============================================================================
 * Strong typing for chemical equilibrium speciation, activity models,
 * composition normalization, numerical solver contracts, and result diagnostics.
 * ============================================================================
 */

import { ProductCategoryId } from '../productTaxonomy';

export type PHResultStatus =
  | 'CONVERGED'
  | 'NON_CONVERGED'
  | 'INSUFFICIENT_DATA'
  | 'MODEL_OUT_OF_RANGE'
  | 'INVALID_FORMULA';

export type ActivityModelType = 'ideal' | 'davies' | 'debye_huckel';

export type ModelValidityLevel = 'HIGH' | 'MODERATE' | 'LOW' | 'OUT_OF_RANGE';

export type ChemicalFamilyType =
  | 'STRONG_ACID'
  | 'STRONG_BASE'
  | 'CARBONATE'
  | 'CITRATE'
  | 'PHOSPHATE'
  | 'SILICATE'
  | 'CARBOXYLIC_WEAK_ACID'
  | 'POLYACRYLATE'
  | 'CHELATOR_AMINOCARBOXYLATE'
  | 'PHOSPHONATE'
  | 'AMINE_BASE'
  | 'SULFONIC_ACID_LABSA'
  | 'NEUTRAL_SALT'
  | 'INERT_OR_SURFACTANT';

export interface SpeciesDefinition {
  speciesId: string;
  displayName: string;
  formula: string;
  mw: number;
  family: ChemicalFamilyType;
  pKa?: number[];
  pKb?: number[];
  pKaConjugate?: number;
  /** Initial formal charge of the undissociated acid-family species (e.g. HSO4- = -1). */
  baseCharge?: number;
  cationsPerMole?: number;
  anionsPerMole?: number;
  cationValency?: number;
  anionValency?: number;
  eqPerMole?: number;
  pHEffect: 'acid' | 'base' | 'neutral' | 'buffer';
  description: string;
  source?: string;
  parameterProvenance?: 'SOURCE_BACKED' | 'DATABASE_DERIVED' | 'USER_PROVIDED' | 'ESTIMATED' | 'UNKNOWN' | 'SOURCE_NOT_VERIFIED';
  isSolventWater?: boolean;
}

export interface NormalizedIngredient {
  inputName: string;
  resolvedSpecies: SpeciesDefinition | null;
  rawMassKg: number;
  activeFraction: number;
  activeMassKg: number;
  moles: number;
  molarity: number; // mol/L in solution
  density?: number;
  waterFraction: number;
  waterMassKg: number;
  isRecognized: boolean;
  assayUnknown?: boolean;
  notes?: string[];
  acidBaseProfile?: any;
}

export interface NormalizedComposition {
  totalMassKg: number;
  totalVolumeL: number;
  apparentDensity: number;
  explicitWaterKg: number;
  rawMaterialWaterKg: number;
  totalWaterKg: number;
  waterMassFraction: number;
  temperatureC: number;
  productCategory?: ProductCategoryId;
  ingredients: NormalizedIngredient[];
  recognizedMassFraction: number;
  unrecognizedCount: number;
  unknownAssayIngredients?: string[];
  isPowder: boolean;
  slurryDilutionFactor?: number;
}

export interface SpeciationFraction {
  speciesName: string;
  charge: number;
  fraction: number;
  molarConcentration: number;
}

export interface ChemicalFamilySpeciation {
  familyType: ChemicalFamilyType;
  displayName: string;
  totalMolarity: number;
  species: SpeciationFraction[];
  netChargeContribution: number;
}

export interface SolverStepLog {
  iteration: number;
  currentPH: number;
  residual: number;
  stepSize: number;
  method: 'newton' | 'bisection';
}

export interface NumericalSolverResult {
  pH: number;
  status: PHResultStatus;
  converged: boolean;
  iterations: number;
  residual: number;
  stepSize: number;
  method: string;
  log?: SolverStepLog[];
}

export interface PHCalculationOptions {
  temperatureC?: number;
  targetPH?: number;
  activityModel?: ActivityModelType;
  productCategory?: ProductCategoryId | string;
  assumeSlurryBasisIfPowder?: boolean;
  slurryConcentrationPct?: number; // e.g. 1% for standard powder test liquor
  maxIterations?: number;
  tolerance?: number;
}

export interface DetailedPHResult {
  pH: number | null;
  finalPH: number | null;
  status: PHResultStatus;
  method: string;
  converged: boolean;
  iterations: number;
  residual: number | null;
  stepSize: number;
  ionicStrength: number | null;
  activityModel: ActivityModelType;
  modelValidity: ModelValidityLevel;
  temperatureC: number;
  assumptions: string[];
  warnings: string[];
  confidence: number;
  measuredPH: number | null;
  predictionError: number | null;
  /** Explicit stoichiometric acid equivalents excess (unit: eq, chemical equivalents) */
  excessAcidEquivalents: number;
  /** Explicit stoichiometric base equivalents excess (unit: eq, chemical equivalents) */
  excessBaseEquivalents: number;
  /** Explicit unneutralized strong mineral acid equivalents (unit: eq, chemical equivalents) */
  excessStrongAcidEquivalents: number;
  /** Explicit unneutralized strong caustic alkali equivalents (unit: eq, chemical equivalents) */
  excessStrongBaseEquivalents: number;
  /** @deprecated Use excessStrongAcidEquivalents. Note: quantity represents chemical equivalents (eq), not moles. */
  excessStrongAcid: number;
  /** @deprecated Use excessStrongBaseEquivalents. Note: quantity represents chemical equivalents (eq), not moles. */
  excessStrongBase: number;
  /** @deprecated Use excessAcidEquivalents. Note: quantity represents chemical equivalents (eq), not moles. */
  excessAcidMoles: number;
  /** @deprecated Use excessBaseEquivalents. Note: quantity represents chemical equivalents (eq), not moles. */
  excessBaseMoles: number;
  bufferCapacity: number | null;
  totalBufferCapacity: number | null;
  solverConverged: boolean;
  solverIterations: number;
  /** Compatibility pass-through of details.netEquivalents; details remains authoritative. */
  netEquivalents?: number;
  /** Compatibility pass-through of details.netMoles (deprecated); details remains authoritative. */
  netMoles?: number;
  details: {
    totalAcidEquivalents: number;
    totalBaseEquivalents: number;
    totalStrongAcidEquivalents?: number;
    totalStrongBaseEquivalents?: number;
    netEquivalents: number;
    /** @deprecated Use totalAcidEquivalents (quantity in eq) */
    totalAcidMoles: number;
    /** @deprecated Use totalBaseEquivalents (quantity in eq) */
    totalBaseMoles: number;
    /** @deprecated Use netEquivalents (quantity in eq) */
    netMoles: number;
    recognizedContributors: string[];
    modelType: string;
    speciation: ChemicalFamilySpeciation[];
    ionicStrength: number | null;
    activityCoefficients?: Record<string, number>;
    chargeResidual: number | null;
    /** Solver root at native numerical-solver precision (not display-rounded pH). */
    solverPHUnrounded: number | null;
    normalizedComposition?: {
      totalMassKg: number;
      totalVolumeL: number;
      totalWaterKg: number;
      recognizedMassFraction: number;
      productCategory?: ProductCategoryId;
      isPowder?: boolean;
    };
  };
}
