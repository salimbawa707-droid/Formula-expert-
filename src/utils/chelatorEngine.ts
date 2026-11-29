import { FormulationIngredient } from '../types';
import { normalizeProductCategory } from '../domain/productTaxonomy';
import { validateActiveMatterInput } from './activeMatterInputGuard';
import { lookupScientificEvidenceRecord } from '../data/scientificEvidenceRegistry';

export type ChelationMechanism = 
  | 'CHELATION' 
  | 'SEQUESTRATION' 
  | 'BUILDER_COMPLEXATION' 
  | 'ION_EXCHANGE' 
  | 'PRECIPITATION_BUFFERING'
  | 'NONE';

export type ChelatorScientificStatus = 
  | 'VERIFIED_THEORETICAL' 
  | 'VERIFIED_COMMERCIAL_GRADE' 
  | 'EMPIRICAL' 
  | 'ESTIMATED' 
  | 'INSUFFICIENT_DATA';

export interface ValidatedChelatorCapacity {
  capacityMgCaCO3PerGram: number | null;
  status: 'VALID' | 'INSUFFICIENT_DATA';
  evidenceId?: string;
  reason?: string;
}

export function validateChelatorCapacity(
  capacity: number | null | undefined,
  evidenceId?: string,
  expectedActiveMatterPct?: number
): ValidatedChelatorCapacity {
  const registeredSpecies = evidenceId
    ? AUTHORITATIVE_CHELATOR_DATABASE.find(species => species.evidenceId === evidenceId)
    : undefined;
  const evidenceRecord = lookupScientificEvidenceRecord(evidenceId);
  const identityMatches =
    !!registeredSpecies &&
    !!evidenceRecord &&
    evidenceRecord.ingredientId === registeredSpecies.id &&
    evidenceRecord.commercialGradeId === registeredSpecies.commercialGradeId &&
    evidenceRecord.capacityBasis === registeredSpecies.capacityBasis &&
    Math.abs(evidenceRecord.capacityValue - registeredSpecies.effectiveCommercialCapacityMgPerG) <= 0.02;
  const expectedCapacity = registeredSpecies && identityMatches
    ? (
        expectedActiveMatterPct === undefined || expectedActiveMatterPct === registeredSpecies.activeDefault
          ? registeredSpecies.effectiveCommercialCapacityMgPerG
          : calculateCommercialCapacity({
              theoreticalActiveCapacityMgPerG: registeredSpecies.theoreticalActiveCapacityMgPerG,
              activeMatterPct: expectedActiveMatterPct
            })
      )
    : null;
  if (
    typeof capacity !== 'number' ||
    !Number.isFinite(capacity) ||
    capacity <= 0 ||
    !registeredSpecies ||
    expectedCapacity === null ||
    !Number.isFinite(expectedCapacity) ||
    Math.abs(capacity - expectedCapacity) > 0.02
  ) {
    return {
      capacityMgCaCO3PerGram: null,
      status: 'INSUFFICIENT_DATA',
      reason: !identityMatches ? 'CHELATOR_EVIDENCE_IDENTITY_OR_BASIS_MISMATCH' : 'CHELATOR_CAPACITY_OR_EVIDENCE_UNAVAILABLE'
    };
  }

  return {
    capacityMgCaCO3PerGram: capacity,
    status: 'VALID',
    evidenceId
  };
}

/**
 * Shared declaration detector for the chelation engine and its consumers.
 * This detects that an ingredient claims an explicit chelation/sequestration role;
 * it does NOT resolve identity or assign a binding capacity.
 */
export function isDeclaredChelatorIngredient(input: {
  name?: unknown;
  role?: unknown;
  category?: unknown;
}): boolean {
  const rawName = String(input.name ?? '').trim().toLowerCase();
  const declaredRoles = [input.role, input.category]
    .filter(value => value !== undefined && value !== null)
    .map(value => String(value).trim().toLowerCase())
    .join(' ');

  return (
    /chelat|sequest/i.test(declaredRoles) ||
    /chelat|sequest|citrate|glda|mgda|edta|dtpa|stpp|tripolyphosphate|phosphonate|hedp|zeolite|polyacrylate|polycarboxylate|phosphate|gluconate/i.test(rawName)
  );
}

export function isValidChelationCapacity(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export interface CommercialCapacityInput {
  theoreticalActiveCapacityMgPerG: number;
  activeMatterPct: number;
  hydrationWaterPct?: number;
}

export function calculateCommercialCapacity(input: CommercialCapacityInput): number | null {
  if (
    typeof input.theoreticalActiveCapacityMgPerG !== 'number' ||
    !Number.isFinite(input.theoreticalActiveCapacityMgPerG) ||
    input.theoreticalActiveCapacityMgPerG <= 0 ||
    typeof input.activeMatterPct !== 'number' ||
    !Number.isFinite(input.activeMatterPct) ||
    input.activeMatterPct < 0 ||
    input.activeMatterPct > 100
  ) {
    return null;
  }
  return Number(((input.theoreticalActiveCapacityMgPerG * input.activeMatterPct) / 100).toFixed(2));
}

export interface ChelatorEvidenceInput {
  evidenceId?: string | null;
  citation?: string | null;
  status?: string | null;
}

export function validateChelatorEvidence(input: ChelatorEvidenceInput): {
  verified: boolean;
  status: 'VALID' | 'INSUFFICIENT_DATA';
  reason?: string;
} {
  const registeredSpecies = input.evidenceId
    ? AUTHORITATIVE_CHELATOR_DATABASE.find(species => species.evidenceId === input.evidenceId)
    : undefined;
  if (
    !registeredSpecies ||
    !input.citation?.trim() ||
    input.citation.trim() !== registeredSpecies.citation ||
    input.status !== registeredSpecies.scientificStatus
  ) {
    return {
      verified: false,
      status: 'INSUFFICIENT_DATA',
      reason: 'EVIDENCE_ID_CITATION_OR_STATUS_NOT_REGISTERED'
    };
  }
  return {
    verified: true,
    status: 'VALID'
  };
}

export interface ChelatorSpecies {
  id: string;
  name: string;
  chemicalName: string;
  chemicalFormula: string;
  chemicalForm: string; // 'Aqueous Solution' | 'Crystalline Powder' | 'Granular Powder'
  hydrationState: string; // 'Anhydrous' | 'Dihydrate' | 'Tetrahydrate' | 'Aqueous Solution'
  molecularWeight: number; // g/mol of active salt/acid
  activeDefault: number; // % active in standard commercial grade
  mechanism: ChelationMechanism;
  stoichiometricRatio: number; // mol Ca2+ bound per mol chelator
  theoreticalActiveCapacityMgPerG: number; // mg CaCO3 / g pure active chelator
  effectiveCommercialCapacityMgPerG: number; // mg CaCO3 / g commercial product
  scientificStatus: ChelatorScientificStatus;
  provenance: 'AUTHORITATIVE' | 'CALCULATED' | 'ESTIMATED';
  phOperatingRange: { min: number; max: number; optimal: number };
  phDependencyNotes: string;
  citation: string;
  commercialGradeId?: string;
  evidenceId?: string;
  capacityBasis?: 'ACTIVE_MATERIAL' | 'COMMERCIAL_PRODUCT';
}

/**
 * Standard stoichiometric CaCO3 molecular weight constant (g/mol)
 * MW = 40.078 (Ca) + 12.0107 (C) + 3 * 15.9994 (O) = 100.0869 g/mol
 */
export const MW_CACO3 = 100.0869;

/**
 * Water Hardness Scenarios (mg/L as CaCO3 / ppm)
 */
export type WaterHardnessScenarioId = 'SOFT' | 'MODERATE' | 'HARD' | 'VERY_HARD' | 'CUSTOM';

export interface WaterHardnessScenario {
  id: WaterHardnessScenarioId;
  label: string;
  hardnessPpm: number | null; // mg/L as CaCO3; null for an unfilled custom scenario
  mgCaCO3PerLiter: number | null;
  description: string;
}

export const WATER_HARDNESS_SCENARIOS: Record<WaterHardnessScenarioId, WaterHardnessScenario> = {
  SOFT: {
    id: 'SOFT',
    label: 'Soft Water (50 mg/L as CaCO3)',
    hardnessPpm: 50,
    mgCaCO3PerLiter: 50,
    description: 'Low multivalent ion concentration (< 60 mg/L CaCO3 equiv).'
  },
  MODERATE: {
    id: 'MODERATE',
    label: 'Moderate Water (150 mg/L as CaCO3)',
    hardnessPpm: 150,
    mgCaCO3PerLiter: 150,
    description: 'Standard municipal water hardness (60 - 150 mg/L CaCO3 equiv).'
  },
  HARD: {
    id: 'HARD',
    label: 'Hard Water (300 mg/L as CaCO3)',
    hardnessPpm: 300,
    mgCaCO3PerLiter: 300,
    description: 'Elevated calcium/magnesium load (150 - 300 mg/L CaCO3 equiv).'
  },
  VERY_HARD: {
    id: 'VERY_HARD',
    label: 'Very Hard Water (500 mg/L as CaCO3)',
    hardnessPpm: 500,
    mgCaCO3PerLiter: 500,
    description: 'Severe mineral hardness load (> 300 mg/L CaCO3 equiv).'
  },
  CUSTOM: {
    id: 'CUSTOM',
    label: 'Custom Water Hardness — enter a measured value',
    hardnessPpm: null,
    mgCaCO3PerLiter: null,
    description: 'No representative value is assumed; enter the measured hardness.'
  }
};

/**
 * Product-Specific Hardness Policy
 * Defines whether hardness control is applicable, along with canonical wash liquor volumes and product dosages.
 */
export interface ProductHardnessPolicy {
  requiresHardnessControl: boolean;
  defaultWashVolumeL: number;
  defaultDoseGrams: number;
  defaultSafetyMarginPct: number;
  description: string;
}

export const PRODUCT_HARDNESS_POLICIES: Record<string, ProductHardnessPolicy> = {
  LAUNDRY_LIQUID: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 25,
    description: 'High hardness control required to protect anionic surfactant micellar detergency in drum wash.'
  },
  LAUNDRY_POWDER: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 30,
    defaultSafetyMarginPct: 25,
    description: 'Inorganic builder, zeolite ion-exchange, and soluble chelator water softening system.'
  },
  DISHWASH_MANUAL: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 10,
    defaultSafetyMarginPct: 20,
    description: 'Sink immersion detergency and foam stability in hard tap water.'
  },
  DISHWASH_AUTOMATIC: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 30,
    description: 'Critical machine dishwashing anti-spotting and scale prevention builder system.'
  },
  DISHWASH_AUTO_RINSE_AID: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 5,
    defaultSafetyMarginPct: 0,
    description: 'Surfactant sheet-rinse aid without primary builder requirement.'
  },
  FLOOR_CLEANER: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 25,
    defaultSafetyMarginPct: 20,
    description: 'Bucket dilution streak-free mop cleaning with calcium tolerance.'
  },
  MULTIPURPOSE_CLEANER: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 20,
    description: 'Dilutable multi-surface hard water soil saponification and dispersion.'
  },
  TOILET_CLEANER: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 1,
    defaultDoseGrams: 50,
    defaultSafetyMarginPct: 0,
    description: 'Direct acidic lime dissolution; does not use wash-liquor sequestration.'
  },
  TOILET_CLEANER_MINERAL_ACID: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 1,
    defaultDoseGrams: 50,
    defaultSafetyMarginPct: 0,
    description: 'Strong mineral acid scale dissolution.'
  },
  TOILET_CLEANER_ORGANIC_ACID: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 1,
    defaultDoseGrams: 50,
    defaultSafetyMarginPct: 0,
    description: 'Organic acid scale dissolution.'
  },
  BATHROOM_CLEANER: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 20,
    description: 'Soap scum and lime-scale sequestration and foam cleaning.'
  },
  BATHROOM_CLEANER_ACID_FREE_DISINFECTANT: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 0,
    description: 'Disinfectant quaternary formulation without builder scale demand.'
  },
  GLASS_CLEANER: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 1,
    defaultDoseGrams: 5,
    defaultSafetyMarginPct: 0,
    description: 'RTU streak-free spray; avoids high builder salts to prevent film residue.'
  },
  FABRIC_SOFTENER: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 25,
    defaultSafetyMarginPct: 0,
    description: 'Cationic rinse cycle conditioning; uncoupled from detergent chelation.'
  },
  HAND_WASH: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 2,
    defaultDoseGrams: 3,
    defaultSafetyMarginPct: 0,
    description: 'Skin cleansing rinse; mild surfactant formula without heavy builders.'
  },
  KITCHEN_DEGREASER: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 5,
    defaultDoseGrams: 25,
    defaultSafetyMarginPct: 20,
    description: 'Alkaline builder and solvent degreasing with saponification support.'
  },
  CAR_SHAMPOO: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 30,
    defaultSafetyMarginPct: 20,
    description: 'High-lubricity bucket wash preventing calcium water spotting.'
  },
  CAR_SHAMPOO_TOUCHLESS_ALKALINE: {
    requiresHardnessControl: true,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 30,
    defaultSafetyMarginPct: 20,
    description: 'Touchless snow foam high-chelating traffic film remover.'
  },
  UNKNOWN_PRODUCT_CATEGORY: {
    requiresHardnessControl: false,
    defaultWashVolumeL: 10,
    defaultDoseGrams: 20,
    defaultSafetyMarginPct: 0,
    description: 'Unknown product category: Hardness policy cannot be determined without valid category.'
  }
};

/**
 * Returns the product hardness policy for a given product category or specification profile ID.
 */
export function getProductHardnessPolicy(categoryIdOrName?: string): ProductHardnessPolicy {
  if (!categoryIdOrName) {
    return PRODUCT_HARDNESS_POLICIES.UNKNOWN_PRODUCT_CATEGORY;
  }
  const norm = normalizeProductCategory(categoryIdOrName);
  if (norm !== 'UNKNOWN_PRODUCT_CATEGORY' && PRODUCT_HARDNESS_POLICIES[norm]) {
    return PRODUCT_HARDNESS_POLICIES[norm];
  }
  const key = categoryIdOrName.toUpperCase().trim().replace(/[\s-]+/g, '_');
  
  if (PRODUCT_HARDNESS_POLICIES[key]) {
    return PRODUCT_HARDNESS_POLICIES[key];
  }

  // Sub-profile fallback matching
  if (key.includes('GLASS')) return PRODUCT_HARDNESS_POLICIES.GLASS_CLEANER;
  if (key.includes('TOILET')) return PRODUCT_HARDNESS_POLICIES.TOILET_CLEANER;
  if (key.includes('SOFTENER')) return PRODUCT_HARDNESS_POLICIES.FABRIC_SOFTENER;
  if (key.includes('HAND')) return PRODUCT_HARDNESS_POLICIES.HAND_WASH;
  if (key.includes('RINSE_AID')) return PRODUCT_HARDNESS_POLICIES.DISHWASH_AUTO_RINSE_AID;
  if (key.includes('POWDER')) return PRODUCT_HARDNESS_POLICIES.LAUNDRY_POWDER;
  if (key.includes('DISHWASH_AUTO') || key.includes('AUTOMATIC_DISH')) return PRODUCT_HARDNESS_POLICIES.DISHWASH_AUTOMATIC;
  if (key.includes('DISH')) return PRODUCT_HARDNESS_POLICIES.DISHWASH_MANUAL;
  if (key.includes('FLOOR')) return PRODUCT_HARDNESS_POLICIES.FLOOR_CLEANER;
  if (key.includes('CAR')) return PRODUCT_HARDNESS_POLICIES.CAR_SHAMPOO;
  if (key.includes('DEGREASER') || key.includes('KITCHEN')) return PRODUCT_HARDNESS_POLICIES.KITCHEN_DEGREASER;
  if (key.includes('BATHROOM')) return PRODUCT_HARDNESS_POLICIES.BATHROOM_CLEANER;

  return PRODUCT_HARDNESS_POLICIES.UNKNOWN_PRODUCT_CATEGORY;
}

/**
 * Comprehensive Chelator & Builder Scientific Database
 * Stoichiometric basis: 1 mol Ca2+ (100.0869 g CaCO3 equiv) per mol stoichiometric binding site.
 */
export const AUTHORITATIVE_CHELATOR_DATABASE: ChelatorSpecies[] = [
  {
    id: 'glda-47',
    name: 'GLDA 47% Liquid (Dissolvine GL-47)',
    chemicalName: 'Tetrasodium N,N-bis(carboxymethyl)-L-glutamate (Na4GLDA)',
    chemicalFormula: 'C9H9NO8Na4',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 351.13,
    activeDefault: 47,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 285.04,
    effectiveCommercialCapacityMgPerG: 137,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 6.0, max: 12.0, optimal: 9.0 },
    phDependencyNotes: 'High conditional stability (log K ~ 5.2). Retains strong chelation across pH 6.5 to 12.0.',
    citation: 'Dissolvine GL-47-S Technical Specification & EU Ecolabel Standard',
    commercialGradeId: 'GLDA-47-S',
    evidenceId: 'EVID-GLDA-47-SPEC',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'glda-99',
    name: 'GLDA 99% Powder',
    chemicalName: 'Tetrasodium N,N-bis(carboxymethyl)-L-glutamate Powder',
    chemicalFormula: 'C9H9NO8Na4',
    chemicalForm: 'Crystalline Powder',
    hydrationState: 'Anhydrous',
    molecularWeight: 351.13,
    activeDefault: 99,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 285.04,
    effectiveCommercialCapacityMgPerG: 282,
    scientificStatus: 'VERIFIED_THEORETICAL',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 6.0, max: 12.0, optimal: 9.0 },
    phDependencyNotes: 'Pure crystalline powder form. High calcium binding at neutral-alkaline pH.',
    citation: 'Dissolvine GL Master Specification',
    commercialGradeId: 'GLDA-99-P',
    evidenceId: 'EVID-GLDA-99-SPEC',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'mgda-38',
    name: 'MGDA 38% Liquid (Trilon M)',
    chemicalName: 'Trisodium Methylglycinediacetate (Na3MGDA)',
    chemicalFormula: 'C5H6NO6Na3',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 271.09,
    activeDefault: 38,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 369.20,
    effectiveCommercialCapacityMgPerG: 155,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.0, max: 12.5, optimal: 10.0 },
    phDependencyNotes: 'Fast kinetic sequestration rate; optimal for high-temperature and short-cycle machine washing.',
    citation: 'Trilon M Technical Bulletin & BASF Chelation Guide',
    commercialGradeId: 'TRILON-M-LIQ',
    evidenceId: 'EVID-MGDA-38-SPEC',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'mgda-40',
    name: 'MGDA 40% Liquid',
    chemicalName: 'Trisodium Methylglycinediacetate (Na3MGDA 40%)',
    chemicalFormula: 'C5H6NO6Na3',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 271.09,
    activeDefault: 40,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 369.20,
    effectiveCommercialCapacityMgPerG: 155,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.0, max: 12.5, optimal: 10.0 },
    phDependencyNotes: 'Standard 40% aqueous concentrate for automated dispensing and laundry compounding.',
    citation: 'Trilon M Liquid 40% Technical Data',
    commercialGradeId: 'MGDA-40-LIQ',
    evidenceId: 'EVID-MGDA-40-SPEC',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'citrate-dihydrate',
    name: 'Sodium Citrate Dihydrate',
    chemicalName: 'Trisodium Citrate Dihydrate (Na3C6H5O7 · 2H2O)',
    chemicalFormula: 'Na3C6H5O7·2H2O',
    chemicalForm: 'Crystalline Powder',
    hydrationState: 'Dihydrate',
    molecularWeight: 294.10,
    activeDefault: 100,
    mechanism: 'BUILDER_COMPLEXATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 340.32,
    effectiveCommercialCapacityMgPerG: 150,
    scientificStatus: 'EMPIRICAL',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.5, max: 10.5, optimal: 8.5 },
    phDependencyNotes: 'Binding efficiency is pH-dependent (log K ~ 3.5-4.5); chelation weakens below pH 7.0 due to carboxylate protonation.',
    citation: 'HERA Project Eco-Safety Evaluation for Trisodium Citrate',
    commercialGradeId: 'SODIUM-CITRATE-DIHYDRATE-COMM',
    evidenceId: 'EVID-CITRATE-DIHYDRATE-HERA',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'citrate-anhydrous',
    name: 'Sodium Citrate Anhydrous',
    chemicalName: 'Trisodium Citrate Anhydrous (Na3C6H5O7)',
    chemicalFormula: 'Na3C6H5O7',
    chemicalForm: 'Crystalline Powder',
    hydrationState: 'Anhydrous',
    molecularWeight: 258.07,
    activeDefault: 100,
    mechanism: 'BUILDER_COMPLEXATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 387.83,
    effectiveCommercialCapacityMgPerG: 170,
    scientificStatus: 'EMPIRICAL',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.5, max: 10.5, optimal: 8.5 },
    phDependencyNotes: 'High-purity anhydrous builder salt.',
    citation: 'Industrial Citrates Standard',
    commercialGradeId: 'SODIUM-CITRATE-ANHYDROUS-COMM',
    evidenceId: 'EVID-CITRATE-ANHYDROUS-STD',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'gluconate',
    name: 'Sodium Gluconate',
    chemicalName: 'Sodium D-gluconate (NaC6H11O7)',
    chemicalFormula: 'NaC6H11O7',
    chemicalForm: 'Granular Powder',
    hydrationState: 'Anhydrous',
    molecularWeight: 218.14,
    activeDefault: 100,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 458.82,
    effectiveCommercialCapacityMgPerG: 76,
    scientificStatus: 'EMPIRICAL',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 9.0, max: 14.0, optimal: 11.5 },
    phDependencyNotes: 'Weak calcium chelation below pH 9.0; powerful heavy-metal (Fe3+) chelation in caustic CIP solutions (pH > 11).',
    citation: 'Jungbunzlauer Sodium Gluconate Detergency Guide',
    commercialGradeId: 'SODIUM-GLUCONATE-GRANULAR',
    evidenceId: 'EVID-GLUCONATE-JUNGBUNZLAUER',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'edta-liquid',
    name: 'Tetrasodium EDTA 39% Liquid',
    chemicalName: 'Tetrasodium Ethylenediaminetetraacetate Aqueous',
    chemicalFormula: 'C10H12N2O8Na4',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 380.17,
    activeDefault: 39,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 263.27,
    effectiveCommercialCapacityMgPerG: 103,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.0, max: 13.0, optimal: 10.0 },
    phDependencyNotes: 'High stability constant (log K = 10.7). Broad pH operating window.',
    citation: 'Versene 100 Technical Bulletin',
    commercialGradeId: 'EDTA-4NA-39-LIQ',
    evidenceId: 'EVID-EDTA-39-VERSENE',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'edta-powder',
    name: 'EDTA Tetrasodium / 99% Powder',
    chemicalName: 'Tetrasodium Ethylenediaminetetraacetate Solid (Na4EDTA)',
    chemicalFormula: 'C10H12N2O8Na4',
    chemicalForm: 'Crystalline Powder',
    hydrationState: 'Anhydrous',
    molecularWeight: 380.17,
    activeDefault: 99,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 263.27,
    effectiveCommercialCapacityMgPerG: 220,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 7.0, max: 13.0, optimal: 10.0 },
    phDependencyNotes: 'Solid tetrasodium salt. Highly effective across wide pH and water hardness ranges.',
    citation: 'Industrial Chelation Standard (Dow Chemical)',
    commercialGradeId: 'EDTA-4NA-99-POWDER',
    evidenceId: 'EVID-EDTA-99-DOW',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'dtpa',
    name: 'DTPA Pentasodium',
    chemicalName: 'Pentasodium Diethylenetriaminepentaacetate',
    chemicalFormula: 'C14H18N3O10Na5',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 503.26,
    activeDefault: 40,
    mechanism: 'CHELATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 198.88,
    effectiveCommercialCapacityMgPerG: 200,
    scientificStatus: 'ESTIMATED',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 8.0, max: 13.0, optimal: 10.5 },
    phDependencyNotes: 'Specialized peroxide bleach stabilizer and transition metal sequestrant.',
    citation: 'Versenex 80 Technical Guide',
    commercialGradeId: 'DTPA-5NA-40-LIQ',
    evidenceId: 'EVID-DTPA-40-VERSENEX',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'stpp',
    name: 'Sodium Tripolyphosphate (STPP 94%)',
    chemicalName: 'Pentasodium Triphosphate (Na5P3O10)',
    chemicalFormula: 'Na5P3O10',
    chemicalForm: 'Granular Powder',
    hydrationState: 'Anhydrous',
    molecularWeight: 367.86,
    activeDefault: 94,
    mechanism: 'BUILDER_COMPLEXATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 272.08,
    effectiveCommercialCapacityMgPerG: 180,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 8.5, max: 11.5, optimal: 10.0 },
    phDependencyNotes: 'Primary inorganic builder in laundry powders; combines sequestering, buffering, and soil dispersion.',
    citation: 'Inorganic Detergent Builders Handbook',
    commercialGradeId: 'STPP-94-GRANULAR',
    evidenceId: 'EVID-STPP-94-HANDBOOK',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'zeolite-4a',
    name: 'Zeolite 4A Builder Powder',
    chemicalName: 'Sodium Aluminosilicate Zeolite 4A',
    chemicalFormula: 'Na12[(AlO2)12(SiO2)12]·27H2O',
    chemicalForm: 'Fine Powder',
    hydrationState: 'Hydrated',
    molecularWeight: 2190.0,
    activeDefault: 100,
    mechanism: 'ION_EXCHANGE',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 150.0,
    effectiveCommercialCapacityMgPerG: 110,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 8.0, max: 12.0, optimal: 10.0 },
    phDependencyNotes: 'Heterogeneous Ca2+ ion exchange in alkaline wash liquor; requires liquid/surfactant dispersion.',
    citation: 'Zeolite A in Detergent Applications Standard',
    commercialGradeId: 'ZEOLITE-4A-FINE',
    evidenceId: 'EVID-ZEOLITE-4A-STD',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'hedp',
    name: 'HEDP / Etidronate',
    chemicalName: '1-Hydroxyethylidene-1,1-diphosphonic acid',
    chemicalFormula: 'C2H8O7P2',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 206.03,
    activeDefault: 60,
    mechanism: 'SEQUESTRATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 485.79,
    effectiveCommercialCapacityMgPerG: 250,
    scientificStatus: 'VERIFIED_COMMERCIAL_GRADE',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 2.0, max: 12.0, optimal: 8.0 },
    phDependencyNotes: 'Operates as sub-stoichiometric threshold crystallization inhibitor for CaCO3 scale prevention.',
    citation: 'Phosphonate Chelation & Threshold Scale Inhibition Bulletin',
    commercialGradeId: 'HEDP-60-AQ',
    evidenceId: 'EVID-HEDP-60-BULLETIN',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  },
  {
    id: 'polycarboxylate',
    name: 'Sodium Polyacrylate / Polycarboxylate',
    chemicalName: 'Sodium Polyacrylate Co-builder',
    chemicalFormula: '(C3H3NaO2)n',
    chemicalForm: 'Aqueous Solution',
    hydrationState: 'Aqueous Solution',
    molecularWeight: 4500.0,
    activeDefault: 45,
    mechanism: 'SEQUESTRATION',
    stoichiometricRatio: 1.0,
    theoreticalActiveCapacityMgPerG: 300.0,
    effectiveCommercialCapacityMgPerG: 200,
    scientificStatus: 'EMPIRICAL',
    provenance: 'AUTHORITATIVE',
    phOperatingRange: { min: 6.5, max: 12.0, optimal: 9.5 },
    phDependencyNotes: 'Dispersing agent and threshold crystal growth inhibitor preventing calcium precipitation redeposition.',
    citation: 'Polymeric Co-Builders Detergent Technology Handbook',
    commercialGradeId: 'POLYACRYLATE-45-AQ',
    evidenceId: 'EVID-POLYCARBOXYLATE-HANDBOOK',
    capacityBasis: 'COMMERCIAL_PRODUCT'
  }
];

/**
 * Returns the effective binding capacity (in mg CaCO3 bound per gram of ingredient).
 * Supports explicit active percentage overrides or canonical benchmark matching.
 */
export function getChelatorBindingCapacity(
  name: string,
  _explicitActive?: number
): ValidatedChelatorCapacity {
  const n = (name || "").toLowerCase().trim();
  if (!n) {
    return {
      capacityMgCaCO3PerGram: null,
      status: 'INSUFFICIENT_DATA',
      reason: 'INGREDIENT_NAME_MISSING'
    };
  }

  // 1. Specific ID match
  let matchedSpecies = AUTHORITATIVE_CHELATOR_DATABASE.find(s => n === s.id);

  // 2. Exact name match
  if (!matchedSpecies) {
    matchedSpecies = AUTHORITATIVE_CHELATOR_DATABASE.find(s => n === s.name.toLowerCase());
  }

  // 3. Documented Alias / Brand match
  if (!matchedSpecies) {
    if (n === 'sodium citrate' || n === 'citrate' || n === 'trisodium citrate') {
      return {
        capacityMgCaCO3PerGram: null,
        status: 'INSUFFICIENT_DATA',
        reason: 'AMBIGUOUS_CITRATE_HYDRATION_GRADE'
      };
    }
    matchedSpecies = AUTHORITATIVE_CHELATOR_DATABASE.find(s => 
      n.includes(s.id) || 
      n.includes(s.name.toLowerCase()) ||
      (s.id === 'glda-47' && (n.includes('glda-47') || n.includes('glda 47') || n.includes('gl-47'))) ||
      (s.id === 'mgda-38' && (n.includes('mgda 38') || n.includes('mgda') || n.includes('trilon'))) ||
      (s.id === 'citrate-dihydrate' && (n.includes('citrate dihydrate') || n.includes('sodium citrate dihydrate') || n.includes('trisodium citrate dihydrate'))) ||
      (s.id === 'citrate-anhydrous' && (n.includes('citrate anhydrous') || n.includes('sodium citrate anhydrous') || n.includes('trisodium citrate anhydrous'))) ||
      (s.id === 'gluconate' && (n.includes('gluconate') || n.includes('gluconic'))) ||
      (s.id === 'edta-powder' && n.includes('edta') && (n.includes('powder') || n.includes('solid') || n.includes('99') || n.includes('crystalline'))) ||
      (s.id === 'edta-liquid' && n.includes('edta') && (n.includes('liquid') || n.includes('aqueous') || n.includes('39') || n.includes('40'))) ||
      (s.id === 'stpp' && (n.includes('stpp') || n.includes('tripolyphosphate') || n.includes('pentasodium triphosphate'))) ||
      (s.id === 'zeolite-4a' && n.includes('zeolite')) ||
      (s.id === 'hedp' && (n.includes('hedp') || n.includes('etidronate'))) ||
      (s.id === 'polycarboxylate' && (n.includes('polycarboxylate') || n.includes('polyacrylate') || n.includes('copolymer')))
    );
  }

  if (!matchedSpecies || matchedSpecies.scientificStatus === 'INSUFFICIENT_DATA') {
    return {
      capacityMgCaCO3PerGram: null,
      status: 'INSUFFICIENT_DATA',
      reason: 'CHELATOR_CAPACITY_NOT_FOUND_OR_UNSUPPORTED'
    };
  }

  if (
    !matchedSpecies.commercialGradeId?.trim() ||
    !matchedSpecies.evidenceId?.trim() ||
    !matchedSpecies.capacityBasis
  ) {
    return {
      capacityMgCaCO3PerGram: null,
      status: 'INSUFFICIENT_DATA',
      reason: 'EXACT_GRADE_AND_TRACEABLE_CAPACITY_EVIDENCE_REQUIRED'
    };
  }

  if (_explicitActive !== undefined && typeof _explicitActive === 'number' && Number.isFinite(_explicitActive) && _explicitActive >= 0 && _explicitActive <= 100) {
    if (_explicitActive === 0) {
      return {
        capacityMgCaCO3PerGram: 0,
        status: 'VALID',
        evidenceId: matchedSpecies.evidenceId
      };
    }
    // Preserve the verified commercial-grade capacity when the explicit assay
    // equals the database's documented grade. Re-deriving it from a theoretical
    // pure-salt value would replace the verified 137 mg/g GLDA-47 benchmark
    // with a lower theoretical estimate (double-discounting the commercial basis).
    if (_explicitActive === matchedSpecies.activeDefault) {
      return validateChelatorCapacity(
        matchedSpecies.effectiveCommercialCapacityMgPerG,
        matchedSpecies.evidenceId
      );
    }
    const scaled = calculateCommercialCapacity({
      theoreticalActiveCapacityMgPerG: matchedSpecies.theoreticalActiveCapacityMgPerG,
      activeMatterPct: _explicitActive
    });
    return validateChelatorCapacity(scaled, matchedSpecies.evidenceId, _explicitActive);
  }

  return validateChelatorCapacity(
    matchedSpecies.effectiveCommercialCapacityMgPerG,
    matchedSpecies.evidenceId
  );
}

/**
 * Calculates raw water hardness load in mg CaCO3.
 * Hardness Load (mg CaCO3) = Hardness (ppm or mg/L CaCO3) * Water Volume (L).
 */
export function calculateWaterHardnessLoad(hardnessPpm: number, washVolumeL?: number): number {
  if (
    typeof hardnessPpm !== 'number' || !Number.isFinite(hardnessPpm) || hardnessPpm < 0 ||
    typeof washVolumeL !== 'number' || !Number.isFinite(washVolumeL) || washVolumeL <= 0
  ) return Number.NaN;
  return hardnessPpm * washVolumeL; // mg CaCO3
}

export interface FormulationChelationIngredientDetail {
  name: string;
  percentage: number;
  massGrams: number;
  batchMassGrams: number;
  bindingCapacityMgPerG: number;
  boundCaCO3Mg: number;
  batchBoundCaCO3Grams: number;
  mechanism: ChelationMechanism;
  activeMatterPct?: number;
  molecularWeight?: number;
  moles?: number;
  stoichiometricRatio?: number;
  provenance: 'AUTHORITATIVE' | 'CALCULATED' | 'ESTIMATED';
  source?: string;
}

export interface FormulationChelationCapacityResult {
  totalSequestrationMg: number;
  batchSequestrationGrams: number;
  chelationCapacityMg: number; // Soluble aminopolycarboxylates (GLDA, MGDA, EDTA, DTPA, gluconate)
  builderCapacityMg: number; // Builders & ion exchangers (Citrate, STPP, Zeolite, Polycarboxylates)
  details: FormulationChelationIngredientDetail[];
  chelatorCount: number;
  unknownChelatorCount: number;
  hasUnknownChelators: boolean;
  invalidIngredientCount: number;
  status: 'COMPLETE' | 'INSUFFICIENT_DATA';
}

/**
 * Calculates total CaCO3 sequestration capacity of a formulation in a single wash dose.
 * Correctly distinguishes:
 * - Soluble chelation (GLDA, MGDA, EDTA, DTPA, Gluconate)
 * - Builder sequestration / ion exchange (Citrate, STPP, Zeolite, Polycarboxylates)
 * - Per-dose capacity (mg CaCO3) vs Entire batch capacity (grams CaCO3)
 */
export function calculateFormulationChelationCapacity(
  ingredients: FormulationIngredient[],
  washDoseGrams?: number,
  batchSizeKg?: number
): FormulationChelationCapacityResult {
  const ings = Array.isArray(ingredients) ? ingredients : [];
  const doseIsValid = typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0;
  const batchIsValid = typeof batchSizeKg === 'number' && Number.isFinite(batchSizeKg) && batchSizeKg > 0;
  const dose = doseIsValid ? washDoseGrams : Number.NaN;
  const batchKg = batchIsValid ? batchSizeKg : Number.NaN;

  let totalSequestrationMg = 0;
  let batchSequestrationGrams = 0;
  let chelationCapacityMg = 0;
  let builderCapacityMg = 0;
  let chelatorCount = 0;
  let unknownChelatorCount = 0;
  let invalidIngredientCount = 0;

  const details: FormulationChelationIngredientDetail[] = ings.map(ing => {
    const rawName = ing?.name || 'Unknown';
    const rawPct = (ing as any)?.percentage ?? (ing as any)?.percent ?? (ing as any)?.percentageInFormula;
    const pct = rawPct === undefined || rawPct === null || (typeof rawPct === 'string' && rawPct.trim() === '')
      ? Number.NaN
      : Number(rawPct);
    const validPct = Number.isFinite(pct) && pct >= 0 && pct <= 100 ? pct : Number.NaN;
    const hasValidPct = Number.isFinite(validPct);
    if (!hasValidPct) invalidIngredientCount++;
    const massGrams = hasValidPct ? (validPct / 100) * dose : Number.NaN;
    const batchMassGrams = hasValidPct ? (validPct / 100) * batchKg * 1000 : Number.NaN;

    const explicitActive = (ing as any)?.activeMatterPct ?? (ing as any)?.activePercent ?? (ing as any)?.purity;
    const validation = validateActiveMatterInput(explicitActive);
    // Do not silently resolve an ambiguous citrate hydration grade as dihydrate.
    // getChelatorBindingCapacity is the single authority for grade identity and evidence.
    const capacityResult = getChelatorBindingCapacity(rawName, validation.status === 'VALID' ? validation.value! : undefined);
    const isDeclaredChelator = isDeclaredChelatorIngredient({
      name: rawName,
      role: (ing as any)?.role,
      category: (ing as any)?.category
    });
    const hasVerifiedCapacity =
      capacityResult.status === 'VALID' &&
      typeof capacityResult.capacityMgCaCO3PerGram === 'number' &&
      Number.isFinite(capacityResult.capacityMgCaCO3PerGram);
    // Zero is reserved for non-chelating matrix ingredients or a verified
    // zero-active grade. An unresolved declared chelator is explicitly NaN.
    const bindingCapacityMgPerG = hasVerifiedCapacity
      ? capacityResult.capacityMgCaCO3PerGram!
      : (isDeclaredChelator ? Number.NaN : 0);

    const boundCaCO3Mg = hasValidPct ? massGrams * bindingCapacityMgPerG : Number.NaN;
    const batchBoundCaCO3Grams = hasValidPct ? (batchMassGrams * bindingCapacityMgPerG) / 1000 : Number.NaN;

    // Reuse the exact species resolved by the grade-validated capacity lookup.
    // A second broad name matcher previously misclassified GLDA-99 powder as
    // GLDA-47 liquid and generic EDTA as a verified powder grade.
    const matchedSpecies = capacityResult.evidenceId
      ? AUTHORITATIVE_CHELATOR_DATABASE.find(s => s.evidenceId === capacityResult.evidenceId)
      : undefined;

    const isUnknownChelator = isDeclaredChelator && !hasVerifiedCapacity;

    if (isUnknownChelator) {
      unknownChelatorCount++;
    }

    const mechanism: ChelationMechanism = matchedSpecies?.mechanism ?? (bindingCapacityMgPerG > 0 ? 'CHELATION' : (isUnknownChelator ? 'CHELATION' : 'NONE'));

    if (bindingCapacityMgPerG > 0) {
      chelatorCount++;
      if (mechanism === 'CHELATION') {
        chelationCapacityMg += boundCaCO3Mg;
      } else {
        builderCapacityMg += boundCaCO3Mg;
      }
    }

    if (hasValidPct) {
      totalSequestrationMg += boundCaCO3Mg;
      batchSequestrationGrams += batchBoundCaCO3Grams;
    }

    const activePct = typeof explicitActive === 'number' ? explicitActive : (matchedSpecies?.activeDefault ?? null);
    const activeMassGrams = (activePct !== null) ? (validPct / 100) * dose * (activePct / 100) : 0;
    const mw = matchedSpecies?.molecularWeight;
    const moles = mw && mw > 0 ? activeMassGrams / mw : undefined;

    const provenance: 'AUTHORITATIVE' | 'CALCULATED' | 'ESTIMATED' = isUnknownChelator
      ? 'ESTIMATED'
      : (matchedSpecies?.provenance ?? (bindingCapacityMgPerG > 0 ? 'CALCULATED' : 'AUTHORITATIVE'));

    const source = isUnknownChelator
      ? 'Uncharacterized chelating agent/builder (capacity unverified; INSUFFICIENT_DATA)'
      : (matchedSpecies?.citation ?? (bindingCapacityMgPerG > 0 ? 'Stoichiometric Binding Model' : 'Non-chelating matrix'));

    return {
      name: rawName,
      percentage: validPct,
      massGrams,
      batchMassGrams,
      bindingCapacityMgPerG,
      boundCaCO3Mg,
      batchBoundCaCO3Grams,
      mechanism,
      activeMatterPct: activePct,
      molecularWeight: mw,
      moles,
      stoichiometricRatio: matchedSpecies?.stoichiometricRatio ?? 1.0,
      provenance,
      source
    };
  });

  const hasInvalidScenario = !doseIsValid || ings.length === 0;
  return {
    totalSequestrationMg: invalidIngredientCount > 0 || hasInvalidScenario ? Number.NaN : totalSequestrationMg,
    batchSequestrationGrams: invalidIngredientCount > 0 || hasInvalidScenario || !batchIsValid ? Number.NaN : batchSequestrationGrams,
    chelationCapacityMg: invalidIngredientCount > 0 || hasInvalidScenario ? Number.NaN : chelationCapacityMg,
    builderCapacityMg: invalidIngredientCount > 0 || hasInvalidScenario ? Number.NaN : builderCapacityMg,
    details,
    chelatorCount,
    unknownChelatorCount,
    hasUnknownChelators: unknownChelatorCount > 0,
    invalidIngredientCount,
    status: unknownChelatorCount > 0 || invalidIngredientCount > 0 || hasInvalidScenario ? 'INSUFFICIENT_DATA' : 'COMPLETE'
  };
}

export interface DynamicChelatorRequirement {
  waterHardnessPpm: number;
  washVolumeL: number;
  washDoseGrams: number;
  hardnessLoadMg: number;
  safetyMarginPct: number;
  requiredSequestrationMg: number;
  existingSequestrationMg: number;
  capacityDeficitMg: number;
  capacitySurplusMg: number;
  additionalGLDA47RequiredPct: number;
  additionalCitrateRequiredPct: number;
  additionalMGDA38RequiredPct: number;
  recommendedAction: string;
  calculationBasis: string;
  isSufficient: boolean;
  status: 'CALCULATED' | 'INSUFFICIENT_DATA';
}

/**
 * Dynamically computes required additional chelator based on exact water hardness load,
 * wash volume, wash dosage, existing formulation capacity, and safety margin.
 */
export function calculateDynamicChelatorRequirement(
  ingredients: FormulationIngredient[],
  waterHardnessPpm?: number,
  washVolumeL?: number,
  washDoseGrams?: number,
  safetyMarginPct?: number
): DynamicChelatorRequirement {
  const scenarioComplete = typeof waterHardnessPpm === 'number' && Number.isFinite(waterHardnessPpm) && waterHardnessPpm >= 0 &&
    typeof washVolumeL === 'number' && Number.isFinite(washVolumeL) && washVolumeL > 0 &&
    typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0 &&
    typeof safetyMarginPct === 'number' && Number.isFinite(safetyMarginPct) && safetyMarginPct >= 0;
  if (!scenarioComplete) {
    return {
      waterHardnessPpm: NaN, washVolumeL: NaN, washDoseGrams: NaN, hardnessLoadMg: NaN,
      safetyMarginPct: NaN, requiredSequestrationMg: NaN, existingSequestrationMg: NaN,
      capacityDeficitMg: NaN, capacitySurplusMg: NaN, additionalGLDA47RequiredPct: NaN,
      additionalCitrateRequiredPct: NaN, additionalMGDA38RequiredPct: NaN,
      recommendedAction: 'INSUFFICIENT_DATA: enter exact water hardness, final wash-liquor volume, detergent dose and safety margin. No chelator percentage is calculated.',
      calculationBasis: 'NOT_EVALUATED: required wash-scenario inputs are missing or invalid.',
      isSufficient: false, status: 'INSUFFICIENT_DATA'
    };
  }
  const targetHardnessPpm = waterHardnessPpm as number;
  const vol = washVolumeL as number;
  const dose = washDoseGrams as number;
  const margin = safetyMarginPct as number;

  const hardnessLoadMg = calculateWaterHardnessLoad(targetHardnessPpm, vol);
  const requiredSequestrationMg = hardnessLoadMg * (1 + margin / 100);

  const existingCapacity = Array.isArray(ingredients) && ingredients.length === 0
    ? 0
    : calculateFormulationChelationCapacity(ingredients, dose).totalSequestrationMg;
  if (!Number.isFinite(existingCapacity)) {
    return {
      waterHardnessPpm: targetHardnessPpm, washVolumeL: vol, washDoseGrams: dose,
      hardnessLoadMg, safetyMarginPct: margin, requiredSequestrationMg,
      existingSequestrationMg: Number.NaN, capacityDeficitMg: Number.NaN,
      capacitySurplusMg: Number.NaN, additionalGLDA47RequiredPct: Number.NaN,
      additionalCitrateRequiredPct: Number.NaN, additionalMGDA38RequiredPct: Number.NaN,
      recommendedAction: 'INSUFFICIENT_DATA: ingredient percentages or chelator identity are invalid; no chelator recommendation is calculated.',
      calculationBasis: 'NOT_EVALUATED: existing formulation chelation capacity is unavailable.',
      isSufficient: false, status: 'INSUFFICIENT_DATA'
    };
  }
  const totalSequestrationMg = existingCapacity;
  const capacityDeficitMg = Math.max(0, requiredSequestrationMg - totalSequestrationMg);
  const capacitySurplusMg = Math.max(0, totalSequestrationMg - requiredSequestrationMg);

  let additionalGLDA47RequiredPct = 0;
  let additionalCitrateRequiredPct = 0;
  let additionalMGDA38RequiredPct = 0;

  if (capacityDeficitMg > 0) {
    // 1 g GLDA 47% binds 137 mg CaCO3 -> required grams in dose = deficit / 137
    const gldaGramsInDose = capacityDeficitMg / 137;
    additionalGLDA47RequiredPct = Number(((gldaGramsInDose / dose) * 100).toFixed(2));

    // 1 g Sodium Citrate binds 150 mg CaCO3 -> required grams in dose = deficit / 150
    const citrateGramsInDose = capacityDeficitMg / 150;
    additionalCitrateRequiredPct = Number(((citrateGramsInDose / dose) * 100).toFixed(2));

    // 1 g MGDA 38% binds 155 mg CaCO3 -> required grams in dose = deficit / 155
    const mgdaGramsInDose = capacityDeficitMg / 155;
    additionalMGDA38RequiredPct = Number(((mgdaGramsInDose / dose) * 100).toFixed(2));
  }

  const isSufficient = capacityDeficitMg <= 0;
  const recommendedAction = isSufficient 
    ? 'Chelation capacity is sufficient for current water hardness load. No additional chelator required.'
    : `Add ${additionalGLDA47RequiredPct}% GLDA 47% Liquid or ${additionalCitrateRequiredPct}% Sodium Citrate Dihydrate to formula.`;

  const calculationBasis = `Water hardness ${targetHardnessPpm} ppm (mg/L CaCO3) in ${vol}L wash liquor generates ${hardnessLoadMg} mg CaCO3 load. With ${margin}% safety margin, target capacity is ${Math.round(requiredSequestrationMg)} mg CaCO3. Existing formula binds ${Math.round(totalSequestrationMg)} mg in ${dose}g dose (Deficit: ${Math.round(capacityDeficitMg)} mg CaCO3).`;

  return {
    waterHardnessPpm: targetHardnessPpm,
    washVolumeL: vol,
    washDoseGrams: dose,
    hardnessLoadMg,
    safetyMarginPct: margin,
    requiredSequestrationMg,
    existingSequestrationMg: totalSequestrationMg,
    capacityDeficitMg,
    capacitySurplusMg,
    additionalGLDA47RequiredPct,
    additionalCitrateRequiredPct,
    additionalMGDA38RequiredPct,
    recommendedAction,
    calculationBasis,
    isSufficient,
    status: 'CALCULATED'
  };
}

export type HardnessProtectionStatus = 'PASS' | 'WARNING' | 'INSUFFICIENT' | 'NOT_APPLICABLE' | 'NOT_EVALUATED';

export interface WaterHardnessToleranceResult {
  status: HardnessProtectionStatus;
  maxSupportedPpm: number;
  maxSupportedStoichiometricPpm: number;
  rating: string;
  description: string;
  totalSequestrationMg: number;
  chelationCapacityMg: number;
  builderCapacityMg: number;
  requiredSequestrationMg: number;
  hardnessLoadMg: number;
  capacityDeficitMg: number;
  capacitySurplusMg: number;
  hardnessProtectionRatio: number;
  additionalGLDA47RequiredPct: number;
  additionalCitrateRequiredPct: number;
  additionalMGDA38RequiredPct: number;
  batchSequestrationGrams: number;
  washDoseGrams: number;
  washVolumeL: number;
  batchSizeKg: number;
  safetyMarginPct: number;
  sufficiency: 'sufficient' | 'borderline' | 'insufficient' | 'not_applicable' | 'baseline';
  isApplicable: boolean;
  category?: string;
  provenance: 'AUTHORITATIVE' | 'CALCULATED' | 'UNKNOWN';
  theoreticalCapacityBasis?: string;
  matrixEquilibriumNotes?: string;
  limitations?: string[];
  valueOf: () => string;
  toString: () => string;
}

/**
 * Calculates complete formulation-level water hardness tolerance and protection status.
 * Handles product-specific hardness policies, dosage scaling, and multi-builder partitioning.
 */
export function calculateWaterHardnessTolerance(
  ingredients: FormulationIngredient[],
  waterHardnessPpm?: number | null,
  washVolumeL?: number | null,
  washDoseGrams?: number | null,
  batchSizeKg?: number,
  productCategoryOrProfileId?: string
): WaterHardnessToleranceResult {
  const ings = Array.isArray(ingredients) ? ingredients : [];
  const policy = getProductHardnessPolicy(productCategoryOrProfileId);

  // Category-level NOT_APPLICABLE must be resolved before scenario completeness checks.
  if (policy.requiresHardnessControl && (
    !(typeof waterHardnessPpm === 'number' && Number.isFinite(waterHardnessPpm) && waterHardnessPpm >= 0) ||
    !(typeof washVolumeL === 'number' && Number.isFinite(washVolumeL) && washVolumeL > 0) ||
    !(typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0)
  )) {
    const missing: string[] = [];
    if (!(typeof waterHardnessPpm === 'number' && Number.isFinite(waterHardnessPpm) && waterHardnessPpm >= 0)) missing.push('waterHardnessPpm');
    if (!(typeof washVolumeL === 'number' && Number.isFinite(washVolumeL) && washVolumeL > 0)) missing.push('washVolumeL');
    if (!(typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0)) missing.push('washDoseGrams');
    const unavailable = Number.NaN;
    return {
      status: 'NOT_EVALUATED',
      maxSupportedPpm: unavailable,
      maxSupportedStoichiometricPpm: unavailable,
      rating: 'NOT EVALUATED — explicit wash scenario required',
      description: `Hardness protection was not calculated. Missing or invalid inputs: ${missing.join(', ')}.`,
      totalSequestrationMg: unavailable,
      chelationCapacityMg: unavailable,
      builderCapacityMg: unavailable,
      requiredSequestrationMg: unavailable,
      hardnessLoadMg: unavailable,
      capacityDeficitMg: unavailable,
      capacitySurplusMg: unavailable,
      hardnessProtectionRatio: unavailable,
      additionalGLDA47RequiredPct: unavailable,
      additionalCitrateRequiredPct: unavailable,
      additionalMGDA38RequiredPct: unavailable,
      batchSequestrationGrams: unavailable,
      washDoseGrams: unavailable,
      washVolumeL: unavailable,
      batchSizeKg: unavailable,
      safetyMarginPct: unavailable,
      sufficiency: 'baseline',
      isApplicable: true,
      category: productCategoryOrProfileId,
      provenance: 'UNKNOWN',
      limitations: [`Explicit scenario inputs required: ${missing.join(', ')}.`],
      valueOf: () => 'NOT EVALUATED',
      toString: () => 'NOT EVALUATED'
    };
  }

  const vol = typeof washVolumeL === 'number' && Number.isFinite(washVolumeL) && washVolumeL > 0 ? washVolumeL : Number.NaN;
  const dose = typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0 ? washDoseGrams : Number.NaN;
  const batchKg = typeof batchSizeKg === 'number' && Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? batchSizeKg : Number.NaN;
  const isUserHardnessEntered = typeof waterHardnessPpm === 'number' && Number.isFinite(waterHardnessPpm) && waterHardnessPpm >= 0;
  const targetHardnessPpm = isUserHardnessEntered ? (waterHardnessPpm as number) : Number.NaN;

  const { totalSequestrationMg, batchSequestrationGrams, chelationCapacityMg, builderCapacityMg } = 
    calculateFormulationChelationCapacity(ings, dose, batchKg);
  
  const hasExplicitWash = typeof washVolumeL === 'number' && Number.isFinite(washVolumeL) && washVolumeL > 0 && typeof washDoseGrams === 'number' && Number.isFinite(washDoseGrams) && washDoseGrams > 0;
  const hardnessLoadMg = isUserHardnessEntered ? calculateWaterHardnessLoad(waterHardnessPpm as number, vol) : Number.NaN;
  const safetyMarginPct = policy.requiresHardnessControl ? policy.defaultSafetyMarginPct : 25;
  const requiredSequestrationMg = isUserHardnessEntered ? hardnessLoadMg * (1 + safetyMarginPct / 100) : Number.NaN;
  const capacityDeficitMg = isUserHardnessEntered ? Math.max(0, requiredSequestrationMg - totalSequestrationMg) : 0;
  const capacitySurplusMg = isUserHardnessEntered ? Math.max(0, totalSequestrationMg - requiredSequestrationMg) : totalSequestrationMg;

  const hardnessProtectionRatio = isUserHardnessEntered && hardnessLoadMg > 0 
    ? Number((totalSequestrationMg / hardnessLoadMg).toFixed(3)) 
    : 1.0;

  const additionalGLDA47RequiredPct = capacityDeficitMg > 0 ? Number(((capacityDeficitMg / 137 / dose) * 100).toFixed(2)) : 0;
  const additionalCitrateRequiredPct = capacityDeficitMg > 0 ? Number(((capacityDeficitMg / 150 / dose) * 100).toFixed(2)) : 0;
  const additionalMGDA38RequiredPct = capacityDeficitMg > 0 ? Number(((capacityDeficitMg / 155 / dose) * 100).toFixed(2)) : 0;

  // Max supported ppm with safety margin: totalSequestrationMg / (washVolumeL * (1 + margin/100))
  const maxSupportedPpm = totalSequestrationMg > 0 
    ? Number((totalSequestrationMg / (vol * (1 + safetyMarginPct / 100))).toFixed(1)) 
    : 0;
  // Stoichiometric limit without safety margin: totalSequestrationMg / washVolumeL
  const maxSupportedStoichiometricPpm = totalSequestrationMg > 0 
    ? Number((totalSequestrationMg / vol).toFixed(1)) 
    : 0;

  // Check product policy applicability
  if (!policy.requiresHardnessControl && productCategoryOrProfileId) {
    const notAppDesc = `Hardness sequestration is not required for ${productCategoryOrProfileId}. ${policy.description}`;
    return {
      status: 'NOT_APPLICABLE',
      sufficiency: 'not_applicable',
      rating: 'N/A (Not Required)',
      description: notAppDesc,
      totalSequestrationMg,
      chelationCapacityMg,
      builderCapacityMg,
      requiredSequestrationMg,
      hardnessLoadMg,
      capacityDeficitMg: 0,
      capacitySurplusMg: totalSequestrationMg,
      hardnessProtectionRatio,
      additionalGLDA47RequiredPct: 0,
      additionalCitrateRequiredPct: 0,
      additionalMGDA38RequiredPct: 0,
      batchSequestrationGrams,
      washDoseGrams: dose,
      washVolumeL: vol,
      batchSizeKg: batchKg,
      safetyMarginPct: 0,
      isApplicable: false,
      maxSupportedPpm,
      maxSupportedStoichiometricPpm,
      category: productCategoryOrProfileId,
      provenance: 'AUTHORITATIVE',
      valueOf: () => 'N/A (Not Required)',
      toString: () => 'N/A (Not Required)'
    };
  }

  let status: HardnessProtectionStatus = 'PASS';
  let sufficiency: 'sufficient' | 'borderline' | 'insufficient' | 'baseline' = 'sufficient';

  if (!isUserHardnessEntered || !hasExplicitWash) {
    sufficiency = totalSequestrationMg > 0 ? 'sufficient' : 'baseline';
    status = 'NOT_EVALUATED';
  } else if (targetHardnessPpm === 0) {
    sufficiency = 'baseline';
    status = 'NOT_EVALUATED';
  } else if (totalSequestrationMg >= requiredSequestrationMg) {
    sufficiency = 'sufficient';
    status = 'PASS';
  } else if (totalSequestrationMg >= hardnessLoadMg) {
    sufficiency = 'borderline';
    status = 'WARNING';
  } else {
    sufficiency = 'insufficient';
    status = 'INSUFFICIENT';
  }

  let ratingStr = 'Evaluated';
  let descStr = '';

  if (!isUserHardnessEntered) {
    if (totalSequestrationMg > 0) {
      ratingStr = `Active (${Math.round(totalSequestrationMg)} mg / ${maxSupportedPpm} ppm)`;
      descStr = `Calculated intrinsic chelation/builder capacity is ${Math.round(totalSequestrationMg)} mg CaCO₃ per ${dose}g dose (supports up to ${maxSupportedPpm} ppm hard water).`;
    } else {
      ratingStr = 'Unchelated (0 ppm)';
      descStr = 'No chelating agents or builders detected in formula ingredients.';
    }
  } else if (targetHardnessPpm === 0) {
    ratingStr = 'Baseline (0 ppm)';
    descStr = 'Baseline only — hard-water protection not evaluated.';
  } else if (totalSequestrationMg > 0) {
    if (sufficiency === 'sufficient') {
      ratingStr = `High (${maxSupportedPpm} ppm)`;
      descStr = `Sufficient chelation capacity (${Math.round(totalSequestrationMg)} mg CaCO₃ in ${dose}g dose) to bind Ca²⁺/Mg²⁺ ions at ${targetHardnessPpm} ppm with ${safetyMarginPct}% safety margin.`;
    } else if (sufficiency === 'borderline') {
      ratingStr = `Borderline (${maxSupportedPpm} ppm)`;
      descStr = `Chelation capacity (${Math.round(totalSequestrationMg)} mg CaCO₃ in ${dose}g dose) meets stoichiometric demand (${hardnessLoadMg} mg) but lacks recommended ${safetyMarginPct}% safety margin (${Math.round(requiredSequestrationMg)} mg) for ${targetHardnessPpm} ppm.`;
    } else {
      ratingStr = `Low (${maxSupportedPpm} ppm)`;
      descStr = `Chelation capacity in ${dose}g dose is ${Math.round(totalSequestrationMg)} mg CaCO₃ (supports ${maxSupportedPpm} ppm with ${safetyMarginPct}% margin / ${maxSupportedStoichiometricPpm} ppm stoichiometric) vs ${hardnessLoadMg} mg demanded for ${targetHardnessPpm} ppm in ${vol}L wash.`;
    }
  } else {
    ratingStr = `Unchelated (0 ppm)`;
    descStr = `No chelating agent detected in formula. Active detergency in ${targetHardnessPpm} ppm hard water relies entirely on surfactant calcium tolerance.`;
  }

  return {
    status,
    maxSupportedPpm,
    maxSupportedStoichiometricPpm,
    rating: ratingStr,
    description: descStr,
    totalSequestrationMg,
    chelationCapacityMg,
    builderCapacityMg,
    requiredSequestrationMg,
    hardnessLoadMg,
    capacityDeficitMg,
    capacitySurplusMg,
    hardnessProtectionRatio,
    additionalGLDA47RequiredPct,
    additionalCitrateRequiredPct,
    additionalMGDA38RequiredPct,
    batchSequestrationGrams,
    washDoseGrams: dose,
    washVolumeL: vol,
    batchSizeKg: batchKg,
    safetyMarginPct,
    sufficiency,
    isApplicable: true,
    category: productCategoryOrProfileId,
    provenance: 'CALCULATED',
    theoreticalCapacityBasis: 'Theoretical 1:1 or 2:1 stoichiometric Ca²⁺/Mg²⁺ binding to chelating ligand functional groups (mg CaCO₃ equivalent / g active)',
    matrixEquilibriumNotes: 'Calculated under standard alkaline wash liquor assumptions (pH 9-10). At acidic pH (< 5), protonation of carboxylate binding sites lowers actual sequestration efficiency.',
    limitations: [
      'Separates stoichiometric ligand binding capacity from competitive multi-ion matrix equilibria.',
      'Does not model temperature-dependent stability constants or heavy metal displacement kinetics without full chemical speciation input.'
    ],
    valueOf: () => ratingStr,
    toString: () => ratingStr
  };
}

export function evaluateFormulationGreenChelators(
  ingredients: FormulationIngredient[],
  washDoseGrams?: number,
  batchSizeKg?: number
) {
  const ings = Array.isArray(ingredients) ? ingredients : [];
  const greenChelators = ings.filter(i => {
    const res = getChelatorBindingCapacity(i?.name || '');
    return res.status === 'VALID' && (res.capacityMgCaCO3PerGram ?? 0) > 0;
  });

  const hasGreenChelator = greenChelators.length > 0;
  const capacity = calculateFormulationChelationCapacity(ings, washDoseGrams, batchSizeKg);
  const evaluated = capacity.status === 'COMPLETE' && Number.isFinite(capacity.totalSequestrationMg);

  return {
    status: evaluated ? 'CALCULATED' as const : 'INSUFFICIENT_DATA' as const,
    isGreen: hasGreenChelator,
    totalChelatorCount: greenChelators.length,
    totalSequestrationMg: evaluated ? capacity.totalSequestrationMg : null,
    recommendation: !evaluated
      ? 'INSUFFICIENT_DATA: enter the actual detergent dose before reporting per-wash chelation capacity. No default wash dose was assumed.'
      : hasGreenChelator
        ? `Estimated green-chelator package capacity: ${Math.round(capacity.totalSequestrationMg)} mg CaCO₃ for the supplied wash dose. Not a laboratory validation.`
        : 'No registered green-chelator candidate identified in the supplied formula.'
  };
}

export interface GreenChelatorInput {
  id?: string;
  name: string;
  percent: number;
  type?: string;
  waterHardnessPpm?: number;
}

export interface ChelatorDetail {
  id?: string;
  name: string;
  percent: number;
  isGreen: boolean;
  score: number;
  calculatedWeightPct?: number;
  practicalWeightPct?: number;
  practicalWeightGrams?: number;
  bindingCapacity?: number;
  theoreticalSequestrationGrams?: number;
  coBuilderTargetGrams?: number;
  citation?: string;
}

export interface GreenChelatorResult {
  status: 'CALCULATED' | 'INSUFFICIENT_DATA';
  inputWarnings: string[];
  score: number;
  isGreen: boolean;
  isHardnessLoadFullyCovered: boolean;
  totalProvidedSequestrationMg?: number;
  stoichiometricCoveragePct?: number;
  totalCaCO3ToBindMg?: number;
  stoichiometricTargetMg?: number;
  chelators?: ChelatorDetail[];
  details: ChelatorDetail[];
  recommendation: string;
}

export function calculateGreenChelators(chelators: GreenChelatorInput[] | any, ..._args: any[]): GreenChelatorResult {
  const params: Record<string, unknown> = {};
  let inputList: GreenChelatorInput[] = [];

  if (Array.isArray(chelators)) {
    inputList = chelators;
  } else if (chelators && typeof chelators === 'object') {
    Object.assign(params, chelators);
    if (Array.isArray(chelators.chelators)) inputList = chelators.chelators;
  }

  const readFinite = (key: string): number | null => {
    const value = params[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) return null;
    return value;
  };

  const hardPpm = readFinite('waterHardnessPpm');
  const washVol = readFinite('washVolumeL');
  const washDose = readFinite('washDoseGrams');
  const margin = readFinite('safetyMarginPct');
  const coTarget = readFinite('coBuilderTargetPct');
  const maxCap = readFinite('maxFormulationCapPct');

  const inputWarnings: string[] = [];
  if (hardPpm === null || hardPpm < 0) inputWarnings.push('Measured water hardness (mg/L as CaCO3) is missing or invalid.');
  if (washVol === null || washVol <= 0) inputWarnings.push('Wash volume must be supplied and greater than zero.');
  if (washDose === null || washDose <= 0) inputWarnings.push('Wash dose must be supplied and greater than zero.');
  if (margin === null || margin < 0) inputWarnings.push('Safety margin must be supplied and non-negative.');
  if (coTarget === null || coTarget < 0 || coTarget > 100) inputWarnings.push('Co-builder target must be within 0–100%.');
  if (maxCap === null || maxCap < 0 || maxCap > 100) inputWarnings.push('Maximum formulation cap must be within 0–100%.');

  if (inputWarnings.length > 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      inputWarnings,
      score: 0,
      isGreen: false,
      isHardnessLoadFullyCovered: false,
      details: [],
      chelators: [],
      recommendation: 'INSUFFICIENT_DATA: Supply measured wash-water hardness, wash volume, dose, safety margin, co-builder target, and formulation cap. No defaults are substituted.'
    };
  }

  const totalCaCO3ToBindMg = hardPpm! * washVol!;
  const stoichiometricTargetMg = totalCaCO3ToBindMg * (1 + margin! / 100);

  if (inputList.length === 0) {
    return {
      status: 'INSUFFICIENT_DATA',
      inputWarnings: ['No chelator ingredients were supplied; no chelation capacity or formulation recommendation can be calculated.'],
      score: 0,
      isGreen: false,
      isHardnessLoadFullyCovered: hardPpm === 0,
      totalProvidedSequestrationMg: 0,
      stoichiometricCoveragePct: hardPpm === 0 ? 100 : 0,
      totalCaCO3ToBindMg,
      stoichiometricTargetMg,
      chelators: [],
      details: [],
      recommendation: 'No chelator inputs supplied. Hardness load is calculated from the supplied scenario, but chelator sufficiency is not evaluated.'
    };
  }

  const details = inputList.map((c, i) => {
    const capRes = getChelatorBindingCapacity(c.name);
    const isKnown = capRes.status === 'VALID' && (capRes.capacityMgCaCO3PerGram ?? 0) > 0;
    const bindingCap = isKnown ? (capRes.capacityMgCaCO3PerGram as number) : 0;
    const theoGrams = isKnown ? stoichiometricTargetMg / bindingCap : 0;
    const coGrams = theoGrams * (coTarget! / 100);
    const calcPct = isKnown ? (coGrams / washDose!) * 100 : 0;
    const pracPct = isKnown ? Math.min(calcPct, maxCap!) : 0;
    const pracGrams = (pracPct / 100) * washDose!;
    const providedSequestrationMg = pracGrams * bindingCap;
    const stoichiometricCoveragePct = stoichiometricTargetMg > 0
      ? (providedSequestrationMg / stoichiometricTargetMg) * 100
      : 100;
    const species = AUTHORITATIVE_CHELATOR_DATABASE.find(item => item.evidenceId === capRes.evidenceId);

    return {
      id: c.id || String(i + 1),
      name: c.name || 'Unnamed chelator',
      percent: c.percent ?? pracPct,
      isGreen: Boolean(isKnown && species && ['glda-47', 'mgda-38', 'mgda-40', 'citrate-dihydrate'].includes(species.id)),
      score: 0,
      bindingCapacity: bindingCap,
      theoreticalSequestrationGrams: theoGrams,
      coBuilderTargetGrams: coGrams,
      calculatedWeightPct: calcPct,
      practicalWeightPct: pracPct,
      practicalWeightGrams: pracGrams,
      providedSequestrationMg,
      stoichiometricCoveragePct,
      isStoichiometricallySufficient: providedSequestrationMg >= stoichiometricTargetMg,
      citation: isKnown ? (species?.citation || 'Registered evidence reference unavailable') : 'Unknown chelator binding capacity (INSUFFICIENT_DATA)'
    };
  });

  const hasUnknownChelator = details.some(detail => detail.bindingCapacity <= 0);
  const hasGreenCandidate = details.some(detail => detail.isGreen);
  const totalProvidedSequestrationMg = details.reduce((sum, detail) => sum + detail.providedSequestrationMg, 0);
  const stoichiometricCoveragePct = stoichiometricTargetMg > 0
    ? (totalProvidedSequestrationMg / stoichiometricTargetMg) * 100
    : 100;
  const isHardnessLoadFullyCovered = stoichiometricTargetMg === 0 || totalProvidedSequestrationMg >= stoichiometricTargetMg;
  return {
    status: hasUnknownChelator ? 'INSUFFICIENT_DATA' : 'CALCULATED',
    inputWarnings: hasUnknownChelator ? ['At least one chelator grade is unregistered or its capacity is unavailable; unknown capacity was not counted.'] : [],
    score: 0,
    isGreen: hasGreenCandidate,
    isHardnessLoadFullyCovered,
    totalProvidedSequestrationMg,
    stoichiometricCoveragePct,
    totalCaCO3ToBindMg,
    stoichiometricTargetMg,
    chelators: details,
    details,
    recommendation: hasUnknownChelator
      ? 'INSUFFICIENT_DATA: Resolve every chelator identity and grade against registered evidence before interpreting formulation sufficiency.'
      : (hasGreenCandidate
        ? 'Registered green-chelator candidate grade(s) detected. This is not an environmental certification; verify biodegradation, ecotoxicity, and product-specific dose independently.'
        : 'Registered chelator capacity was calculated, but no registered green-chelator candidate was identified.')
  };
}
