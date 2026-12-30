/**
 * Phase 5B-3 — bounded wash-water hardness / stoichiometric chelation screen.
 *
 * This is a preliminary scenario calculator, not a substitute for the legacy
 * chelator engine, equilibrium chemistry, measured wash-water analysis or lab
 * validation. All capacities are expressed on an as-supplied commercial-product
 * basis (mg CaCO3 equivalent per g product). Non-stoichiometric threshold
 * inhibitors and heterogeneous ion exchangers must not be entered here as if
 * they had a universal stoichiometric capacity.
 */
import { BoundedInput, resolveBoundedInput } from './preliminaryBoundedCalculations';

export interface BoundedChelatorDoseInput {
  id: string;
  rawPercent: number;
  /** Capacity on an as-supplied commercial-product basis, mg CaCO3/g product. */
  capacityMgCaCO3PerG: BoundedInput | null;
  /** Must describe a stoichiometric soluble chelation / builder model. */
  model: 'STOICHIOMETRIC_SOLUBLE' | 'STOICHIOMETRIC_BUILDER' | 'NON_STOICHIOMETRIC' | 'ION_EXCHANGE' | 'UNKNOWN';
}

export interface BoundedHardnessScenarioInput {
  waterHardnessMgLCaCO3: BoundedInput | null;
  washVolumeL: BoundedInput | null;
  detergentDoseG: BoundedInput | null;
  safetyMarginPct: BoundedInput | null;
  chelators: BoundedChelatorDoseInput[];
}

export interface BoundedHardnessChelationReport {
  status: 'COMPLETE' | 'INSUFFICIENT_DATA' | 'INVALID_INPUT';
  hardnessLoadMgCaCO3: { lower: number; nominal: number; upper: number } | null;
  requiredCapacityMgCaCO3: { lower: number; nominal: number; upper: number } | null;
  availableCapacityMgCaCO3: { lower: number; nominal: number; upper: number } | null;
  capacityDeficitMgCaCO3: { lower: number; nominal: number; upper: number } | null;
  protectionRatio: { lower: number | null; nominal: number | null; upper: number | null } | null;
  sufficiency: 'ROBUSTLY_SUFFICIENT' | 'ROBUSTLY_INSUFFICIENT' | 'OVERLAPPING_UNCERTAINTY' | 'NOT_EVALUATED';
  missingInputs: string[];
  excludedNonStoichiometricIngredients: string[];
  warnings: string[];
  errors: string[];
  releaseEligible: false;
  empiricalValidationStatus: 'NOT_VALIDATED';
}

type Interval = { lower: number; nominal: number; upper: number };

function multiplyPositive(a: Interval, b: Interval): Interval {
  return { lower: a.lower * b.lower, nominal: a.nominal * b.nominal, upper: a.upper * b.upper };
}
function scalePositive(a: Interval, factor: number): Interval {
  return { lower: a.lower * factor, nominal: a.nominal * factor, upper: a.upper * factor };
}
function resolve(
  input: BoundedInput | null,
  unit: string,
  min: number,
  max: number,
  label: string,
  missing: string[],
  warnings: string[],
  errors: string[],
): Interval | null {
  const r = resolveBoundedInput(input, unit, min, max, label);
  warnings.push(...r.warnings);
  if (!r.valid) {
    if (r.errors.some(e => e.includes('UNKNOWN_INPUT'))) missing.push(label);
    else errors.push(...r.errors);
    return null;
  }
  return { lower: r.lower!, nominal: r.nominal!, upper: r.upper! };
}

export function calculateBoundedHardnessChelation(
  input: BoundedHardnessScenarioInput,
): BoundedHardnessChelationReport {
  const missingInputs: string[] = [];
  const excludedNonStoichiometricIngredients: string[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];
  const hardness = resolve(input?.waterHardnessMgLCaCO3 ?? null, 'mg/L as CaCO3', 0, 100000, 'water hardness', missingInputs, warnings, errors);
  const volume = resolve(input?.washVolumeL ?? null, 'L', Number.MIN_VALUE, 1000000, 'wash volume', missingInputs, warnings, errors);
  const dose = resolve(input?.detergentDoseG ?? null, 'g', Number.MIN_VALUE, 1000000, 'detergent dose', missingInputs, warnings, errors);
  const margin = resolve(input?.safetyMarginPct ?? null, '%', 0, 1000, 'explicit safety margin', missingInputs, warnings, errors);

  let capacity: Interval = { lower: 0, nominal: 0, upper: 0 };
  let hasUnknownCapacity = false;
  for (const item of input?.chelators ?? []) {
    if (!Number.isFinite(item.rawPercent) || item.rawPercent < 0 || item.rawPercent > 100) {
      errors.push(`${item.id}: raw formula percentage must be between 0 and 100.`);
      continue;
    }
    if (item.rawPercent === 0) continue;
    if (item.model === 'NON_STOICHIOMETRIC' || item.model === 'ION_EXCHANGE') {
      excludedNonStoichiometricIngredients.push(item.id);
      warnings.push(`${item.id}: excluded from stoichiometric capacity; model separately with validated kinetics / exchange data.`);
      continue;
    }
    if (item.model !== 'STOICHIOMETRIC_SOLUBLE' && item.model !== 'STOICHIOMETRIC_BUILDER') {
      missingInputs.push(`${item.id} capacity model`);
      hasUnknownCapacity = true;
      continue;
    }
    const c = resolve(item.capacityMgCaCO3PerG, 'mg CaCO3/g product', 0, 100000, `${item.id} commercial-product capacity`, missingInputs, warnings, errors);
    if (!c) { hasUnknownCapacity = true; continue; }
    // Dose mass of ingredient (g) × product capacity (mg CaCO3/g).
    const ingredientDose = scalePositive(dose ?? { lower: 0, nominal: 0, upper: 0 }, item.rawPercent / 100);
    const contribution = multiplyPositive(ingredientDose, c);
    capacity = {
      lower: capacity.lower + contribution.lower,
      nominal: capacity.nominal + contribution.nominal,
      upper: capacity.upper + contribution.upper,
    };
  }

  const baseValid = !!hardness && !!volume && !!dose && !!margin;
  if (errors.length > 0) return {
    status: 'INVALID_INPUT', hardnessLoadMgCaCO3: null, requiredCapacityMgCaCO3: null,
    availableCapacityMgCaCO3: null, capacityDeficitMgCaCO3: null, protectionRatio: null,
    sufficiency: 'NOT_EVALUATED', missingInputs, excludedNonStoichiometricIngredients,
    warnings, errors, releaseEligible: false, empiricalValidationStatus: 'NOT_VALIDATED'
  };
  if (!baseValid || hasUnknownCapacity || missingInputs.length > 0) return {
    status: 'INSUFFICIENT_DATA', hardnessLoadMgCaCO3: null, requiredCapacityMgCaCO3: null,
    availableCapacityMgCaCO3: null, capacityDeficitMgCaCO3: null, protectionRatio: null,
    sufficiency: 'NOT_EVALUATED', missingInputs: [...new Set(missingInputs)],
    excludedNonStoichiometricIngredients, warnings, errors,
    releaseEligible: false, empiricalValidationStatus: 'NOT_VALIDATED'
  };

  const load = multiplyPositive(hardness!, volume!);
  const marginFactor: Interval = {
    lower: 1 + margin!.lower / 100,
    nominal: 1 + margin!.nominal / 100,
    upper: 1 + margin!.upper / 100,
  };
  const required = multiplyPositive(load, marginFactor);
  const deficit: Interval = {
    lower: Math.max(0, required.lower - capacity.upper),
    nominal: Math.max(0, required.nominal - capacity.nominal),
    upper: Math.max(0, required.upper - capacity.lower),
  };
  const ratio: Interval = {
    lower: load.upper === 0 ? (capacity.lower > 0 ? Number.POSITIVE_INFINITY : null) : capacity.lower / load.upper,
    nominal: load.nominal === 0 ? (capacity.nominal > 0 ? Number.POSITIVE_INFINITY : null) : capacity.nominal / load.nominal,
    upper: load.lower === 0 ? (capacity.upper > 0 ? Number.POSITIVE_INFINITY : null) : capacity.upper / load.lower,
  };
  const sufficiency = capacity.lower >= required.upper
    ? 'ROBUSTLY_SUFFICIENT'
    : capacity.upper < required.lower
      ? 'ROBUSTLY_INSUFFICIENT'
      : 'OVERLAPPING_UNCERTAINTY';
  return {
    status: 'COMPLETE', hardnessLoadMgCaCO3: load, requiredCapacityMgCaCO3: required,
    availableCapacityMgCaCO3: capacity, capacityDeficitMgCaCO3: deficit,
    protectionRatio: ratio, sufficiency, missingInputs: [],
    excludedNonStoichiometricIngredients, warnings, errors,
    releaseEligible: false, empiricalValidationStatus: 'NOT_VALIDATED'
  };
}
