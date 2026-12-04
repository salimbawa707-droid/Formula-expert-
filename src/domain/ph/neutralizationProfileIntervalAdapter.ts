/**
 * ============================================================================
 * PHASE 5B-2 — NEUTRALIZATION PROFILE & FORMULATION INTERVAL ADAPTER
 * ============================================================================
 * Bridges application FormulationIngredient / IngredientInput arrays into the
 * Phase 5B-2 bounded neutralization engine (`neutralizationIntervalCalculations.ts`).
 *
 * Enforces:
 * - Strict single-mass-basis validation per ingredient (rejects conflicting
 *   simultaneous rawKg, weightKg, and percentage fields).
 * - Non-fabricated evidence provenance (no `registry:<id>` generation).
 * - Explicit distinction between LOT_COA, SUPPLIER_TDS, SUPPLIER_DECLARATION,
 *   LABORATORY_MEASUREMENT, PUBLISHED_REFERENCE, ENGINEERING_ESTIMATE,
 *   USER_ENTERED, and AI_REVIEWED_UNVERIFIED.
 * - Commercial LABSA prohibition against pure single-species MW=326.49 unless
 *   a validated acid-value / titration-capacity / composition model exists.
 * - Explicit isolation & reporting of excluded weak acids, polyprotic systems,
 *   conjugate bases, carbonates/silicates, weak amines, chelators, and unknown
 *   chemistry, while preserving PHEngineV2 as authoritative equilibrium solver.
 * ============================================================================
 */

import { FormulationIngredient, IngredientInput } from '../../types';
import { getScientificEvidenceRecord } from '../../data/scientificEvidenceRegistry';
import { classifyChemicalSpecies } from './chemicalSpeciesRegistry';
import { PHEngineV2 } from './pHEngineV2';
import { DetailedPHResult, PHCalculationOptions, SpeciesDefinition } from './types';
import {
  BatchMassTolerance,
  BoundedNeutralizationReport,
  BoundedReactantInput,
  EvidenceProvenanceClass,
  ExcludedChemistryCategory,
  ExcludedChemistryEntry,
  ProvenanceClaim,
  calculateEquivalentWeightGPerEq,
  evaluateBoundedNeutralization,
  isSyntheticEvidenceReference,
  resolveStrictIngredientMassKg,
} from './neutralizationIntervalCalculations';

export interface BoundedNeutralizationAdapterOptions {
  accountingMode?: 'FULL_FORMULA' | 'PRIMARY_REACTANT_SUBSYSTEM_ONLY';
  massBalanceTolerance?: BatchMassTolerance;
  relativeTolerance?: number;
}

export interface BoundedNeutralizationWithEquilibriumResult {
  neutralization: BoundedNeutralizationReport;
  equilibriumPH: DetailedPHResult;
  authoritativeEquilibriumAuthority: 'PHEngineV2';
  releaseEligible: false;
}

function parseFiniteOptional(raw: unknown): number | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw === 'string' && raw.trim() === '') return undefined;
  if (typeof raw === 'boolean') return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function isPureDefinedLabsaReference(ing: Record<string, any>, name: string): boolean {
  if (ing.isCommercialGrade === true) return false;
  if (ing.isPureReferenceChemical === true) return true;
  const n = name.toLowerCase();
  return (
    /\b100(?:\.0+)?%\s*reference\b/.test(n) ||
    /\bpure\s+c12\b/.test(n) ||
    n.includes('pure linear alkylbenzene sulfonic acid (reference')
  );
}

function isPureReferenceIngredient(ing: Record<string, any>, species: SpeciesDefinition): boolean {
  if (ing.isCommercialGrade === true) return false;
  if (ing.isPureReferenceChemical === true) return true;
  const n = (ing.name || '').toLowerCase();
  if (species.speciesId === 'labsa') {
    return isPureDefinedLabsaReference(ing, n);
  }
  return /\b100(?:\.0+)?%\s*reference\b/.test(n) || /\breagent\s+grade\b/.test(n);
}

function resolveProvenanceClaim(
  ing: Record<string, any>,
  species: SpeciesDefinition | null
): ProvenanceClaim {
  const explicitClass = (ing.assayProvenanceClass ?? ing.evidenceProvenanceClass) as EvidenceProvenanceClass | undefined;
  const evidenceId =
    typeof ing.activeMatterEvidenceId === 'string'
      ? ing.activeMatterEvidenceId.trim()
      : typeof ing.evidenceId === 'string'
      ? ing.evidenceId.trim()
      : undefined;
  const documentReference =
    typeof ing.documentReference === 'string'
      ? ing.documentReference.trim()
      : typeof ing.activeMatterEvidenceUrl === 'string'
      ? ing.activeMatterEvidenceUrl.trim()
      : typeof ing.provenance?.sourceUrl === 'string'
      ? ing.provenance.sourceUrl.trim()
      : undefined;
  const sourceRef =
    typeof ing.sourceRef === 'string'
      ? ing.sourceRef.trim()
      : typeof ing.provenance?.source === 'string'
      ? ing.provenance.source.trim()
      : undefined;
  const uncertaintyNote =
    typeof ing.uncertaintyNote === 'string'
      ? ing.uncertaintyNote.trim()
      : typeof ing.activeMatterUncertaintyNote === 'string'
      ? ing.activeMatterUncertaintyNote.trim()
      : undefined;
  const reviewStatus =
    typeof ing.reviewStatus === 'string'
      ? ing.reviewStatus.trim()
      : typeof ing.provenance?.verificationStatus === 'string'
      ? ing.provenance.verificationStatus.trim()
      : undefined;

  // Reject synthetic references immediately without normalizing them away
  if (
    isSyntheticEvidenceReference(evidenceId) ||
    isSyntheticEvidenceReference(documentReference) ||
    isSyntheticEvidenceReference(sourceRef)
  ) {
    return {
      provenanceClass: explicitClass ?? 'SUPPLIER_TDS',
      evidenceId,
      documentReference,
      sourceRef,
      uncertaintyNote,
      reviewStatus,
    };
  }

  // If an evidenceId points to scientificEvidenceRegistry, enforce its actual review status
  if (evidenceId) {
    const registryRecord = getScientificEvidenceRecord(evidenceId);
    if (registryRecord) {
      if (registryRecord.reviewStatus !== 'APPROVED' || registryRecord.reviewScope !== 'SOURCE_AND_GRADE_VERIFIED') {
        return {
          provenanceClass: 'AI_REVIEWED_UNVERIFIED',
          evidenceId,
          documentReference: registryRecord.documentReference,
          sourceRef: registryRecord.publisher,
          reviewStatus: registryRecord.reviewStatus,
        };
      }
    }
  }

  if (reviewStatus === 'AI_REVIEWED_NOT_SOURCE_VERIFIED') {
    return {
      provenanceClass: 'AI_REVIEWED_UNVERIFIED',
      evidenceId,
      documentReference,
      sourceRef,
      reviewStatus,
    };
  }

  if (explicitClass) {
    return {
      provenanceClass: explicitClass,
      evidenceId,
      documentReference,
      sourceRef,
      uncertaintyNote,
      reviewStatus,
      isPureReferenceChemical: ing.isPureReferenceChemical === true,
    };
  }

  const inputSource = ing.activeMatterInputSource as string | undefined;
  const evSourceType = (ing.activeMatterEvidenceSourceType ?? ing.provenance?.sourceType) as string | undefined;

  if (inputSource === 'SOURCE_BACKED' || evSourceType) {
    let mappedClass: EvidenceProvenanceClass = 'SUPPLIER_TDS';
    if (evSourceType === 'SUPPLIER_COA' || evSourceType === 'COA' || evSourceType === 'LOT_COA') {
      mappedClass = 'LOT_COA';
    } else if (
      evSourceType === 'MANUFACTURER_TDS' ||
      evSourceType === 'SUPPLIER_TDS' ||
      evSourceType === 'MANUFACTURER_SPECIFICATION'
    ) {
      mappedClass = 'SUPPLIER_TDS';
    } else if (evSourceType === 'SUPPLIER_DECLARATION') {
      mappedClass = 'SUPPLIER_DECLARATION';
    } else if (evSourceType === 'INTERNAL_LAB' || evSourceType === 'LABORATORY_MEASUREMENT') {
      mappedClass = 'LABORATORY_MEASUREMENT';
    } else if (evSourceType === 'OFFICIAL_STANDARD' || evSourceType === 'PUBLISHED_REFERENCE' || evSourceType === 'HANDBOOK_REFERENCE') {
      mappedClass = 'PUBLISHED_REFERENCE';
    }

    return {
      provenanceClass: mappedClass,
      evidenceId,
      documentReference,
      sourceRef,
      uncertaintyNote,
      reviewStatus,
      isPureReferenceChemical: ing.isPureReferenceChemical === true,
    };
  }

  if (inputSource === 'CATALOG_DEFAULT') {
    return { provenanceClass: 'CATALOG_DEFAULT', sourceRef, documentReference, evidenceId };
  }

  if (inputSource === 'USER_ENTERED') {
    return { provenanceClass: 'USER_ENTERED', sourceRef, documentReference, evidenceId, uncertaintyNote };
  }

  if (inputSource === 'ENGINEERING_ESTIMATE') {
    return { provenanceClass: 'ENGINEERING_ESTIMATE', sourceRef, documentReference, evidenceId, uncertaintyNote };
  }

  // Defined pure single-molecule reference standard (literature handbook constant, NOT synthetic registry string)
  if (species && isPureReferenceIngredient(ing, species)) {
    return {
      provenanceClass: 'PUBLISHED_REFERENCE',
      sourceRef: species.source || 'CRC Handbook of Chemistry and Physics',
      isPureReferenceChemical: true,
    };
  }

  // If explicit numeric assay fields were passed without provenance metadata, treat as USER_ENTERED unless unknown
  const hasExplicitAssayField =
    ing.activeMatterPct !== undefined ||
    ing.activePercent !== undefined ||
    ing.activeMatterPurity !== undefined ||
    ing.purity !== undefined ||
    ing.acidValue !== undefined ||
    ing.acidValueMgKOHg !== undefined ||
    ing.titrationCapacityMeqG !== undefined;

  if (hasExplicitAssayField) {
    return {
      provenanceClass: 'USER_ENTERED',
      sourceRef,
      documentReference,
      evidenceId,
      uncertaintyNote,
    };
  }

  return { provenanceClass: 'UNKNOWN' };
}

function classifyExcludedSpeciesCategory(species: SpeciesDefinition | null): ExcludedChemistryCategory {
  if (!species) return 'UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY';
  switch (species.family) {
    case 'CARBOXYLIC_WEAK_ACID':
    case 'POLYACRYLATE':
      return 'WEAK_ACID';
    case 'PHOSPHATE':
      return 'POLYPROTIC_SYSTEM';
    case 'CITRATE':
      return species.pHEffect === 'acid' ? 'WEAK_ACID' : 'CONJUGATE_BASE_OR_BUFFER';
    case 'CARBONATE':
      return species.speciesId === 'sodium_bicarbonate' ? 'CONJUGATE_BASE_OR_BUFFER' : 'CARBONATE_OR_SILICATE_BUILDER';
    case 'SILICATE':
      return 'CARBONATE_OR_SILICATE_BUILDER';
    case 'AMINE_BASE':
      return 'WEAK_AMINE_BASE';
    case 'CHELATOR_AMINOCARBOXYLATE':
    case 'PHOSPHONATE':
      return 'CHELATOR_OR_PHOSPHONATE';
    default:
      if (species.pHEffect === 'buffer') return 'CONJUGATE_BASE_OR_BUFFER';
      return 'UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY';
  }
}

const PRIMARY_STRONG_ACID_SPECIES = new Set([
  'hydrochloric_acid',
  'sulfuric_acid',
  'nitric_acid',
  'methanesulfonic_acid',
  'labsa',
]);

const PRIMARY_STRONG_BASE_SPECIES = new Set(['naoh', 'koh']);

/**
 * Evaluates Phase 5B-2 mathematically bounded neutralization directly from
 * FormulationIngredient / IngredientInput records.
 */
export function evaluateFormulationBoundedNeutralization(
  ingredients: Array<FormulationIngredient | IngredientInput | Record<string, any>>,
  declaredBatchSizeKg: number = 100,
  options: BoundedNeutralizationAdapterOptions = {}
): BoundedNeutralizationReport {
  const massValidationErrors: string[] = [];
  const missingInputs: string[] = [];
  const reactants: BoundedReactantInput[] = [];
  const excludedChemistry: ExcludedChemistryEntry[] = [];
  const inertOrSolventIngredients: Array<{ id: string; name: string; massKg: number }> = [];

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return evaluateBoundedNeutralization({
      reactants: [],
      excludedChemistry: [],
      inertOrSolventIngredients: [],
      declaredBatchSizeKg,
      totalDeclaredFormulaMassKg: 0,
      massValidationErrors: ['Formula ingredients array is empty or missing.'],
      accountingMode: options.accountingMode,
      massBalanceTolerance: options.massBalanceTolerance,
      relativeTolerance: options.relativeTolerance,
    });
  }

  let totalDeclaredFormulaMassKg = 0;

  ingredients.forEach((raw, idx) => {
    const ing = (raw ?? {}) as Record<string, any>;
    const id = String(ing.id || ing.ingredientId || `ingredient-${idx + 1}`);
    const name = typeof ing.name === 'string' ? ing.name.trim() : '';

    if (!name) {
      massValidationErrors.push(`Ingredient ${idx + 1}: missing or empty ingredient name.`);
      return;
    }

    const strictMass = resolveStrictIngredientMassKg(ing, declaredBatchSizeKg, name);
    if (!strictMass.valid || strictMass.massNominalKg === null || strictMass.massLowerKg === null || strictMass.massUpperKg === null) {
      massValidationErrors.push(...strictMass.errors);
      return;
    }

    const massNom = strictMass.massNominalKg;
    const massLow = strictMass.massLowerKg;
    const massHigh = strictMass.massUpperKg;
    totalDeclaredFormulaMassKg += massNom;

    if (massHigh === 0) {
      inertOrSolventIngredients.push({ id, name, massKg: 0 });
      return;
    }

    const species = classifyChemicalSpecies(name);

    // Water and verified inert neutral electrolyte salts (NaCl, Na2SO4)
    if (species && (species.isSolventWater || species.family === 'NEUTRAL_SALT')) {
      inertOrSolventIngredients.push({ id, name, massKg: massNom });
      return;
    }

    // Check primary strong acids & bases vs excluded reactive / unknown chemistry
    const isPrimaryAcid = Boolean(species && PRIMARY_STRONG_ACID_SPECIES.has(species.speciesId));
    const isPrimaryBase = Boolean(species && PRIMARY_STRONG_BASE_SPECIES.has(species.speciesId));

    if (!species || (!isPrimaryAcid && !isPrimaryBase)) {
      const category = classifyExcludedSpeciesCategory(species);
      excludedChemistry.push({
        ingredientId: id,
        name,
        massKg: massNom,
        category,
        reason: !species
          ? `Unrecognized/unknown ingredient "${name}" may contribute reactive chemistry or alter equilibrium; cannot omit from formula classification.`
          : `${species.displayName} (${species.family}) requires equilibrium speciation (weak acid/base, polyprotic, buffer, builder, or chelator); excluded from strong-acid/strong-base subsystem and delegated to PHEngineV2.`,
      });
      return;
    }

    const provenance = resolveProvenanceClaim(ing, species);
    const isLabsa = species.speciesId === 'labsa';
    const isPureRefLabsa = isLabsa && isPureDefinedLabsaReference(ing, name);
    const isCommercialLabsa = isLabsa && !isPureRefLabsa;

    // Check explicit capacity / titration / acid value models (required for commercial LABSA!)
    const avNom = parseFiniteOptional(ing.acidValueMgKOHg ?? ing.acidValue);
    const avLow = parseFiniteOptional(ing.acidValueLowerMgKOHg);
    const avHigh = parseFiniteOptional(ing.acidValueUpperMgKOHg);
    const hasAcidValueModel = avNom !== undefined || avLow !== undefined || avHigh !== undefined;

    const capNom = parseFiniteOptional(ing.titrationCapacityMeqG);
    const capLow = parseFiniteOptional(ing.titrationCapacityLowerMeqG);
    const capHigh = parseFiniteOptional(ing.titrationCapacityUpperMeqG);
    const hasTitrationCapModel = capNom !== undefined || capLow !== undefined || capHigh !== undefined;

    const ewNomInput = parseFiniteOptional(ing.equivalentWeightGPerEq);
    const ewLowInput = parseFiniteOptional(ing.equivalentWeightLowerGPerEq);
    const ewHighInput = parseFiniteOptional(ing.equivalentWeightUpperGPerEq);
    const hasExplicitEwBounds = ewNomInput !== undefined || ewLowInput !== undefined || ewHighInput !== undefined;

    const hasValidatedLabsaModel = Boolean(
      isCommercialLabsa &&
        (hasAcidValueModel ||
          hasTitrationCapModel ||
          (hasExplicitEwBounds && ing.validatedLabsaCompositionModel === true))
    );

    if (hasTitrationCapModel) {
      const nom = capNom ?? null;
      const low = capLow ?? (capNom as number);
      const high = capHigh ?? (capNom as number);
      if (low === undefined || high === undefined || Number.isNaN(low) || Number.isNaN(high) || (nom !== null && Number.isNaN(nom))) {
        massValidationErrors.push(`${name}: invalid non-finite titrationCapacityMeqG value.`);
        return;
      }
      reactants.push({
        id,
        name,
        role: isPrimaryAcid ? 'PRIMARY_ACID' : 'PRIMARY_BASE',
        massKg: { nominal: massNom, lower: massLow, upper: massHigh },
        capacityModel: {
          kind: 'TITRATION_CAPACITY_MEQ_G',
          titrationCapacityMeqG: { nominal: nom, lower: low, upper: high },
        },
        provenance,
        isCommercialLabsa,
        hasValidatedLabsaCapacityModel: hasValidatedLabsaModel,
      });
      return;
    }

    if (hasAcidValueModel) {
      const nom = avNom ?? null;
      const low = avLow ?? (avNom as number);
      const high = avHigh ?? (avNom as number);
      if (low === undefined || high === undefined || Number.isNaN(low) || Number.isNaN(high) || (nom !== null && Number.isNaN(nom))) {
        massValidationErrors.push(`${name}: invalid non-finite acidValueMgKOHg value.`);
        return;
      }
      reactants.push({
        id,
        name,
        role: isPrimaryAcid ? 'PRIMARY_ACID' : 'PRIMARY_BASE',
        massKg: { nominal: massNom, lower: massLow, upper: massHigh },
        capacityModel: {
          kind: 'ACID_VALUE_MG_KOH_G',
          acidValueMgKOHg: { nominal: nom, lower: low, upper: high },
        },
        provenance,
        isCommercialLabsa,
        hasValidatedLabsaCapacityModel: hasValidatedLabsaModel,
      });
      return;
    }

    // Pure-species or explicit-EW assay-based capacity model
    let assayNomPct: number | undefined = parseFiniteOptional(
      ing.activeMatterPct ?? ing.activePercent ?? ing.activeMatterPurity
    );
    if (assayNomPct === undefined && ing.purity !== undefined) {
      const pVal = parseFiniteOptional(ing.purity);
      if (pVal !== undefined) {
        if (Number.isNaN(pVal)) {
          massValidationErrors.push(`${name}: invalid purity value.`);
          return;
        }
        assayNomPct = pVal > 0 && pVal <= 1 ? pVal * 100 : pVal;
      }
    }
    if (assayNomPct === undefined && isPureReferenceIngredient(ing, species)) {
      assayNomPct = 100;
    }

    const assayLowPct = parseFiniteOptional(ing.activeMatterLowerPct ?? ing.assayLowerPct);
    const assayHighPct = parseFiniteOptional(ing.activeMatterUpperPct ?? ing.assayUpperPct);

    if (
      (assayNomPct !== undefined && Number.isNaN(assayNomPct)) ||
      (assayLowPct !== undefined && Number.isNaN(assayLowPct)) ||
      (assayHighPct !== undefined && Number.isNaN(assayHighPct))
    ) {
      massValidationErrors.push(`${name}: invalid non-finite assay percentage.`);
      return;
    }

    if (isCommercialLabsa && !hasValidatedLabsaModel) {
      // Explicitly block commercial LABSA from pure MW=326.49 assumption before EW math runs
      reactants.push({
        id,
        name,
        role: 'PRIMARY_ACID',
        massKg: { nominal: massNom, lower: massLow, upper: massHigh },
        capacityModel: {
          kind: 'PURE_OR_EXPLICIT_EW',
          assayFraction: {
            nominal: assayNomPct !== undefined ? assayNomPct / 100 : null,
            lower: (assayLowPct ?? assayNomPct ?? 0) / 100,
            upper: (assayHighPct ?? assayNomPct ?? 0) / 100,
          },
          equivalentWeightGPerEq: {
            nominal: 326.49,
            lower: 326.49,
            upper: 326.49,
          },
        },
        provenance,
        isCommercialLabsa: true,
        hasValidatedLabsaCapacityModel: false,
      });
      return;
    }

    if (assayNomPct === undefined && (assayLowPct === undefined || assayHighPct === undefined)) {
      missingInputs.push(`Missing verified active assay for primary reactant "${name}".`);
      return;
    }

    const nomFrac = assayNomPct !== undefined ? assayNomPct / 100 : null;
    const lowFrac = (assayLowPct ?? (assayNomPct as number)) / 100;
    const highFrac = (assayHighPct ?? (assayNomPct as number)) / 100;

    if (lowFrac < 0 || highFrac > 1 || lowFrac > highFrac || (nomFrac !== null && (nomFrac < lowFrac || nomFrac > highFrac))) {
      massValidationErrors.push(
        `${name}: invalid active assay bounds [${(lowFrac * 100).toFixed(2)}%, ${(highFrac * 100).toFixed(2)}%].`
      );
      return;
    }

    const z = species.eqPerMole ?? 1;
    const ewCalc = calculateEquivalentWeightGPerEq(species.mw, z);
    if (!ewCalc.valid || ewCalc.equivalentWeightGPerEq === null) {
      massValidationErrors.push(`${name}: ${ewCalc.error}`);
      return;
    }

    const ewNom = ewNomInput ?? ewCalc.equivalentWeightGPerEq;
    const ewLow = ewLowInput ?? ewNom;
    const ewHigh = ewHighInput ?? ewNom;

    if (Number.isNaN(ewNom) || Number.isNaN(ewLow) || Number.isNaN(ewHigh)) {
      massValidationErrors.push(`${name}: invalid non-finite equivalentWeightGPerEq.`);
      return;
    }

    reactants.push({
      id,
      name,
      role: isPrimaryAcid ? 'PRIMARY_ACID' : 'PRIMARY_BASE',
      massKg: { nominal: massNom, lower: massLow, upper: massHigh },
      capacityModel: {
        kind: 'PURE_OR_EXPLICIT_EW',
        assayFraction: {
          nominal: nomFrac,
          lower: lowFrac,
          upper: highFrac,
        },
        equivalentWeightGPerEq: {
          nominal: ewNom,
          lower: ewLow,
          upper: ewHigh,
        },
        molecularWeightGPerMol: species.mw,
        reactiveFunctionalityEqPerMol: z,
      },
      provenance,
      isCommercialLabsa,
      hasValidatedLabsaCapacityModel: hasValidatedLabsaModel,
      assumeIndependentIntervals: ing.assumeIndependentIntervals,
      evidenceIndicatesCorrelatedVariation: ing.evidenceIndicatesCorrelatedVariation,
    });
  });

  return evaluateBoundedNeutralization({
    reactants,
    excludedChemistry,
    inertOrSolventIngredients,
    declaredBatchSizeKg,
    totalDeclaredFormulaMassKg,
    massValidationErrors,
    missingInputs,
    accountingMode: options.accountingMode,
    massBalanceTolerance: options.massBalanceTolerance,
    relativeTolerance: options.relativeTolerance,
  });
}

/**
 * Combines Phase 5B-2 bounded neutralization bounds with the authoritative
 * aqueous equilibrium pH solver (`PHEngineV2`) without replacing or modifying PHEngineV2.
 */
export function evaluateBoundedNeutralizationWithEquilibrium(
  ingredients: Array<FormulationIngredient | IngredientInput>,
  declaredBatchSizeKg: number = 100,
  adapterOptions: BoundedNeutralizationAdapterOptions = {},
  phOptions: PHCalculationOptions = {}
): BoundedNeutralizationWithEquilibriumResult {
  const neutralization = evaluateFormulationBoundedNeutralization(
    ingredients,
    declaredBatchSizeKg,
    adapterOptions
  );

  // Convert ingredients safely for PHEngineV2 without altering PHEngineV2 contract
  const phInputs: IngredientInput[] = (Array.isArray(ingredients) ? ingredients : []).map((raw: any) => {
    const out: IngredientInput = {
      id: raw?.id,
      name: raw?.name ?? '',
      category: raw?.category,
      function: raw?.function ?? raw?.role,
      density: raw?.density,
      purity: raw?.activeMatterPurity ?? raw?.purity,
    };
    if (raw?.rawKg !== undefined) out.rawKg = raw.rawKg;
    else if (raw?.weightKg !== undefined) out.weightKg = raw.weightKg;
    else {
      const pct = raw?.percentage ?? raw?.percent ?? raw?.percentageInFormula ?? raw?.rawPercent;
      out.rawPercent = pct === undefined || pct === null || String(pct).trim() === '' ? Number.NaN : Number(pct);
    }
    const active = raw?.activeMatterPct ?? raw?.activePercent ?? raw?.activeMatterPurity;
    if (active !== undefined && active !== null) out.activePercent = active;
    return out;
  });

  const equilibriumPH = PHEngineV2.calculatePH(phInputs, declaredBatchSizeKg, phOptions);

  return {
    neutralization,
    equilibriumPH,
    authoritativeEquilibriumAuthority: 'PHEngineV2',
    releaseEligible: false,
  };
}
