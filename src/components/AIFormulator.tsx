import { BoundedFormulaEvidencePanel } from "./BoundedFormulaEvidencePanel";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  FlaskConical,
  Plus,
  Trash2,
  AlertTriangle,
  Sliders,
  Activity,
  Check,
  ChevronDown,
  Sparkles,
  FileText,
  Bookmark,
  Camera,
  Users,
  Loader2
} from "lucide-react";
import { apiFetch } from "../services/apiBase";
import { db } from "../db/database";
import { ChemicalLabelVisionScannerModal } from "./scanner/ChemicalLabelVisionScannerModal";
import { CollaborativeFormulaRoomModal } from "./collaborative/CollaborativeFormulaRoomModal";
import { collaborationManager } from "../services/collaborationService";
import {
  calculateRawSurfactants,
  calculateActiveSurfactants,
  calculateBoundedActiveMatter,
  calculateCommercialMarginChain,
  calculateBatchCostReport,
  getAuditedIngredientCategory,
  getDefaultActiveMatter,
  calculateMixedCMC,
  getIngredientCmcData
} from "../utils/calculators";
import { FormulaScientificOrchestrator } from "../utils/orchestrator/formulaScientificOrchestrator";
import { ScientificDecisionEngine, ScientificDecisionReport } from "../utils/scientificDecisionEngine";
import { ScientificDecisionPanel } from "./aiformulator/ScientificDecisionPanel";
import { calculateFormulaCost, FormulaCostReport } from "../utils/costingEngine";
import { normalizeProductCategory } from "../domain/productTaxonomy";
import CategoryIngredientSelector from "./CategoryIngredientSelector";
import SaveFormulaModal from "./SaveFormulaModal";
import InciLabelModal from "./InciLabelModal";
import { PowderEngineDashboard } from "./PowderEngineDashboard";
import { SpecificationDashboard } from "./SpecificationDashboard";
import { isPowderCategory } from "../utils/formulationEngineRouter";
import { PowderLabMeasurementInputs } from "../utils/powderEngine";
import { UNIVERSAL_INGREDIENTS, UniversalIngredient, resolveUniversalIngredientIdentity } from "../data/universalIngredientLibrary";
import { ActiveFormulaState, FormulationIngredient } from "../types";
import { PRODUCT_CATEGORIES } from "./aiformulator/constants";
import {
  executeStagedScientificAnalysis,
  StagedWorkflowProgress,
  ForensicAuditReport,
  FormulaAnalysisSnapshot
} from "../utils/analysisWorkflowEngine";

// Modularized Panels
import { CostingProjectionsPanel } from "./aiformulator/CostingProjectionsPanel";
import { ScientificResultsPanel } from "./aiformulator/ScientificResultsPanel";
import { FormulaVerdictPanel } from "./aiformulator/FormulaVerdictPanel";
import { FormulationOptimizationPanel } from "./aiformulator/FormulationOptimizationPanel";
import { StagedAnalysisWorkflowCard } from "./aiformulator/StagedAnalysisWorkflowCard";
import { GeminiChemistryChatModal, FormulaChatContext } from "./GeminiChemistryChatModal";
import { CalibrationProposalModal } from "./CalibrationProposalModal";
import { CalibrationEngine } from "../utils/calibrationEngine";
import { RefinementProposalModal } from "./RefinementProposalModal";
import { RefinementEngine, RefinementProposal } from "../utils/refinementEngine";
import { Bot, LineChart, Layout, Award } from "lucide-react";
import { COAAndBatchSheetModal } from "./COAAndBatchSheetModal";
import { calculateLabAlignmentScore, DetailedLabEvidenceRecord } from "../utils/labEvidenceEngine";
import { FormulaComparisonView } from "./FormulaComparisonView";
import { LabAlignmentTrendGraph } from "./aiformulator/LabAlignmentTrendGraph";
import { FORMULAS } from "../data/formulas";

// Critical Micelle Concentration estimation helper (backwards-compatible alias)
export const getIngredientCmc = (name: string): ReturnType<typeof getIngredientCmcData> => {
  // Preserve dataProvenance so UI callers cannot accidentally strip the screening/reference boundary.
  return getIngredientCmcData(name);
};


export const calculateMixedCmc = (ingredients: any[]) => {
  return calculateMixedCMC(ingredients);
};

function readFormulaPercentage(ingredient: any): number {
  const raw = ingredient?.percentage ?? ingredient?.percent ?? ingredient?.percentageInFormula ?? ingredient?.rawPercent;
  return raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '') ? Number.NaN : Number(raw);
}

function readFormulaActiveMatter(ingredient: any): number | undefined {
  // Once a user edits the assay field, that value (including an intentional blank)
  // takes precedence over catalog aliases/defaults. Never resurrect a catalog value
  // after the user clears their own entry.
  if (ingredient?.activeMatterInputSource === 'USER_ENTERED' &&
      Object.prototype.hasOwnProperty.call(ingredient, 'activeMatterPct')) {
    const userValue = ingredient.activeMatterPct;
    return userValue === undefined || userValue === null || userValue === ''
      ? undefined
      : Number(userValue);
  }
  const explicit = ingredient?.activeMatterPct ?? ingredient?.activePercent ?? ingredient?.activeMatterPurity ?? ingredient?.activePct ?? ingredient?.purity;
  const resolved = explicit === undefined || explicit === null || explicit === ''
    ? getDefaultActiveMatter(ingredient?.name || '')
    : explicit;
  return resolved === undefined || resolved === null || resolved === '' ? undefined : Number(resolved);
}

function readFormulaCost(ingredient: any): number | null {
  const raw = ingredient?.costPerKg;
  return raw === undefined || raw === null || raw === '' ? null : Number(raw);
}

function getFormulaMassBalance(ingredients: FormulationIngredient[]): number {
  if (!Array.isArray(ingredients) || ingredients.length === 0) return Number.NaN;
  const values = ingredients.map(readFormulaPercentage);
  return values.every(value => Number.isFinite(value) && value >= 0 && value <= 100)
    ? values.reduce((sum, value) => sum + value, 0)
    : Number.NaN;
}

// Formula Fingerprint Computation (Deterministic hash of formulation state)
export function computeFormulaFingerprint(inputs: {
  formulaName: string;
  productCategory: string;
  productSubProfileId?: string;
  batchSizeKg: number;
  waterHardnessPpm: number | null;
  ingredients: Array<{ id?: string; name: string; percentage?: number; percent?: number; percentageInFormula?: number; rawPercent?: number; activeMatterPct?: number; activePercent?: number; activeMatterPurity?: number; activeMatterInputSource?: string; propertyInputSources?: Record<string, string>; role?: string; costPerKg?: number | null; density?: number; hlb?: number; phMin?: number; phMax?: number; nonVolatileFraction?: number; notes?: string }>;
  powderLabInputs?: PowderLabMeasurementInputs;
}): string {
  const cleanCat = (inputs.productCategory || '').trim().toLowerCase();
  const cleanName = (inputs.formulaName || '').trim().toLowerCase();
  const cleanHardness = typeof inputs.waterHardnessPpm === 'number' && Number.isFinite(inputs.waterHardnessPpm) && inputs.waterHardnessPpm >= 0 ? String(inputs.waterHardnessPpm) : 'UNKNOWN';
  const cleanSubProfile = typeof inputs.productSubProfileId === 'string' && inputs.productSubProfileId.trim() ? inputs.productSubProfileId.trim().toUpperCase() : 'UNSPECIFIED';

  const sortedIngs = (inputs.ingredients || [])
    .map((ing) => {
      const name = (ing.name || '').trim().toLowerCase();
      const rawPct = ing.percentage ?? (ing as any).percent;
      const numericPct = rawPct === undefined || rawPct === null || (typeof rawPct === 'string' && rawPct.trim() === '') ? Number.NaN : Number(rawPct);
      const pct = Number.isFinite(numericPct) && numericPct >= 0 && numericPct <= 100 ? numericPct.toFixed(4) : (rawPct === undefined || rawPct === null || rawPct === '' ? 'MISSING_PCT' : 'INVALID_PCT');
      const rawActive = ing.activeMatterPct ?? (ing as any).activePercent ?? (ing as any).activeMatterPurity;
      const numericActive = rawActive === undefined || rawActive === null ? Number.NaN : Number(rawActive);
      const act = Number.isFinite(numericActive) && numericActive >= 0 && numericActive <= 100 ? numericActive.toFixed(2) : 'UNKNOWN_AM';
      const assaySource = String((ing as any).activeMatterInputSource || 'UNSPECIFIED');
      const specFingerprint = ['density', 'hlb', 'phMin', 'phMax', 'nonVolatileFraction'].map(key => { const value = Number((ing as any)[key]); return Number.isFinite(value) ? value.toString() : 'NA'; }).join(',');
      const notesFingerprint = String((ing as any).notes || '').trim().toLowerCase();
      const propertySourcesFingerprint = Object.entries((ing as any).propertyInputSources || {}).sort(([a], [b]) => a.localeCompare(b)).map(([key, source]) => `${key}=${source}`).join(',');
      const cost = ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? Number(ing.costPerKg).toFixed(2) : 'null';
      return `${name}:${pct}:${act}:${assaySource}:${specFingerprint}:${propertySourcesFingerprint}:${notesFingerprint}:${cost}`;
    })
    .sort()
    .join('|');

  const powderStr = inputs.powderLabInputs ? JSON.stringify(inputs.powderLabInputs) : '';
  // Intensive chemical composition fingerprint (excludes batchSizeKg scaling)
  const raw = `CAT:${cleanCat}|SUBPROFILE:${cleanSubProfile}|NAME:${cleanName}|HARD:${cleanHardness}|INGS:${sortedIngs}|POWDER:${powderStr}`;

  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  const hexHash = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
  return `FP-${hexHash}`;
}

export interface DeepAnalysisState {
  fingerprint: string;
  timestamp: number;
  formulaSnapshot: {
    formulaName: string;
    productCategory: string;
    productSubProfileId?: string;
    batchSizeKg: number;
    waterHardnessPpm: number | null;
    ingredients: FormulationIngredient[];
    powderLabInputs: PowderLabMeasurementInputs;
  };
  orchestratorResult: any;
  powderReport: any;
  scientificResults: any;
  decisionReport: ScientificDecisionReport;
}

export function runDeepScientificAnalysis(snapshot: {
  formulaName: string;
  productCategory: string;
  productSubProfileId?: string;
  batchSizeKg: number;
  waterHardnessPpm: number | null;
  ingredients: FormulationIngredient[];
  powderLabInputs: PowderLabMeasurementInputs;
  activeFormulaVersion?: string;
}): DeepAnalysisState {
  const fingerprint = computeFormulaFingerprint(snapshot);
  const orchResult = FormulaScientificOrchestrator.evaluate({
    formulaName: snapshot.formulaName,
    formulaVersion: snapshot.activeFormulaVersion || '1.0.0',
    productCategory: snapshot.productCategory,
    productSubProfileId: snapshot.productSubProfileId,
    ingredients: snapshot.ingredients.map((ing, idx) => {
      const rawPercentage: string | number | undefined = ing.percentage ?? (ing as any).percent;
      return {
        ...ing,
        ingredientId: ing.id || `ing-${idx}`,
        // Preserve missing/invalid values so the authoritative validation gate can reject them.
        percentage: rawPercentage === undefined || rawPercentage === null || (typeof rawPercentage === 'string' && rawPercentage.trim() === '')
          ? Number.NaN
          : Number(rawPercentage),
        costPerKg: ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg))
          ? Number(ing.costPerKg)
          : null
      };
    }),
    batchSizeKg: snapshot.batchSizeKg,
    ...(snapshot.waterHardnessPpm !== null ? { waterHardnessPpm: snapshot.waterHardnessPpm } : {}),
    powderLabInputs: snapshot.powderLabInputs
  });

  const decisionReport = ScientificDecisionEngine.evaluateDecisionIntelligence(orchResult);
  const o: any = orchResult || {};
  const verdict = o.verdictMatrix || {};
  const cleaning = o.cleaningResult || {
    cpi: null,
    cleaningScore: null,
    provenance: 'INSUFFICIENT_DATA',
    scoreType: 'INSUFFICIENT_DATA',
    isCleaningApplicable: false
  };
  const ph = o.pHResult || { ph: null, status: 'INSUFFICIENT_DATA', confidence: 'NONE', bufferCapacity: null, ionicStrength: null };
  const activeMatter = o.activeMatterResult || { totalSurfactantActivePct: null, totalActiveMatterPct: null, surfactantBreakdown: null, status: 'INSUFFICIENT_DATA' };
  const hardness = o.hardnessResult || { status: 'NOT_EVALUATED', totalSequestrationMg: null, hardnessLoadMg: null };
  const chelation = o.chelationResult || { status: 'NOT_EVALUATED', isSufficient: null, chelatorActivePct: null, chelatorNames: [] };
  const viscosity = o.viscosityResult || {};
  const density = o.densityResult || {};
  const compatibility = o.compatibilityResult || {
    compatible: false,
    compatibilityScore: null,
    status: 'NOT_EVALUATED',
    compatibilityStatusSemantic: 'UNKNOWN',
    alerts: [],
    warnings: []
  };
  const stability = o.stabilityResult || {};
  const qualityGate = o.qualityGateResult || {};
  const provenance = o.provenanceReport || {};
  const expert = o.expertReport || {};

  const scientificResults = {
    qualityGateResult: qualityGate,
    provenanceReport: provenance,
    pH: ph.ph ?? null,
    phResult: ph,
    phConfidence: ph.confidence ?? 'NONE',
    viscosity: viscosity.description ?? 'N/A',
    waterHardness: hardness,
    hlb: o.hlbResult?.status === 'VALID' ? o.hlbResult.blendedHLB : null,
    hlbResult: o.hlbResult || { status: 'INSUFFICIENT_DATA', blendedHLB: null },
    cmc: calculateMixedCMC(snapshot.ingredients),
    activeMatter: activeMatter.totalSurfactantActivePct ?? null,
    density,
    nvrResult: {
      nvrPercentage: density?.nvrPercentage ?? null,
      isComplete: density?.isNvrComplete ?? false,
      dataCompleteness: density?.dataCompleteness ?? null,
      unknownIngredients: density?.unknownIngredients || []
    },
    totalSolids: density?.totalSolidsPct ?? null,
    surfactantBreakdown: activeMatter.surfactantBreakdown ?? null,
    chelatorActivePct: chelation.chelatorActivePct ?? null,
    chelatorNames: chelation.chelatorNames ?? [],
    cleaning,
    foam: cleaning?.foamProfile ?? 'UNKNOWN',
    categorySuitability: cleaning?.categorySuitability ?? 'UNKNOWN',
    compatibility,
    health: o.labHealthResult || {
      finalScore: null,
      rating: 'ASSESSMENT_INCOMPLETE',
      alerts: [],
      pHStatus: 'UNAVAILABLE',
      isAssessmentComplete: false
    },
    preservativeWarning: stability?.preservativeWarning ?? null,
    aiGrade: o.aiGrade || null,
    verdictStatus: verdict.verdictStatus ?? 'UNKNOWN',
    screeningStatus: verdict.screeningStatus ?? 'UNKNOWN',
    specVerdict: verdict.specVerdict ?? 'PENDING',
    labEvidenceVerdict: verdict.labEvidenceVerdict ?? 'PENDING',
    releaseGateDecision: verdict.releaseGateDecision ?? 'PENDING',
    verdictReasons: verdict.verdictReasons ?? [],
    attentionExplanation: verdict.attentionExplanation ?? '',
    expertReport: expert
  };

  return {
    fingerprint,
    timestamp: Date.now(),
    formulaSnapshot: snapshot,
    orchestratorResult: orchResult,
    powderReport: orchResult.powderReport ?? null,
    scientificResults,
    decisionReport
  };
}

const DEFAULT_FORMULAS: Record<string, Array<{ name: string; percentage: number; activeMatterPct: number; role?: string; costPerKg?: number | null }>> = {
  "Laundry Powder": [
    { name: "Linear Alkylbenzene Sulfonic Acid (LABSA 90%)", percentage: 12.0, activeMatterPct: 90, role: "Anionic Surfactant", costPerKg: null },
    { name: "Sodium Carbonate (Dense Soda Ash)", percentage: 32.0, activeMatterPct: 100, role: "Builder (Precipitation)", costPerKg: null },
    { name: "Zeolite 4A (Detergent Builder)", percentage: 15.0, activeMatterPct: 100, role: "Builder (Ion-Exchange)", costPerKg: null },
    { name: "Sodium Percarbonate (Coated Oxygen Bleach)", percentage: 10.0, activeMatterPct: 100, role: "Bleaching Agent", costPerKg: null },
    { name: "Tetraacetylethylenediamine (TAED)", percentage: 2.0, activeMatterPct: 100, role: "Bleach Activator", costPerKg: null },
    { name: "Acrylic-Maleic Copolymer (Anti-Redeposition)", percentage: 2.0, activeMatterPct: 100, role: "Anti-redeposition Polymer", costPerKg: null },
    { name: "Sodium Silicate Powder (Processing Aid)", percentage: 4.0, activeMatterPct: 100, role: "Processing Aid", costPerKg: null },
    { name: "Optical Brightener (CBS-X)", percentage: 0.15, activeMatterPct: 100, role: "Optical Brightener", costPerKg: null },
    { name: "Protease Enzyme Granules", percentage: 0.80, activeMatterPct: 100, role: "Enzyme", costPerKg: null },
    { name: "Fragrance Encapsulates", percentage: 0.35, activeMatterPct: 100, role: "Fragrance", costPerKg: null },
    { name: "Blue / Red Speckles", percentage: 0.70, activeMatterPct: 100, role: "Colorant", costPerKg: null },
    { name: "Sodium Sulphate Anhydrous (Filler / Bulking)", percentage: 21.0, activeMatterPct: 100, role: "Filler / Bulking Agent", costPerKg: null }
  ],
  "Laundry Liquid": [
    { name: "Water (Aqua, Demineralized)", percentage: 70.0, activeMatterPct: 0, role: "Solvent", costPerKg: null },
    { name: "Linear Alkylbenzene Sulfonic Acid (LABSA 90%)", percentage: 8.0, activeMatterPct: 90, role: "Anionic Surfactant", costPerKg: null },
    { name: "Sodium Hydroxide (Caustic Soda Lye 100%)", percentage: 1.05, activeMatterPct: 100, role: "pH Adjuster", costPerKg: null },
    { name: "Sodium Laureth Sulfate (SLES 70%)", percentage: 10.0, activeMatterPct: 70, role: "Anionic Surfactant", costPerKg: null },
    { name: "Cocamidopropyl Betaine (CAPB 30%)", percentage: 3.0, activeMatterPct: 30, role: "Amphoteric Surfactant", costPerKg: null },
    { name: "Sodium Chloride (Salt)", percentage: 1.5, activeMatterPct: 100, role: "Thickener", costPerKg: null },
    { name: "Sodium Citrate (Dihydrate)", percentage: 1.0, activeMatterPct: 100, role: "Chelator", costPerKg: null },
    { name: "Optical Brightener (CBS-X)", percentage: 0.15, activeMatterPct: 100, role: "Additive", costPerKg: null },
    { name: "Phenoxyethanol (Safe Preservative)", percentage: 0.2, activeMatterPct: 100, role: "Preservative", costPerKg: null },
    { name: "Fragrance (Floral / Ocean Fresh)", percentage: 0.3, activeMatterPct: 100, role: "Fragrance", costPerKg: null },
    { name: "Blue / Violet Color Dye", percentage: 0.005, activeMatterPct: 100, role: "Colorant", costPerKg: null },
    { name: "Water (Aqua, Balance to 100%)", percentage: 4.795, activeMatterPct: 0, role: "Solvent", costPerKg: null }
  ],
  "Dishwash Liquid": [
    { name: "Water (Aqua, Demineralized)", percentage: 65.0, activeMatterPct: 0, role: "Solvent", costPerKg: null },
    { name: "Linear Alkylbenzene Sulfonic Acid (LABSA 90%)", percentage: 12.0, activeMatterPct: 90, role: "Anionic Surfactant", costPerKg: null },
    { name: "Sodium Hydroxide (Caustic Soda Lye 100%)", percentage: 1.55, activeMatterPct: 100, role: "pH Adjuster", costPerKg: null },
    { name: "Sodium Laureth Sulfate (SLES 70%)", percentage: 8.0, activeMatterPct: 70, role: "Anionic Surfactant", costPerKg: null },
    { name: "Cocamidopropyl Betaine (CAPB 30%)", percentage: 4.0, activeMatterPct: 30, role: "Amphoteric Surfactant", costPerKg: null },
    { name: "Sodium Chloride (Salt)", percentage: 2.0, activeMatterPct: 100, role: "Thickener", costPerKg: null },
    { name: "Magnesium Sulfate (Epsom Salt)", percentage: 1.0, activeMatterPct: 100, role: "Electrolyte", costPerKg: null },
    { name: "Sodium Benzoate (Safe Eco Preservative)", percentage: 0.2, activeMatterPct: 100, role: "Preservative", costPerKg: null },
    { name: "Lemon Fragrance / Essential Oil", percentage: 0.25, activeMatterPct: 100, role: "Fragrance", costPerKg: null },
    { name: "Yellow Food Grade Dye", percentage: 0.005, activeMatterPct: 100, role: "Colorant", costPerKg: null },
    { name: "Water (Aqua, Balance to 100%)", percentage: 5.995, activeMatterPct: 0, role: "Solvent", costPerKg: null }
  ],
  "Floor Cleaner": [
    { name: "Water (Aqua, Demineralized)", percentage: 90.0, activeMatterPct: 0, role: "Solvent", costPerKg: null },
    { name: "Linear Alcohol Ethoxylate (LAE-9)", percentage: 3.5, activeMatterPct: 100, role: "Nonionic Surfactant", costPerKg: null },
    { name: "Benzalkonium Chloride (BKC 50%)", percentage: 2.0, activeMatterPct: 50, role: "Cationic Disinfectant", costPerKg: null },
    { name: "Isopropyl Alcohol (IPA)", percentage: 1.5, activeMatterPct: 100, role: "Solvent", costPerKg: null },
    { name: "Pine / Citrus Fragrance", percentage: 0.5, activeMatterPct: 100, role: "Fragrance", costPerKg: null },
    { name: "Green Color Dye", percentage: 0.005, activeMatterPct: 100, role: "Colorant", costPerKg: null },
    { name: "Water (Aqua, Balance to 100%)", percentage: 2.495, activeMatterPct: 0, role: "Solvent", costPerKg: null }
  ]
};

interface Props {
  lang?: "en" | "hi" | "mr" | "es" | "fr" | "ar" | "zh";
  translations?: any;
  onFormulaGenerated?: (formula: ActiveFormulaState) => void;
  activeFormula?: ActiveFormulaState | null;
}

export default function FormulaExpert({
  lang: _lang = "en",
  translations: _translations,
  onFormulaGenerated,
  activeFormula
}: Props) {
  // 1. Primary Formulation Configuration
  const [productCategory, setProductCategory] = useState<string>(() => {
    const raw = activeFormula?.category || activeFormula?.productType || localStorage.getItem("formula_expert_category");
    if (!raw) return "UNKNOWN_PRODUCT_CATEGORY";
    return normalizeProductCategory(raw);
  });

  const [batchSizeKg, setBatchSizeKg] = useState<number>(() => {
    if (activeFormula) {
      const existingBatch = activeFormula.batchSizeKg ?? activeFormula.batchSize;
      return typeof existingBatch === 'number' && Number.isFinite(existingBatch) && existingBatch > 0 ? existingBatch : Number.NaN;
    }
    const saved = Number(localStorage.getItem("formula_expert_batchSize"));
    return Number.isFinite(saved) && saved > 0 ? saved : 100;
  });

  const [formulaName, setFormulaName] = useState<string>(() => {
    return activeFormula?.name || "New Formula";
  });

  const [waterHardnessPpm, setWaterHardnessPpm] = useState<number | null>(() => {
    const saved = activeFormula?.waterHardnessSource === 'USER_ENTERED' || activeFormula?.waterHardnessSource === 'MEASURED'
      ? activeFormula.waterHardnessPpm
      : undefined;
    // The legacy key was written even for the old 150 ppm default; its provenance is unknowable.
    localStorage.removeItem("formula_expert_waterHardness");
    return typeof saved === 'number' && Number.isFinite(saved) && saved >= 0 ? saved : null;
  });

  // 2. Ingredients List State
  const [ingredients, setIngredients] = useState<FormulationIngredient[]>(() => {
    if (activeFormula?.ingredients && activeFormula.ingredients.length > 0) {
      return activeFormula.ingredients.map((ing, idx) => ({
        ...ing,
        id: ing.id || `ing-${Date.now()}-${idx}`,
        percentage: readFormulaPercentage(ing),
        activeMatterPct: readFormulaActiveMatter(ing),
        costPerKg: readFormulaCost(ing),
        role: ing.role || ing.function || getAuditedIngredientCategory(ing.name || "")
      }));
    }
    const cat = localStorage.getItem("formula_expert_category") || "Laundry Liquid";
    const defaults = DEFAULT_FORMULAS[cat] || DEFAULT_FORMULAS["Laundry Liquid"];
    return defaults.map((item, idx) => ({
      id: `ing-${Date.now()}-${idx}`,
      name: item.name,
      percentage: item.percentage,
      activeMatterPct: item.activeMatterPct,
      role: item.role || getAuditedIngredientCategory(item.name),
      costPerKg: item.costPerKg ?? null
    }));
  });

  const [hasAnalyzed, setHasAnalyzed] = useState<boolean>(true);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [showInciModal, setShowInciModal] = useState<boolean>(false);
  const [showCOAModal, setShowCOAModal] = useState<boolean>(false);
  const [powderLabInputs, setPowderLabInputs] = useState<PowderLabMeasurementInputs>({});
  const [powderBalanceToast, setPowderBalanceToast] = useState<string | null>(null);

  // Workflow State for Staged Scientific Analysis
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isCalibrationModalOpen, setIsCalibrationModalOpen] = useState<boolean>(false);
  const [isRefinementModalOpen, setIsRefinementModalOpen] = useState<boolean>(false);
  const [refinementProposals, setRefinementProposals] = useState<RefinementProposal[]>([]);
  const [workflowProgress, setWorkflowProgress] = useState<StagedWorkflowProgress | null>(null);
  const [forensicAuditReport, setForensicAuditReport] = useState<ForensicAuditReport | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeAnalysisIdRef = useRef<string | null>(null);

  // Gemini Chemistry Chatbot Modal State
  const [showChemistryChat, setShowChemistryChat] = useState<boolean>(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'editor' | 'comparison'>('editor');

  // Gemini AI Unknown Ingredient Web Research State
  const [researchingIngId, setResearchingIngId] = useState<string | null>(null);
  const [researchNotification, setResearchNotification] = useState<string | null>(null);
  const [comparisonFormula, setComparisonFormula] = useState<ActiveFormulaState | null>(null);
  const [scoreHistory, setScoreHistory] = useState<Array<{ timestamp: string; score: number; label: string }>>(() => {
    try {
      const saved = localStorage.getItem("lab_alignment_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [isAddIngredientModalOpen, setIsAddIngredientModalOpen] = useState<boolean>(false);
  const [isCollabOpen, setIsCollabOpen] = useState<boolean>(false);
  const [collabChemistCount, setCollabChemistCount] = useState<number>(collaborationManager.getSessionState().chemists.length);

  useEffect(() => {
    const unsub = collaborationManager.subscribe((state) => {
      setCollabChemistCount(state.chemists.length);
    });
    return () => {
      unsub();
    };
  }, []);

  // Persist history changes
  useEffect(() => {
    localStorage.setItem("lab_alignment_history", JSON.stringify(scoreHistory));
  }, [scoreHistory]);

  const handleOpenChemistryChat = (prompt?: string) => {
    setChatInitialPrompt(prompt);
    setShowChemistryChat(true);
  };

  // Determine formulation engine type (Powder vs Liquid)
  const isPowder = isPowderCategory(productCategory);

  // Decoupled Deep Scientific Analysis State (Frozen snapshot of analyzed formula state)
  const [deepAnalysisState, setDeepAnalysisState] = useState<DeepAnalysisState>(() => {
    const initCat = activeFormula?.category || activeFormula?.productType
      ? normalizeProductCategory(activeFormula.category || activeFormula.productType!)
      : normalizeProductCategory(localStorage.getItem("formula_expert_category") || "Laundry Liquid");
    const storedBatch = Number(localStorage.getItem("formula_expert_batchSize"));
    const existingBatch = activeFormula?.batchSizeKg ?? activeFormula?.batchSize;
    const initBatch = activeFormula
      ? (typeof existingBatch === 'number' && Number.isFinite(existingBatch) && existingBatch > 0 ? existingBatch : Number.NaN)
      : (Number.isFinite(storedBatch) && storedBatch > 0 ? storedBatch : 100);
    const initHardness = activeFormula?.waterHardnessSource === 'USER_ENTERED' || activeFormula?.waterHardnessSource === 'MEASURED'
      ? (typeof activeFormula.waterHardnessPpm === 'number' && Number.isFinite(activeFormula.waterHardnessPpm) && activeFormula.waterHardnessPpm >= 0 ? activeFormula.waterHardnessPpm : null)
      : null;
    const initName = activeFormula?.name || "New Formula";
    let initIngs: FormulationIngredient[] = [];
    if (activeFormula?.ingredients && activeFormula.ingredients.length > 0) {
      initIngs = activeFormula.ingredients.map((ing, idx) => ({
        ...ing,
        id: ing.id || `ing-${Date.now()}-${idx}`,
        percentage: readFormulaPercentage(ing),
        activeMatterPct: readFormulaActiveMatter(ing),
        costPerKg: readFormulaCost(ing),
        role: ing.role || ing.function || getAuditedIngredientCategory(ing.name || "")
      }));
    } else {
      const catKey = localStorage.getItem("formula_expert_category") || "Laundry Liquid";
      const defaults = DEFAULT_FORMULAS[catKey] || DEFAULT_FORMULAS["Laundry Liquid"];
      initIngs = defaults.map((item, idx) => ({
        id: `ing-${Date.now()}-${idx}`,
        name: item.name,
        percentage: item.percentage,
        activeMatterPct: item.activeMatterPct,
        role: item.role || getAuditedIngredientCategory(item.name),
        costPerKg: item.costPerKg ?? null
      }));
    }

    return runDeepScientificAnalysis({
      formulaName: initName,
      productCategory: initCat,
      productSubProfileId: activeFormula?.productSubProfileId,
      batchSizeKg: initBatch,
      waterHardnessPpm: initHardness,
      ingredients: initIngs,
      powderLabInputs: {},
      activeFormulaVersion: (activeFormula as any)?.version || '1.0.0'
    });
  });

  // Current live formula fingerprint (updated immediately on every edit)
  const currentFingerprint = useMemo(() => {
    return computeFormulaFingerprint({
      formulaName,
      productCategory,
      productSubProfileId: activeFormula?.productSubProfileId,
      batchSizeKg,
      waterHardnessPpm,
      ingredients,
      powderLabInputs
    });
  }, [formulaName, productCategory, activeFormula?.productSubProfileId, batchSizeKg, waterHardnessPpm, ingredients, powderLabInputs]);

  // Stale analysis indicator flag
  const isStale = useMemo(() => {
    if (!deepAnalysisState) return false;
    return currentFingerprint !== deepAnalysisState.fingerprint;
  }, [currentFingerprint, deepAnalysisState]);

  // Scientific result selectors preserve unavailable values; UI defaults must never imply a completed calculation.
  const scientificResults = useMemo(() => {
    const res = deepAnalysisState?.scientificResults || {};
    return {
      pH: typeof res.pH === 'number' && Number.isFinite(res.pH) ? res.pH : null,
      hlb: typeof res.hlb === 'number' && Number.isFinite(res.hlb) ? res.hlb : null,
      viscosity: res.viscosity ?? 'NOT EVALUATED',
      density: res.density || {
        densityGPerCm3: null,
        specificGravity: null,
        densityStatus: 'INSUFFICIENT_DATA'
      },
      nvrResult: res.nvrResult || {
        nvrPercentage: null,
        isComplete: false,
        dataCompleteness: null,
        unknownIngredients: [],
        status: 'INSUFFICIENT_DATA'
      },
      totalSolids: res.totalSolids ?? null,
      activeSurfactants: res.activeSurfactants ?? res.activeMatter ?? null,
      rawSurfactants: res.rawSurfactants ?? null,
      waterPct: res.waterPct ?? null,
      surfactantBreakdown: res.surfactantBreakdown ?? null,
      cmc: res.cmc || {
        available: false,
        ppm: null,
        molar: null,
        eligibilityStatus: 'UNAVAILABLE',
        eligibilityReasons: []
      },
      cleaning: res.cleaning || {
        cleaningScore: null,
        isMeasured: false,
        cpi: null,
        provenance: 'INSUFFICIENT_DATA',
        status: 'INSUFFICIENT_DATA'
      },
      waterHardness: res.waterHardness || {
        status: 'NOT_EVALUATED',
        isApplicable: true,
        description: 'Explicit hardness and wash-scenario inputs are required.',
        totalSequestrationMg: null,
        chelationCapacityMg: null,
        builderCapacityMg: null,
        washDoseGrams: null
      },
      chelatorNames: res.chelatorNames || [],
      foam: res.foam ?? 'UNKNOWN',
      compatibility: res.compatibility || {
        compatible: false,
        compatibilityScore: null,
        compatibilityStatusSemantic: 'UNKNOWN',
        status: 'NOT_EVALUATED',
        warnings: [],
        alerts: []
      },
      categorySuitability: res.categorySuitability ?? 'UNKNOWN',
      health: res.health || {
        finalScore: null,
        rating: 'ASSESSMENT_INCOMPLETE',
        alerts: [],
        isAssessmentComplete: false
      },
      screeningStatus: res.screeningStatus ?? 'NOT_EVALUATED',
      specVerdict: res.specVerdict ?? 'PENDING',
      labEvidenceVerdict: res.labEvidenceVerdict ?? 'NOT LAB VALIDATED',
      releaseGateDecision: res.releaseGateDecision ?? 'BLOCKED',
      verdictReasons: res.verdictReasons || [],
      attentionExplanation: res.attentionExplanation ?? 'Scientific analysis has not been run for this formula.',
      aiGrade: res.aiGrade ?? null,
      expertReport: res.expertReport ? {
        strengths: Array.isArray(res.expertReport.strengths) ? res.expertReport.strengths : [],
        issues: Array.isArray(res.expertReport.issues) ? res.expertReport.issues : [],
        recommendations: Array.isArray(res.expertReport.recommendations) ? res.expertReport.recommendations : [],
        productCategoryContext: res.expertReport.productCategoryContext || {},
        ...res.expertReport
      } : null,
      ...res
    };
  }, [deepAnalysisState?.scientificResults]);

  const powderReport = deepAnalysisState?.powderReport;

  const lastEmittedFormulaKeyRef = useRef<string>("");
  const lastImportedFormulaKeyRef = useRef<string>("");

  // Sync when activeFormula prop updates from Formula Library or external load
  useEffect(() => {
    if (activeFormula?.ingredients && activeFormula.ingredients.length > 0) {
      const formulaKey = `${activeFormula.id || ''}_${activeFormula.name || ''}_${activeFormula.ingredients.map(i => `${i.name}:${i.percentage}:${i.activeMatterPct}`).join(';')}_${activeFormula.batchSizeKg || activeFormula.batchSize || ''}_HARDNESS:${activeFormula.waterHardnessSource || 'UNKNOWN'}:${activeFormula.waterHardnessPpm ?? 'UNKNOWN'}`;
      if (formulaKey === lastEmittedFormulaKeyRef.current || formulaKey === lastImportedFormulaKeyRef.current) {
        return;
      }
      lastImportedFormulaKeyRef.current = formulaKey;

      const rawCat = activeFormula.category || activeFormula.productType;
      const cat = rawCat ? normalizeProductCategory(rawCat) : "UNKNOWN_PRODUCT_CATEGORY";
      const batchCandidate = activeFormula.batchSizeKg ?? activeFormula.batchSize;
      const batch = typeof batchCandidate === 'number' && Number.isFinite(batchCandidate) && batchCandidate > 0 ? batchCandidate : Number.NaN;
      const name = activeFormula.name || "New Formula";
      const ings = activeFormula.ingredients.map((ing, idx) => ({
        ...ing,
        id: ing.id || `ing-${Date.now()}-${idx}`,
        percentage: readFormulaPercentage(ing),
        activeMatterPct: readFormulaActiveMatter(ing),
        costPerKg: readFormulaCost(ing),
        role: ing.role || ing.function || getAuditedIngredientCategory(ing.name || "")
      }));

      setProductCategory(cat);
      setBatchSizeKg(batch);
      setFormulaName(name);
      setWaterHardnessPpm(activeFormula.waterHardnessSource === 'USER_ENTERED' || activeFormula.waterHardnessSource === 'MEASURED'
        ? (typeof activeFormula.waterHardnessPpm === 'number' && Number.isFinite(activeFormula.waterHardnessPpm) && activeFormula.waterHardnessPpm >= 0 ? activeFormula.waterHardnessPpm : null)
        : null);
      setIngredients(ings);

      const snapshot = {
        formulaName: name,
        productCategory: cat,
        productSubProfileId: activeFormula.productSubProfileId,
        batchSizeKg: batch,
        waterHardnessPpm: activeFormula.waterHardnessSource === 'USER_ENTERED' || activeFormula.waterHardnessSource === 'MEASURED' ? activeFormula.waterHardnessPpm ?? null : null,
        ingredients: ings,
        powderLabInputs,
        activeFormulaVersion: (activeFormula as any)?.version || '1.0.0'
      };
      setDeepAnalysisState(runDeepScientificAnalysis(snapshot));
      setHasAnalyzed(true);
    }
  }, [activeFormula]);

  // Live synchronizer: broadcast working draft edits to activeFormula and localStorage SSOT
  useEffect(() => {
    if (ingredients && ingredients.length > 0) {
      const formulaKey = `${activeFormula?.id || 'live-draft'}_${formulaName}_${ingredients.map(i => `${i.name}:${i.percentage}:${i.activeMatterPct}`).join(';')}_${batchSizeKg}`;
      if (formulaKey === lastImportedFormulaKeyRef.current || formulaKey === lastEmittedFormulaKeyRef.current) {
        return;
      }
      lastEmittedFormulaKeyRef.current = formulaKey;

      const activeObj: ActiveFormulaState = {
        id: activeFormula?.id || `formula-${Date.now()}`,
        name: formulaName || `${productCategory} Formulation`,
        productType: productCategory,
        category: productCategory,
        batchSizeKg,
        batchSize: batchSizeKg,
        waterHardnessPpm,
        waterHardnessSource: waterHardnessPpm === null ? 'UNKNOWN' : 'USER_ENTERED',
        targetPH: scientificResults?.pH,
        ingredients: ingredients.map((ing, idx) => ({
          ...ing,
          id: ing.id || `ing-${idx}`,
          percentage: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
          percent: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
          activeMatterPct: readFormulaActiveMatter(ing),
          costPerKg: readFormulaCost(ing),
          role: ing.role || ing.function || getAuditedIngredientCategory(ing.name || "")
        }))
      };

      try {
        localStorage.setItem("aiformulator_formulationResult", JSON.stringify(activeObj));
      } catch (e) {}

      if (onFormulaGenerated) {
        onFormulaGenerated(activeObj);
      }
    }
  }, [ingredients, formulaName, productCategory, batchSizeKg, onFormulaGenerated]);

  // Persist simple state to localStorage
  useEffect(() => {
    localStorage.setItem("formula_expert_category", productCategory);
    localStorage.setItem("formula_expert_batchSize", String(batchSizeKg));
    if (waterHardnessPpm === null) localStorage.removeItem("formula_expert_waterHardness");
    else localStorage.setItem("formula_expert_waterHardness", String(waterHardnessPpm));
  }, [productCategory, batchSizeKg, waterHardnessPpm]);

  // Handle Category Change (Loads default template, preserving user-entered prices for matching raw materials)
  const handleCategoryChange = (newCat: string) => {
    setProductCategory(newCat);
    if (DEFAULT_FORMULAS[newCat]) {
      const defaults = DEFAULT_FORMULAS[newCat];
      setIngredients((prev) =>
        defaults.map((item, idx) => {
          const match = prev.find(
            (p) => p.name.trim().toLowerCase() === item.name.trim().toLowerCase()
          );
          const hasPreserved = match && typeof match.costPerKg === 'number' && !isNaN(match.costPerKg) && match.costPerKg >= 0;
          const preservedPrice = hasPreserved
            ? match.costPerKg
            : (item.costPerKg ?? null);
          return {
            id: `ing-${Date.now()}-${idx}`,
            name: item.name,
            percentage: item.percentage,
            activeMatterPct: item.activeMatterPct,
            role: item.role || getAuditedIngredientCategory(item.name),
            costPerKg: preservedPrice
          };
        })
      );
    }
  };

  // Open Category Library Modal to add new ingredients
  const handleAddIngredient = () => {
    setIsAddIngredientModalOpen(true);
  };

  // Add Blank Custom Row (for users who prefer typing without catalog)
  const handleAddBlankIngredient = () => {
    const newIng: FormulationIngredient = {
      id: `ing-${Date.now()}-${ingredients.length}`,
      name: "",
      percentage: Number.NaN,
      activeMatterPct: undefined,
      role: "Additive",
      costPerKg: null
    };
    setIngredients((prev) => [...prev, newIng]);
  };

  // Add Ingredient chosen from Category Library Modal (Ionic, Nonionic, Builders, Chelators, etc.)
  const handleAddIngredientFromCategoryModal = (selected: UniversalIngredient) => {
    const isUnknownActive = selected.id === 'aristo-9' || selected.unknownProperties?.includes('activeMatter');
    const newIng: FormulationIngredient = {
      id: `ing-${Date.now()}-${ingredients.length}`,
      name: selected.name,
      percentage: Number.NaN,
      category: selected.category,
      role: selected.category || selected.function || getAuditedIngredientCategory(selected.name),
      function: selected.function,
      activeMatterPct: isUnknownActive ? undefined : (selected.activeDefault ?? selected.activeMatter),
      activeMatterInputSource: isUnknownActive ? 'UNKNOWN' : (selected.activeDefault ?? selected.activeMatter) !== undefined ? 'CATALOG_DEFAULT' : 'UNKNOWN',
      costPerKg: typeof selected.costPerKg === 'number' && !isNaN(selected.costPerKg) ? selected.costPerKg : null,
      hlb: selected.hlb !== null && selected.hlb !== undefined ? selected.hlb : undefined,
      hlbValue: selected.hlb !== null && selected.hlb !== undefined ? selected.hlb : undefined,
      casNumber: selected.casNumber,
      inciName: selected.inciName,
      phMin: selected.phMin,
      phMax: selected.phMax,
      canonicalIngredientId: selected.id,
      identityType: selected.identityType
    };
    setIngredients((prev) => [...prev, newIng]);
    setResearchNotification(`✓ Added "${selected.name}" (${selected.category}) to formulation.`);
  };

  // Remove Ingredient Row
  const handleRemoveIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  };

  // Select Commercial Ingredient from Master Universal Library (Preserves user's entered costPerKg)
  const handleSelectUniversalIngredient = (id: string, selected: UniversalIngredient) => {
    setIngredients((prev) =>
      prev.map((ing) => {
        if (ing.id !== id) return ing;
        const isUnknownActive = selected.id === 'aristo-9' || selected.unknownProperties?.includes('activeMatter');
        return {
          ...ing,
          name: selected.name,
          category: selected.category,
          role: selected.category || selected.function || getAuditedIngredientCategory(selected.name),
          function: selected.function,
          activeMatterPct: isUnknownActive ? undefined : (selected.activeDefault ?? selected.activeMatter),
          activeMatterInputSource: isUnknownActive ? 'UNKNOWN' : (selected.activeDefault ?? selected.activeMatter) !== undefined ? 'CATALOG_DEFAULT' : 'UNKNOWN',
          activeMatterEvidenceId: undefined,
          activeMatterEvidenceUrl: undefined,
          canonicalIngredientId: selected.id,
          identityType: selected.identityType,
          costPerKg: readFormulaCost(ing),
          hlb: selected.hlb !== null && selected.hlb !== undefined ? selected.hlb : undefined,
          hlbValue: selected.hlb !== null && selected.hlb !== undefined ? selected.hlb : undefined,
          casNumber: selected.casNumber,
          inciName: selected.inciName,
          phMin: selected.phMin,
          phMax: selected.phMax
        };
      })
    );
  };

  // Update Ingredient Property (Preserves formulator price control strictly)
  const handleUpdateIngredient = (id: string, field: keyof FormulationIngredient, val: any) => {
    setIngredients((prev) =>
      prev.map((ing) => {
        if (ing.id !== id) return ing;
        const updated = {
          ...ing,
          [field]: field === "costPerKg"
            ? (val === "" || val === null || val === undefined || isNaN(Number(val)) ? null : Math.max(0, Number(val)))
            : val
        };
        if (field === "name") {
          const matchedResolution = resolveUniversalIngredientIdentity(String(val));
          const matched = matchedResolution?.ingredient;
          if (matched) {
            const isUnknownActive = matched.id === 'aristo-9' || matched.unknownProperties?.includes('activeMatter');
            const preserveUserActiveMatter = ing.activeMatterInputSource === 'USER_ENTERED' || matchedResolution?.gradeCompatible === false;
            updated.activeMatterPct = preserveUserActiveMatter ? ing.activeMatterPct : isUnknownActive ? undefined : matched.activeDefault;
            updated.activeMatterInputSource = preserveUserActiveMatter ? (ing.activeMatterInputSource || 'UNKNOWN') : isUnknownActive ? 'UNKNOWN' : matched.activeDefault !== undefined ? 'CATALOG_DEFAULT' : 'UNKNOWN';
            updated.activeMatterEvidenceId = undefined;
            updated.activeMatterEvidenceUrl = undefined;
            updated.canonicalIngredientId = matched.id;
            updated.identityType = matched.identityType;
            updated.category = matched.category;
            updated.role = matched.category || matched.function || getAuditedIngredientCategory(matched.name);
            updated.function = matched.function;
            // Retain user's entered price without overwriting from library
            updated.costPerKg = ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? Number(ing.costPerKg) : null;
            if (matched.hlb !== null && matched.hlb !== undefined) {
              updated.hlb = matched.hlb;
              updated.hlbValue = matched.hlb;
            }
            updated.casNumber = matched.casNumber;
            updated.inciName = matched.inciName;
            updated.phMin = matched.phMin;
            updated.phMax = matched.phMax;
          } else {
            const autoCat = getAuditedIngredientCategory(val);
            const hasUserEnteredActiveMatter = ing.activeMatterInputSource === 'USER_ENTERED';
            updated.canonicalIngredientId = undefined;
            updated.identityType = undefined;
            updated.casNumber = undefined;
            updated.inciName = undefined;
            updated.activeMatterPct = hasUserEnteredActiveMatter ? ing.activeMatterPct : undefined;
            updated.activeMatterInputSource = hasUserEnteredActiveMatter ? 'USER_ENTERED' : 'UNKNOWN';
            updated.activeMatterEvidenceId = undefined;
            updated.activeMatterEvidenceUrl = undefined;
            updated.role = autoCat;
            // Retain user-entered price
            updated.costPerKg = ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? Number(ing.costPerKg) : null;
          }
        }
        if (field === 'activeMatterPct' || field === 'activePercent' || field === 'activeMatterPurity') {
          // Keep legacy aliases synchronized so a cleared primary field cannot
          // fall through to a stale catalog/user alias in downstream engines.
          updated.activeMatterPct = val === '' || val === null || val === undefined ? undefined : Number(val);
          updated.activePercent = updated.activeMatterPct;
          updated.activeMatterPurity = updated.activeMatterPct;
          updated.activeMatterInputSource = 'USER_ENTERED';
          updated.activeMatterEvidenceId = undefined;
          updated.activeMatterEvidenceUrl = undefined;
        }
        if (field === 'hlb') {
          updated.hlb = val === '' || val === null || val === undefined ? undefined : Number(val);
          updated.hlbValue = updated.hlb;
        }
        if (['density', 'hlb', 'phMin', 'phMax', 'nonVolatileFraction'].includes(String(field))) {
          const nextSources = { ...(ing.propertyInputSources || {}) };
          if (val === '' || val === null || val === undefined) delete nextSources[String(field)];
          else nextSources[String(field)] = 'USER_ENTERED';
          updated.propertyInputSources = nextSources;
        }
        return updated;
      })
    );
  };

  // Gemini AI Unknown Chemical & Raw Material Web Research Handler
  const handleResearchUnknownIngredient = async (ingId: string, ingredientName: string) => {
    if (!ingredientName.trim() || researchingIngId) return;
    const existing = resolveUniversalIngredientIdentity(ingredientName.trim());
    if (existing?.ingredient) {
      setResearchNotification(existing.gradeCompatible
        ? '"' + existing.ingredient.name + '" already exists in the database. Gemini was not called.'
        : '"' + existing.ingredient.name + '" is already in the database; verify the commercial grade. Gemini was not called.');
      return;
    }
    setResearchingIngId(ingId);
    setResearchNotification(`🔍 Researching TDS & specifications for "${ingredientName.trim()}" on web via Gemini AI...`);
    try {
      const res = await apiFetch('/api/ai/research-ingredient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nameOrAlias: ingredientName.trim() })
      });
      const researchData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(researchData.error || researchData.details || `Research request failed (HTTP ${res.status}).`);
      }

      if (researchData.localMatch) {
        setResearchNotification(researchData.message || 'Ingredient already exists locally. Gemini was skipped.');
        return;
      }
      if (researchData.requiresUserApproval !== false) {
        const summary = typeof researchData.summary === 'string' ? researchData.summary : '';
        const parameters = researchData.parameters && typeof researchData.parameters === 'object'
          ? Object.entries(researchData.parameters)
              .filter(([, value]) => value !== null && value !== undefined && typeof value !== 'object')
              .slice(0, 6)
              .map(([key, value]) => `${key}: ${String(value)}`)
              .join(' | ')
          : '';
        const sources = Array.isArray(researchData.sources)
          ? researchData.sources.slice(0, 3).map((source: any) =>
              [source.title, source.url].filter(Boolean).join(' — ')
            ).join(' | ')
          : '';
        const details = [summary, parameters, sources].filter(Boolean).join(' | ');
        setResearchNotification(
          'Web research returned an unverified candidate. Review the original TDS/SDS/COA before using values in calculations or approving it. ' +
          (details || 'No usable extracted properties or source references were returned.')
        );
        return;
      }


      // Apply verified data to backend/canonical memory
      const applyRes = await apiFetch('/api/ai/apply-verified-ingredient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ researchResult: researchData })
      });
      const applyData = await applyRes.json();
      const updated = applyData.updatedIngredient;

      if (updated) {
        // Save to persistent Dexie storage
        try {
          const dynamicSetting = await db.userSettings.get('dynamic_ingredients');
          let dynamicList: any[] = dynamicSetting && Array.isArray(dynamicSetting.value) ? dynamicSetting.value : [];
          dynamicList = dynamicList.filter(i => i.id !== updated.id);
          dynamicList.push(updated);
          await db.userSettings.put({
            key: 'dynamic_ingredients',
            value: dynamicList,
            updatedAt: new Date().toISOString()
          });
        } catch {}

        // Save into runtime UNIVERSAL_INGREDIENTS library
        const existingIdx = UNIVERSAL_INGREDIENTS.findIndex(u => u.id === updated.id || u.name.toLowerCase() === updated.name.toLowerCase());
        if (existingIdx !== -1) {
          UNIVERSAL_INGREDIENTS[existingIdx] = updated;
        } else {
          UNIVERSAL_INGREDIENTS.push(updated);
        }

        // Apply updated scientific parameters to active ingredients list
        setIngredients(prev => prev.map(ing => {
          if (ing.id !== ingId) return ing;
          return {
            ...ing,
            name: updated.name,
            category: updated.category,
            role: updated.category || updated.function || 'Researched Component',
            function: updated.function,
            activeMatterPct: updated.activeDefault,
            activePercent: updated.activeDefault,
            activeMatterInputSource: 'CATALOG_DEFAULT',
            canonicalIngredientId: updated.id,
            density: updated.density,
            hlb: updated.hlb,
            hlbValue: updated.hlb,
            casNumber: updated.casNumber,
            inciName: updated.inciName,
            phMin: updated.phMin,
            phMax: updated.phMax,
            provenance: updated.provenance,
            notes: `Researched via Gemini AI (${updated.activeDefault}% Active | ${updated.category})`
          };
        }));

        setResearchNotification(`✓ "${updated.name}" verified by Gemini! Active: ${updated.activeDefault}%, ${updated.category}. Formula recalculated.`);
        setTimeout(() => setResearchNotification(null), 6000);
      }
    } catch (err: any) {
      setResearchNotification(`Research notice: ${err?.message || 'Could not retrieve external data'}`);
      setTimeout(() => setResearchNotification(null), 5000);
    } finally {
      setResearchingIngId(null);
    }
  };

  // Auto-Balance Water to exactly 100% (For Liquid Formulations ONLY)
  const handleAutoBalanceWater = () => {
    if (isPowder) {
      handleVerifyPowderBalance();
      return;
    }

    const list = [...ingredients];
    const waterIdx = list.findIndex(
      (ing) =>
        (ing.name || "").toLowerCase().includes("water") ||
        (ing.name || "").toLowerCase().includes("aqua") ||
        (ing.role && ing.role.toLowerCase().includes("solvent"))
    );

    const nonWaterRows = list.filter((_, idx) => idx !== waterIdx);
    if (nonWaterRows.some(ing => !Number.isFinite(readFormulaPercentage(ing)) || readFormulaPercentage(ing) < 0 || readFormulaPercentage(ing) > 100)) {
      setPowderBalanceToast('Cannot auto-balance water: one or more non-water ingredient percentages are missing or invalid. Enter valid percentages first.');
      return;
    }
    const nonWaterSum = nonWaterRows.reduce((sum, ing) => sum + readFormulaPercentage(ing), 0);

    const balancedWaterPct = Math.max(0, Number((100 - nonWaterSum).toFixed(3)));

    if (waterIdx !== -1) {
      list[waterIdx].percentage = balancedWaterPct;
    } else {
      list.push({
        id: `ing-water-${Date.now()}`,
        name: "Water (Aqua, Demineralized)",
        percentage: balancedWaterPct,
        activeMatterPct: 0,
        role: "Solvent",
        costPerKg: null
      });
    }

    setIngredients(list);
  };

  // Verify Powder Mass Balance (Strictly NO auto-water addition)
  const handleVerifyPowderBalance = () => {
    const percentages = ingredients.map(readFormulaPercentage);
    if (percentages.some(pct => !Number.isFinite(pct) || pct < 0 || pct > 100)) {
      setPowderBalanceToast('Invalid powder formula: one or more ingredient percentages are missing or outside 0–100%.');
      setTimeout(() => setPowderBalanceToast(null), 8000);
      return;
    }
    const sum = percentages.reduce((s, pct) => s + pct, 0);
    if (Math.abs(sum - 100) < 0.01) {
      setPowderBalanceToast("✓ 100.00% Stoichiometric Mass Balance: All solid builders, surfactants, and fillers sum to exact 100.00% batch.");
    } else if (sum < 100) {
      const missing = (100 - sum).toFixed(2);
      setPowderBalanceToast(`⚠️ Incomplete Powder Formula: Current sum is ${sum.toFixed(2)}% (Missing ${missing} percentage points). Balance with inorganic builders (Soda Ash, Zeolite 4A) or functional bulking salts (Sodium Sulfate) — do NOT add water.`);
    } else {
      const excess = (sum - 100).toFixed(2);
      setPowderBalanceToast(`⚠️ Excess Powder Formula: Current sum is ${sum.toFixed(2)}% (Exceeds 100% by ${excess}%). Re-scale solid ingredients.`);
    }
    setTimeout(() => setPowderBalanceToast(null), 8000);
  };

  // Authoritative Cost Calculation Report (User-Controlled Pricing) - Immediate Live Reaction
  // One ingredient/batch snapshot feeds both authoritative costing and bounded evidence.
  const formulaCostEvidence = useMemo(
    () => calculateBatchCostReport(ingredients, batchSizeKg),
    [ingredients, batchSizeKg]
  );
  const formulaCost: FormulaCostReport = formulaCostEvidence.authoritativeCost;

  // Commercial Margin Projections (Driven strictly by user raw-material cost) - Immediate Live Reaction
  const marginChain = useMemo(() => {
    return calculateCommercialMarginChain(ingredients, batchSizeKg, 12, 15);
  }, [ingredients, batchSizeKg]);

  // Live Totals Calculations (Decoupled, strictly reflecting immediate live editing inputs)
  const totals = useMemo(() => {
    const totalRaw = getFormulaMassBalance(ingredients);
    const compositionValid = Number.isFinite(totalRaw);
    const rawSurfactants = compositionValid ? calculateRawSurfactants(ingredients) : Number.NaN;
    const boundedActiveMatter = calculateBoundedActiveMatter(ingredients);
    const activeSurfactants = compositionValid && boundedActiveMatter.status === 'COMPLETE'
      ? calculateActiveSurfactants(ingredients)
      : Number.NaN;

    // Water % calculation: strictly 0 for powder unless user explicitly added water
    const waterIng = ingredients.find(
      (i) => (i.name || "").toLowerCase().includes("water") || (i.name || "").toLowerCase().includes("aqua")
    );
    const waterPct = waterIng && Number.isFinite(readFormulaPercentage(waterIng)) ? readFormulaPercentage(waterIng) : (waterIng ? Number.NaN : 0);

    return {
      totalRaw: Number(totalRaw.toFixed(2)),
      rawSurfactants: Number(rawSurfactants.toFixed(2)),
      activeSurfactants: Number.isFinite(activeSurfactants) ? Number(activeSurfactants.toFixed(2)) : null,
      activeMatterEvidence: boundedActiveMatter,
      waterPct: Number(waterPct.toFixed(2)),
      missingPct: Number.isFinite(totalRaw) ? Math.max(0, Number((100 - totalRaw).toFixed(2))) : Number.NaN,
      costPerKg: formulaCost.costPerKg,
      totalBatchCost: formulaCost.totalBatchCost,
      isBalanced: Number.isFinite(totalRaw) && Math.abs(totalRaw - 100) < 0.05
    };
  }, [ingredients, formulaCost, isPowder]);

  // Lab-Alignment Score Calculation
  const labAlignmentScore = useMemo(() => {
    // Find a standard reference formula for this category
    const benchmark = comparisonFormula || FORMULAS.find(f => 
      normalizeProductCategory(f.category || '') === normalizeProductCategory(productCategory)
    ) as ActiveFormulaState;

    if (!benchmark) return null;
    return calculateLabAlignmentScore({ ingredients }, benchmark);
  }, [ingredients, productCategory, comparisonFormula]);

  // Context payload prepared for Gemini Chemistry Assistant
  const formulaChatContext: FormulaChatContext = useMemo(() => {
    const warningsList: string[] = [];
    if (forensicAuditReport?.discrepancies) {
      warningsList.push(...forensicAuditReport.discrepancies);
    }
    if (scientificResults?.verdictReasons) {
      warningsList.push(...scientificResults.verdictReasons);
    }

    return {
      formulaName,
      productCategory,
      productType: productCategory,
      batchSizeKg,
      waterHardnessPpm,
      ingredients: ingredients.map((i) => ({
        name: i.name,
        percentage: Number.isFinite(Number(i.percentage)) ? Number(i.percentage) : null,
        activeMatterPct: i.activeMatterPct,
        role: i.role,
        costPerKg: i.costPerKg
      })),
      properties: {
        pH: scientificResults?.pH,
        viscosity: scientificResults?.viscosity,
        activeMatter: scientificResults?.activeSurfactants,
        calculatedHlb: scientificResults?.hlb
      },
      warnings: warningsList,
      verdictReasons: scientificResults?.verdictReasons,
      specVerdict: scientificResults?.specVerdict,
      screeningStatus: scientificResults?.screeningStatus,
      fingerprint: currentFingerprint
    };
  }, [
    formulaName,
    productCategory,
    batchSizeKg,
    waterHardnessPpm,
    ingredients,
    scientificResults,
    forensicAuditReport,
    currentFingerprint
  ]);

  // Execute Check Formula Action (Explicitly triggers genuine staged scientific execution pipeline)
  const handleCheckFormula = async () => {
    if (isAnalyzing) return; // Prevent duplicate concurrent submissions

    // Cancel any previous in-flight workflow
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const analysisToken = `req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    activeAnalysisIdRef.current = analysisToken;

    setIsAnalyzing(true);
    setAnalysisError(null);

    const snapshot: FormulaAnalysisSnapshot = {
      formulaName,
      productCategory,
      batchSizeKg,
      waterHardnessPpm,
      ingredients: ingredients.map((ing) => ({ ...ing })),
      powderLabInputs: { ...powderLabInputs },
      activeFormulaVersion: (activeFormula as any)?.version || '1.0.0'
    };

    try {
      const result = await executeStagedScientificAnalysis({
        snapshot,
        currentLiveFingerprint: currentFingerprint,
        onProgress: (prog) => {
          if (activeAnalysisIdRef.current === analysisToken && !controller.signal.aborted) {
            setWorkflowProgress(prog);
          }
        },
        abortSignal: controller.signal
      });

      // Ignore if superseded by a newer run or aborted
      if (activeAnalysisIdRef.current !== analysisToken || controller.signal.aborted) {
        return;
      }

      setWorkflowProgress({
        analysisId: result.analysisId,
        status: result.status,
        currentStageId: null,
        completedStageCount: result.stages.filter(s => s.status === 'COMPLETED' || s.status === 'COMPLETED_WITH_WARNINGS').length,
        totalStageCount: result.stages.length,
        stages: result.stages,
        intermediateResults: result.intermediateResults,
        forensicAuditReport: result.forensicAuditReport,
        error: result.error
      });

      setForensicAuditReport(result.forensicAuditReport);

      if (result.status === 'FAILED') {
        setAnalysisError(result.error || 'Scientific analysis validation failure.');
      } else if (result.deepAnalysisState) {
        setDeepAnalysisState(result.deepAnalysisState);
        setHasAnalyzed(true);

        // Sync to active formula state
        if (onFormulaGenerated) {
          const activeObj: ActiveFormulaState = {
            id: `formula-${Date.now()}`,
            name: formulaName || `${productCategory} Formulation`,
            productType: productCategory,
            category: productCategory,
            batchSizeKg,
            batchSize: batchSizeKg,
            targetPH: result.deepAnalysisState.scientificResults.pH,
            ingredients: ingredients.map((ing, idx) => ({
              ...ing,
              id: ing.id || `ing-${idx}`,
              percentage: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
              percent: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
              activeMatterPct: readFormulaActiveMatter(ing),
              costPerKg: ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? Number(ing.costPerKg) : null
            }))
          };
          onFormulaGenerated(activeObj);
        }
      }
    } catch (err: any) {
      if (activeAnalysisIdRef.current === analysisToken && !controller.signal.aborted) {
        setAnalysisError(err?.message || 'Unexpected analysis execution error.');
      }
    } finally {
      if (activeAnalysisIdRef.current === analysisToken) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleCancelAnalysis = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsAnalyzing(false);
    if (workflowProgress) {
      setWorkflowProgress({
        ...workflowProgress,
        status: 'CANCELLED',
        currentStageId: null
      });
    }
  };

  // Save to Library Handler
  const handleSaveToLibrary = (name: string, category: string) => {
    const savedName = name.trim() || formulaName.trim() || `${category} Formulation`;
    const newFormulaItem = {
      id: `custom-${Date.now()}`,
      name: savedName,
      category,
      batchSizeKg,
      productSubProfileId: activeFormula?.productSubProfileId,
      targetPH: scientificResults.pH,
      description: `Custom ${category} formulation with ${ingredients.length} active components.`,
      instructions: [
        'Charge 80% of water and solvent into main mixing vessel and begin medium agitation.',
        'Slowly add primary and secondary surfactants in sequence until fully dispersed.',
        'Neutralize slowly while monitoring batch temperature (< 45°C) and target pH.',
        'Add builders, chelating agents, and viscosity modifiers incrementally.',
        'Slurry salt if required to reach target viscosity, then add preservatives and fragrance below 35°C.'
      ],
      ingredients: ingredients.map((ing, idx) => ({
        id: ing.id || `ing-${idx}`,
        name: ing.name,
        category: ing.category || ing.role || 'Component',
        role: ing.role || ing.category || 'Component',
        percent: Number.isFinite(readFormulaPercentage(ing)) ? readFormulaPercentage(ing) : null,
        percentage: Number.isFinite(readFormulaPercentage(ing)) ? readFormulaPercentage(ing) : null,
        activePercent: readFormulaActiveMatter(ing) ?? null,
        activeMatterPct: readFormulaActiveMatter(ing) ?? null,
        costPerKg: readFormulaCost(ing),
        function: ing.role || ing.category || 'Component'
      }))
    };
    try {
      const existing = JSON.parse(localStorage.getItem("user_saved_formulas") || "[]");
      const existingIdx = Array.isArray(existing) ? existing.findIndex((f: any) => f.id === newFormulaItem.id || (f.name === newFormulaItem.name && String(f.id).startsWith('custom-'))) : -1;
      if (existingIdx >= 0) {
        existing[existingIdx] = newFormulaItem;
      } else {
        existing.unshift(newFormulaItem);
      }
      localStorage.setItem("user_saved_formulas", JSON.stringify(existing));
      
      // Update Precision History Log
      if (labAlignmentScore !== null) {
        setScoreHistory(prev => {
          const newPoint = {
            timestamp: new Date().toISOString(),
            score: labAlignmentScore,
            label: savedName
          };
          // Keep last 15 points
          const updated = [...prev, newPoint].slice(-15);
          return updated;
        });
      }
    } catch (e) {
      console.error("Save error:", e);
    }
    setFormulaName(savedName);
    if (onFormulaGenerated) {
      const activeObj: ActiveFormulaState = {
        id: newFormulaItem.id,
        name: savedName,
        productType: category,
        category: category,
        batchSizeKg,
        batchSize: batchSizeKg,
        productSubProfileId: activeFormula?.productSubProfileId,
        targetPH: scientificResults.pH,
        description: newFormulaItem.description,
        ingredients: ingredients.map((ing, idx) => ({
          ...ing,
          id: ing.id || `ing-${idx}`,
          percentage: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
          percent: Number.isFinite(Number(ing.percentage)) ? Number(ing.percentage) : Number.NaN,
          activeMatterPct: readFormulaActiveMatter(ing),
          costPerKg: ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? Number(ing.costPerKg) : null
        }))
      };
      onFormulaGenerated(activeObj);
    }
    setShowSaveModal(false);
  };

  // Helper to style chemical role badges in soft dark tones
  const getRoleBadgeStyle = (role: string) => {
    const r = (role || "").toLowerCase();
    if (r.includes("anionic")) return "bg-blue-950/80 text-blue-300 border-blue-500/40";
    if (r.includes("nonionic")) return "bg-teal-950/80 text-teal-300 border-teal-500/40";
    if (r.includes("amphoteric") || r.includes("zwitterionic")) return "bg-indigo-950/80 text-indigo-300 border-indigo-500/40";
    if (r.includes("cationic")) return "bg-purple-950/80 text-purple-300 border-purple-500/40";
    if (r.includes("builder") || r.includes("sequestrant") || r.includes("chelator")) return "bg-emerald-950/80 text-emerald-300 border-emerald-500/40";
    if (r.includes("alkali") || r.includes("base") || r.includes("acid") || r.includes("neutraliz")) return "bg-amber-950/80 text-amber-300 border-amber-500/40";
    if (r.includes("preservative") || r.includes("biocide")) return "bg-rose-950/80 text-rose-300 border-rose-500/40";
    if (r.includes("thickener") || r.includes("polymer") || r.includes("viscosity")) return "bg-cyan-950/80 text-cyan-300 border-cyan-500/40";
    if (r.includes("solvent") || r.includes("hydrotrope") || r.includes("water")) return "bg-sky-950/80 text-sky-300 border-sky-500/40";
    return "bg-slate-800 text-slate-300 border-slate-700";
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 pb-12 text-slate-100 min-w-0">
      
      {/* 1. HERO CARD & QUICK ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#121c38] via-[#10182e] to-[#0c1324] border border-cyan-500/40 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h1 
                className="hero-card-title text-lg sm:text-2xl font-extrabold tracking-tight flex items-center gap-2 flex-wrap"
                style={{ color: '#FFFFFF', opacity: 1, WebkitTextFillColor: '#FFFFFF' }}
              >
                Detergent Formula Expert
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono shrink-0">
                  Universal Analysis
                </span>
                {labAlignmentScore !== null && (
                  <span 
                    className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border font-mono shrink-0 flex items-center gap-1 shadow-sm ${
                      labAlignmentScore >= 95 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                      labAlignmentScore >= 80 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                      'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                    title="Lab-Alignment Score: Measures precision against human-standard benchmarks."
                  >
                    <Check className="w-3 h-3" />
                    Lab-Alignment: {labAlignmentScore}%
                  </span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Formulation analysis, ingredient balancing & scientific verification
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap relative z-10">
          <button onClick={() => setIsCalibrationModalOpen(true)} className="px-3.5 py-2 rounded-xl bg-amber-950/80 border border-amber-500/40 text-xs font-bold text-amber-200 hover:bg-amber-900 transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95">
            <Sliders className="w-3.5 h-3.5" /> Calibrations
          </button>
          <button onClick={() => {
              let labEvidence: DetailedLabEvidenceRecord[] = [];
              try {
                const savedEvidence = localStorage.getItem('rnd_lab_evidence');
                const parsedEvidence = savedEvidence ? JSON.parse(savedEvidence) : [];
                if (Array.isArray(parsedEvidence)) labEvidence = parsedEvidence as DetailedLabEvidenceRecord[];
              } catch {
                // Corrupt or unavailable local evidence must fail closed.
                labEvidence = [];
              }
              const proposals = RefinementEngine.proposeAdjustments(
                ingredients,
                labEvidence,
                normalizeProductCategory(productCategory)
              );
              setRefinementProposals(proposals);
              setIsRefinementModalOpen(true);
          }} className="px-3.5 py-2 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-xs font-bold text-indigo-200 hover:bg-indigo-900 transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95">
            <Sparkles className="w-3.5 h-3.5" /> Refine
          </button>
          <button
            onClick={() => setShowInciModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#131d35] border border-slate-700 text-xs font-bold text-slate-200 hover:text-white hover:bg-[#192648] hover:border-cyan-500/50 transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
            title="View regulatory INCI ingredient breakdown"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>INCI Label</span>
          </button>

          <button
            onClick={() => setShowCOAModal(true)}
            className="px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-emerald-200 hover:text-white hover:bg-emerald-900/90 hover:border-emerald-400 transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
            title="Generate Official Certificate of Analysis (COA) & Factory Batch Mixing Sheet"
          >
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span>COA & Mixing Sheet</span>
          </button>

          <button
            onClick={() => setShowSaveModal(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-950/60 active:scale-95 border border-cyan-400/40"
            title="Save current formulation to library"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Formula</span>
          </button>
        </div>
      </div>

      {/* TAB SYSTEM */}
      <div className="flex items-center gap-1 bg-[#0e1629] p-1 rounded-xl border border-slate-800 w-fit relative z-30">
        <button 
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'editor' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Layout className="w-3.5 h-3.5" />
          Formula Expert
        </button>
        <button 
          onClick={() => setActiveTab('comparison')}
          className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'comparison' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <LineChart className="w-3.5 h-3.5" />
          Benchmark Comparison
        </button>
        <button 
          onClick={() => setIsCollabOpen(true)}
          className="px-3.5 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition flex items-center gap-1.5 cursor-pointer bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/60 shadow-xs"
        >
          <Users className="w-3.5 h-3.5 text-cyan-400" />
          <span>Live Collab ({collabChemistCount})</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
        </button>
      </div>

      {activeTab === 'editor' ? (
        <>
          {/* SECTION 1 — CHECK FORMULA */}
      <div className="bg-[#0e1629] border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5 shadow-lg">
        
        {/* Section Title */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950/60 text-cyan-400 border border-cyan-500/40">
              <Sliders className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-wide">
              CHECK FORMULA
            </h2>
          </div>
          <span className="text-xs font-mono font-bold bg-[#131d35] text-cyan-300 px-3 py-1 rounded-full border border-slate-700">
            {ingredients.length} raw materials configured
          </span>
        </div>

        {/* Input Parameters: Product Category, Batch Size, Water Hardness */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          
          {/* A. Product Category */}
          <div className="bg-[#131d35] border border-slate-700/80 rounded-xl p-3 space-y-1.5 relative z-20">
            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Product Category
            </label>
            <div className="relative">
              <select
                value={productCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full bg-[#0e1629] border border-slate-600 rounded-lg px-3 py-2 text-xs sm:text-sm text-white font-bold focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none transition cursor-pointer appearance-none pr-8"
              >
                {normalizeProductCategory(productCategory) === 'UNKNOWN_PRODUCT_CATEGORY' && (
                  <option value="UNKNOWN_PRODUCT_CATEGORY" className="bg-[#0e1629] text-amber-400 font-bold">
                    UNKNOWN — SELECT A PRODUCT CATEGORY
                  </option>
                )}
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#0e1629] text-white">
                    {cat.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* B. Batch Size (kg) */}
          <div className="bg-[#131d35] border border-slate-700/80 rounded-xl p-3 space-y-1.5">
            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Batch Size (kg)
            </label>
            <input
              type="number"
              min="1"
              value={Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? batchSizeKg : ""}
              onChange={(e) => setBatchSizeKg(e.target.value.trim() === "" ? Number.NaN : Number(e.target.value))}
              className="w-full bg-[#0e1629] border border-slate-600 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-white font-mono font-bold focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none"
            />
          </div>

          {/* C. Water Hardness (ppm) */}
          <div className="bg-[#131d35] border border-slate-700/80 rounded-xl p-3 space-y-1.5">
            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Water Hardness (ppm)
            </label>
            <input
              type="number"
              min="0"
              value={waterHardnessPpm ?? ""}
              placeholder="Not entered"
              onChange={(e) => {
                const raw = e.target.value;
                if (raw.trim() === '') setWaterHardnessPpm(null);
                else {
                  const parsed = Number(raw);
                  setWaterHardnessPpm(Number.isFinite(parsed) && parsed >= 0 ? parsed : null);
                }
              }}
              className="w-full bg-[#0e1629] border border-slate-600 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-white font-mono font-bold focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none"
            />
            <p className="text-[10px] text-slate-400">{waterHardnessPpm === null ? 'Unknown — hard-water assessment will not run.' : 'User-entered value; not laboratory-verified.'}</p>
          </div>
        </div>

        {/* SECTION 2 — CONFIGURE INGREDIENTS */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              Configure Ingredients & Dosage
            </h3>
            {!isPowder && (
              <button
                onClick={handleAutoBalanceWater}
                className="px-3 py-1 text-[11px] font-extrabold text-cyan-400 hover:text-white bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 rounded-lg transition active:scale-95 cursor-pointer shadow-xs"
                title="Automatically calculate remaining solvent percentage to reach 100.00% exact balance."
              >
                Auto-Balance Water (100%)
              </button>
            )}
            {isPowder && (
              <button
                onClick={handleVerifyPowderBalance}
                className="px-3 py-1 text-[11px] font-extrabold text-amber-400 hover:text-white bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/30 rounded-lg transition active:scale-95 cursor-pointer shadow-xs"
                title="Strict stoichiometry verification for solid formulations (Should sum to exact 100.00%)"
              >
                Verify 100% Mass Balance
              </button>
            )}
          </div>

          {powderBalanceToast && (
            <div className={`p-3 rounded-xl border text-xs font-medium animate-pulse ${
              powderBalanceToast.includes("✓") 
                ? "bg-emerald-950/80 border-emerald-500/50 text-emerald-300"
                : "bg-amber-950/80 border-amber-500/50 text-amber-300"
            }`}>
              {powderBalanceToast}
            </div>
          )}

          {/* Gemini AI Unknown Chemical Research Notification Banner */}
          {researchNotification && (
            <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 shadow-lg transition ${
              researchNotification.includes("✓")
                ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
                : "bg-cyan-950/90 border-cyan-500/50 text-cyan-200"
            }`}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse" />
                <span>{researchNotification}</span>
              </div>
              <button
                type="button"
                onClick={() => setResearchNotification(null)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Table View (>= 640px) */}
          <div className="hidden sm:block overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#11192e] text-slate-400 uppercase text-[10px] font-black tracking-wider border-b border-slate-800">
                  <th className="py-3 px-3 sm:px-4">#</th>
                  <th className="py-3 px-3 sm:px-4">Ingredient Name / Select from Database</th>
                  <th className="py-3 px-3 sm:px-4">Category / Function</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Raw Formula %</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Active %</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Batch Qty</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Cost / kg (₹)</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Cost</th>
                  <th className="py-3 px-3 sm:px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-[#0e1629]/50">
                {ingredients.map((ing, idx) => {
                  const rawPct = readFormulaPercentage(ing);
                  const calculatedWeight = Number.isFinite(rawPct) && Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? ((rawPct / 100) * batchSizeKg).toFixed(3) : 'N/A';
                  const ingId = ing.id || `ing-${idx}`;
                  const roleStr = ing.role || getAuditedIngredientCategory(ing.name || "");
                  const hasCost = typeof ing.costPerKg === 'number' && !isNaN(ing.costPerKg) && ing.costPerKg >= 0;
                  const costNum = hasCost ? Number(ing.costPerKg) : null;
                  const itemCost = hasCost && Number.isFinite(rawPct) && Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? ((rawPct / 100) * batchSizeKg * (costNum as number)).toFixed(2) : null;

                  return (
                    <tr key={ingId} className="hover:bg-[#11192e]/40 transition-colors">
                      {/* # Index */}
                      <td className="py-2.5 px-3 sm:px-4 font-mono font-bold text-slate-500 text-xs">
                        {idx + 1}
                      </td>

                      {/* Chemical Name & Picker */}
                      <td className="py-2.5 px-3 sm:px-4 min-w-[340px]">
                        <div className="flex items-center gap-2 w-full">
                          <input
                            type="text"
                            value={ing.name || ""}
                            onChange={(e) => handleUpdateIngredient(ingId, "name", e.target.value)}
                            placeholder="Chemical name..."
                            className="flex-1 min-w-[130px] bg-[#131d35] border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm text-white font-bold placeholder-slate-500 focus:border-cyan-500 focus:outline-none transition"
                          />
                          <div className="w-48 sm:w-56 shrink-0">
                            <CategoryIngredientSelector
                              category={productCategory}
                              onSelect={(selected) => {
                                handleSelectUniversalIngredient(ingId, selected);
                              }}
                            />
                          </div>
                        </div>

                        {/* Unknown Ingredient AI Research Trigger & Verification Status */}
                        {(() => {
                          const clean = (ing.name || '').trim();
                          if (!clean || clean.length < 2) return null;
                          const canonicalById = UNIVERSAL_INGREDIENTS.find(u =>
                            u.id === ing.canonicalIngredientId || u.id === ing.id
                          );
                          const identityResolution = resolveUniversalIngredientIdentity(clean) || (canonicalById
                            ? { ingredient: canonicalById, matchType: 'CANONICAL' as const, gradeCompatible: true }
                            : null);
                          const isMatched = Boolean(identityResolution);
                          const isVerifiedByResearch = ing.provenance?.verificationStatus === 'VERIFIED' || ing.notes?.includes('Gemini AI');

                          if (isVerifiedByResearch) {
                            return (
                              <div className="mt-1 flex items-center gap-1.5">
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shadow-sm">
                                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                                  Gemini TDS Verified: {ing.activeMatterPct ?? null}% Active ({ing.role || ing.category})
                                </span>
                              </div>
                            );
                          }

                          if (identityResolution && !identityResolution.gradeCompatible) {
                            return (
                              <div className="mt-1.5 flex items-center gap-2">
                                <span className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded font-medium">
                                  Catalog identity matched · commercial grade needs review
                                </span>
                              </div>
                            );
                          }

                          if (!isMatched) {
                            return (
                              <div className="mt-1.5 flex items-center gap-2">
                                <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded font-medium">
                                  Unlisted Chemical
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleResearchUnknownIngredient(ingId, clean)}
                                  disabled={researchingIngId === ingId}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 hover:text-white bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/80 px-2 py-0.5 rounded transition disabled:opacity-50 cursor-pointer shadow-sm hover:shadow"
                                  title="Search TDS, Active Matter %, pH, and CAS on the web with Gemini AI"
                                >
                                  {researchingIngId === ingId ? (
                                    <>
                                      <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
                                      <span>Researching Web TDS...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3 h-3 text-cyan-400" />
                                      <span>Gemini Net Research</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        <details className="mt-2 rounded-lg border border-slate-700/70 bg-slate-950/40 p-2">
                          <summary className="cursor-pointer select-none text-[10px] font-bold tracking-wide text-cyan-300">
                            Additional ingredient specifications
                          </summary>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            {([
                              { field: 'density', label: 'Density (g/mL)', step: '0.001', min: 0.1, max: 3, unitScale: 1 },
                              { field: 'hlb', label: 'HLB value', step: '0.1', min: 0, max: 100, unitScale: 1 },
                              { field: 'phMin', label: 'pH min', step: '0.1', min: 0, max: 14, unitScale: 1 },
                              { field: 'phMax', label: 'pH max', step: '0.1', min: 0, max: 14, unitScale: 1 },
                              { field: 'nonVolatileFraction', label: 'Non-volatile (%)', step: '0.1', min: 0, max: 100, unitScale: 100 }
                            ] as const).map(({ field, label, step, min, max, unitScale }) => {
                              const storedValue = (ing as any)[field];
                              const displayValue = typeof storedValue === 'number' && Number.isFinite(storedValue)
                                ? storedValue * unitScale
                                : '';
                              return (
                                <label key={field} className="flex flex-col gap-1 text-[10px] text-slate-400">
                                  {label}
                                  <input
                                    type="number"
                                    min={min}
                                    max={max}
                                    step={step}
                                    value={displayValue}
                                    onChange={(e) => {
                                      const raw = e.target.value.trim();
                                      if (raw === '') {
                                        handleUpdateIngredient(ingId, field as keyof FormulationIngredient, undefined);
                                        return;
                                      }
                                      const parsed = Number(raw);
                                      if (!Number.isFinite(parsed) || parsed < min || parsed > max) return;
                                      handleUpdateIngredient(ingId, field as keyof FormulationIngredient, parsed / unitScale);
                                    }}
                                    className="w-full rounded border border-slate-700 bg-[#131d35] px-2 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
                                  />
                                </label>
                              );
                            })}
                            <label className="col-span-2 flex flex-col gap-1 text-[10px] text-slate-400">
                              Supplier / grade / lot notes
                              <input
                                type="text"
                                value={ing.notes || ''}
                                onChange={(e) => handleUpdateIngredient(ingId, 'notes', e.target.value)}
                                placeholder="Supplier, trade grade, lot number, test conditions..."
                                className="w-full rounded border border-slate-700 bg-[#131d35] px-2 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
                              />
                            </label>
                            <p className="col-span-2 text-[10px] leading-relaxed text-amber-300/90">
                              User-entered specifications are recorded as supplied information, not independently verified TDS or lot-CoA evidence. Enter test conditions in the notes.
                            </p>
                          </div>
                        </details>
                      </td>

                      {/* Role / Function */}
                      <td className="py-2.5 px-3 sm:px-4">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded border inline-block truncate max-w-[130px] ${getRoleBadgeStyle(roleStr)}`}>
                          {roleStr}
                        </span>
                      </td>

                      {/* Raw Material % */}
                      <td className="py-2.5 px-3 sm:px-4 text-right">
                        <div className="inline-flex items-center gap-1 justify-end">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            value={Number.isFinite(ing.percentage) ? ing.percentage : ""}
                            onChange={(e) => handleUpdateIngredient(ingId, "percentage", e.target.value.trim() === "" ? Number.NaN : Number(e.target.value))}
                            className="w-20 bg-[#131d35] border border-slate-700 rounded-lg px-2 py-1.5 text-xs sm:text-sm font-mono text-right text-cyan-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none font-bold"
                          />
                          <span className="text-slate-500 text-xs font-semibold">%</span>
                        </div>
                      </td>

                      {/* Active % */}
                      <td className="py-2.5 px-3 sm:px-4 text-right">
                        <div className="inline-flex items-center gap-1 justify-end">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            value={Number.isFinite(ing.activeMatterPct) ? ing.activeMatterPct : ""}
                            onChange={(e) => handleUpdateIngredient(ingId, "activeMatterPct", e.target.value.trim() === "" ? undefined : Number(e.target.value))}
                            className="w-16 bg-[#131d35] border border-slate-700 rounded-lg px-2 py-1.5 text-xs sm:text-sm font-mono text-right text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none font-semibold"
                          />
                          <span className="text-slate-500 text-xs font-semibold">%</span>
                        </div>
                      </td>

                      {/* Batch Weight (kg) */}
                      <td className="py-2.5 px-3 sm:px-4 text-right font-mono font-bold text-white text-xs sm:text-sm">
                        {calculatedWeight} kg
                      </td>

                      {/* Editable Cost / kg (₹) */}
                      <td className="py-2.5 px-3 sm:px-4 text-right min-w-[115px]">
                        <div className="inline-flex items-center gap-1 justify-end">
                          <span className="text-slate-500 text-xs font-semibold">₹</span>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? ing.costPerKg : ""}
                            placeholder="Unset"
                            onChange={(e) => handleUpdateIngredient(ingId, "costPerKg", e.target.value === "" ? null : Number(e.target.value))}
                            className="w-20 bg-[#131d35] border border-slate-700 rounded-lg px-2 py-1.5 text-xs sm:text-sm font-mono text-right text-emerald-400 placeholder-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none font-bold"
                            title="User-controlled raw material cost per kg"
                          />
                        </div>
                      </td>

                      {/* Calculated Ingredient Cost (₹) */}
                      <td className="py-2.5 px-3 sm:px-4 text-right font-mono font-bold text-xs sm:text-sm min-w-[100px]">
                        {hasCost ? (
                          <span className="text-emerald-400">₹{itemCost}</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Action / Remove Button */}
                      <td className="py-2.5 px-3 sm:px-4 text-center">
                        <button
                          onClick={() => handleRemoveIngredient(ingId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                          title="Remove ingredient"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack View (< 640px) */}
          <div className="block sm:hidden space-y-2.5">
            {ingredients.map((ing, idx) => {
              const rawPct = readFormulaPercentage(ing);
              const calculatedWeight = Number.isFinite(rawPct) && Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? ((rawPct / 100) * batchSizeKg).toFixed(3) : 'N/A';
              const ingId = ing.id || `ing-${idx}`;
              const roleStr = ing.role || getAuditedIngredientCategory(ing.name || "");
              const hasCost = typeof ing.costPerKg === 'number' && !isNaN(ing.costPerKg) && ing.costPerKg >= 0;
              const costNum = hasCost ? Number(ing.costPerKg) : null;
              const itemCost = hasCost && Number.isFinite(rawPct) && Number.isFinite(batchSizeKg) && batchSizeKg > 0 ? ((rawPct / 100) * batchSizeKg * (costNum as number)).toFixed(2) : null;

              return (
                <div key={ingId} className="bg-[#131d35] border border-slate-700/80 rounded-xl p-3 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">#{idx + 1}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getRoleBadgeStyle(roleStr)}`}>
                        {roleStr}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveIngredient(ingId)}
                      className="p-1 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Chemical Name Input & Database Selector (Stacked Full-Width on Mobile) */}
                  <div className="space-y-2 w-full">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                        Chemical Name
                      </span>
                      <input
                        type="text"
                        value={ing.name || ""}
                        onChange={(e) => handleUpdateIngredient(ingId, "name", e.target.value)}
                        placeholder="Chemical name (e.g. SLES, Demineralized Water)..."
                        className="w-full bg-[#0e1629] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-bold focus:border-cyan-500 focus:outline-none placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                        Database Library Selector
                      </span>
                      <CategoryIngredientSelector
                        category={productCategory}
                        name={ing.name}
                        onSelect={(selected) => {
                          handleSelectUniversalIngredient(ingId, selected);
                        }}
                      />
                    </div>

                    {/* Mobile Unknown Ingredient AI Research Trigger */}
                    {(() => {
                      const clean = (ing.name || '').trim();
                      if (!clean || clean.length < 2) return null;
                      const canonicalById = ing.canonicalIngredientId
                        ? UNIVERSAL_INGREDIENTS.find(u => u.id === ing.canonicalIngredientId)
                        : undefined;
                      const identityResolution = resolveUniversalIngredientIdentity(clean) || (canonicalById
                        ? { ingredient: canonicalById, matchType: 'CANONICAL' as const, gradeCompatible: true }
                        : null);
                      const isMatched = Boolean(identityResolution);
                      const isVerifiedByResearch = ing.provenance?.verificationStatus === 'VERIFIED' || ing.notes?.includes('Gemini AI');

                      if (isVerifiedByResearch) {
                        return (
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shadow-sm">
                              <Check className="w-2.5 h-2.5 text-emerald-400" />
                              Gemini TDS Verified: {ing.activeMatterPct ?? null}% Active ({ing.role || ing.category})
                            </span>
                          </div>
                        );
                      }

                      if (identityResolution && !identityResolution.gradeCompatible) {
                        return (
                          <div className="mt-1 flex items-center gap-2 p-1.5 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                            <span className="text-[10px] text-amber-300 font-medium">
                              Catalog identity matched · commercial grade needs review
                            </span>
                          </div>
                        );
                      }

                      if (!isMatched) {
                        return (
                          <div className="mt-1 flex items-center justify-between gap-2 p-1.5 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                            <span className="text-[10px] text-amber-400 font-medium">
                              Unlisted Chemical
                            </span>
                            <button
                              type="button"
                              onClick={() => handleResearchUnknownIngredient(ingId, clean)}
                              disabled={researchingIngId === ingId}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 hover:text-white bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/80 px-2 py-0.5 rounded transition disabled:opacity-50 cursor-pointer shadow-sm"
                            >
                              {researchingIngId === ingId ? (
                                <>
                                  <Loader2 className="w-2.5 h-2.5 animate-spin text-cyan-400" />
                                  <span>Researching...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-2.5 h-2.5 text-cyan-400" />
                                  <span>Gemini Net Research</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* 4-Field Grid: Raw %, Active %, Weight, Cost/kg */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1 border-t border-slate-700/60">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Raw %:</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={Number.isFinite(ing.percentage) ? ing.percentage : ""}
                        onChange={(e) => handleUpdateIngredient(ingId, "percentage", e.target.value.trim() === "" ? Number.NaN : Number(e.target.value))}
                        className="w-full bg-[#0e1629] border border-slate-700 rounded px-1.5 py-1 font-mono font-bold text-cyan-300 text-xs mt-0.5"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Active %:</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={Number.isFinite(ing.activeMatterPct) ? ing.activeMatterPct : ""}
                        onChange={(e) => handleUpdateIngredient(ingId, "activeMatterPct", e.target.value.trim() === "" ? undefined : Number(e.target.value))}
                        className="w-full bg-[#0e1629] border border-slate-700 rounded px-1.5 py-1 font-mono text-slate-300 text-xs mt-0.5"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Weight:</span>
                      <div className="font-mono font-bold text-white text-xs mt-1">
                        {calculatedWeight} kg
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Cost / kg (₹):</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={ing.costPerKg !== undefined && ing.costPerKg !== null && !isNaN(Number(ing.costPerKg)) ? ing.costPerKg : ""}
                        placeholder="Unset"
                        onChange={(e) => handleUpdateIngredient(ingId, "costPerKg", e.target.value === "" ? null : Number(e.target.value))}
                        className="w-full bg-[#0e1629] border border-slate-700 rounded px-1.5 py-1 font-mono font-bold text-emerald-400 text-xs mt-0.5"
                      />
                    </div>
                  </div>

                  {/* Mobile Row Cost Summary */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800 text-slate-400">
                    <span className="text-[10px]">Ingredient Cost:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {hasCost ? `₹${itemCost}` : "Price unconfigured"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Ingredient & Scan Label Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAddIngredient}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-extrabold transition flex items-center gap-2 cursor-pointer shadow-md shadow-cyan-950/40 active:scale-95 border border-cyan-400/30"
                title="Browse chemicals divided by category: Ionic, Nonionic, Builders, Chelators, Thickeners, Enzymes, Preservatives..."
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD INGREDIENT (BROWSE CATEGORIES)</span>
              </button>

              <button
                type="button"
                onClick={handleAddBlankIngredient}
                className="px-3.5 py-2.5 rounded-xl bg-[#131d35] hover:bg-[#1b294a] text-slate-300 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-700/80 active:scale-95"
                title="Add blank custom row to manually type chemical name"
              >
                <Plus className="w-3.5 h-3.5 text-slate-400" />
                <span>+ Blank Row</span>
              </button>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-teal-900/80 to-cyan-900/80 hover:from-teal-800 hover:to-cyan-800 text-teal-200 text-xs font-extrabold transition flex items-center gap-2 cursor-pointer shadow-md border border-teal-500/40 active:scale-95"
                title="Scan raw material packaging label with AI Vision"
              >
                <Camera className="w-4 h-4 text-teal-300" />
                <span>SCAN LABEL / COA</span>
              </button>
            </div>

            <span className="text-xs text-slate-400 font-mono font-bold">
              Total items: {ingredients.length}
            </span>
          </div>
        </div>

        {/* SECTION 3 — LIVE FORMULA TOTALS */}
        <div className="bg-[#131d35] border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2.5">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              LIVE FORMULA TOTALS
            </h3>
            <div className="flex items-center gap-2">
              {totals.isBalanced ? (
                <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-3 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                  <Check className="w-3.5 h-3.5" /> Balanced 100%
                </span>
              ) : (
                <span className="text-[11px] font-extrabold text-amber-300 bg-amber-950/80 border border-amber-500/50 px-3 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                  <AlertTriangle className="w-3.5 h-3.5" /> Total: {Number.isFinite(totals.totalRaw) ? totals.totalRaw : '—'}% (Imbalance: {Number.isFinite(totals.totalRaw) ? (100 - totals.totalRaw).toFixed(2) : '—'}%)
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* 1. Total Raw Material % */}
            <div className="bg-[#0e1629] p-3.5 rounded-xl border border-slate-700/80 shadow-xs">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">
                Total Raw Material
              </span>
              <span className={`text-base sm:text-lg font-mono font-extrabold block mt-0.5 ${totals.isBalanced ? "text-white" : "text-amber-400"}`}>
                {totals.totalRaw} %
              </span>
            </div>

            {/* 2. Total Surfactant % */}
            <div className="bg-[#0e1629] p-3.5 rounded-xl border border-slate-700/80 shadow-xs">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">
                Total Surfactant %
              </span>
              <span className="text-base sm:text-lg font-mono font-extrabold text-cyan-400 block mt-0.5">
                {totals.rawSurfactants} %
              </span>
            </div>

            {/* 3. Active Surfactants % */}
            <div className="bg-[#0e1629] p-3.5 rounded-xl border border-slate-700/80 shadow-xs">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">
                Active Surfactants %
              </span>
              <span className="text-base sm:text-lg font-mono font-extrabold text-indigo-400 block mt-0.5">
                {totals.activeSurfactants} %
              </span>
            </div>

            {/* 4. Water % */}
            <div className="bg-[#0e1629] p-3.5 rounded-xl border border-slate-700/80 shadow-xs">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">
                Water %
              </span>
              <span className="text-base sm:text-lg font-mono font-extrabold text-teal-400 block mt-0.5">
                {totals.waterPct} %
              </span>
            </div>

            {/* 5. Total Batch Weight */}
            <div className="bg-[#0e1629] p-3.5 rounded-xl border border-slate-700/80 shadow-xs">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">
                Total Batch Weight
              </span>
              <span className="text-base sm:text-lg font-mono font-extrabold text-white block mt-0.5">
                {batchSizeKg} kg
              </span>
            </div>
          </div>

          {/* Compact Live Cost Summary Row */}
          <div className="pt-2 border-t border-slate-700/80 flex flex-wrap items-center justify-between gap-3 bg-[#0e1629]/70 rounded-xl p-3 border border-slate-800">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400 text-xs font-semibold">{formulaCost.isComplete ? "Total Raw Material Cost:" : "Known-price subtotal only:"}</span>
                <span className="font-mono font-extrabold text-white ml-1.5 text-sm sm:text-base">
                  {Number.isFinite(formulaCost.totalBatchCost) ? `₹${formulaCost.totalBatchCost.toFixed(2)}` : "Unavailable"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs font-semibold">Finished Formula Cost:</span>
                <span className="font-mono font-extrabold text-emerald-400 ml-1.5 text-sm sm:text-base">
                  {formulaCost.isComplete && Number.isFinite(formulaCost.costPerKg) ? `₹${formulaCost.costPerKg.toFixed(2)} / kg` : "Unavailable — pricing incomplete"}
                </span>
              </div>
            </div>
            <div>
              {formulaCost.isComplete ? (
                <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  COMPLETE PRICING
                </span>
              ) : (
                <span className="text-[11px] font-extrabold text-amber-300 bg-amber-950/80 border border-amber-500/50 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  PRICE INPUT REQUIRED ({formulaCost.missingPriceCount} unpriced)
                </span>
              )}
            </div>
          </div>
        </div>

        <BoundedFormulaEvidencePanel
          ingredients={ingredients}
          batchSizeKg={batchSizeKg}
          activeMatterReport={totals.activeMatterEvidence}
          costReport={formulaCostEvidence.boundedEvidence}
        />

        {/* SECTION 3.5 — DEDICATED COSTING / UNIT COSTING & COMMERCIAL PROJECTIONS */}
        <CostingProjectionsPanel
          formulaCost={formulaCost}
          batchSizeKg={batchSizeKg}
          marginChain={marginChain}
        />

        {/* ERROR DISPLAY */}
        {analysisError && (
          <div className="bg-rose-950/80 border border-rose-500/60 rounded-xl p-3.5 text-rose-200 text-xs flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{analysisError}</span>
            </div>
            <button
              onClick={() => setAnalysisError(null)}
              className="text-slate-400 hover:text-white text-xs font-bold px-2 py-0.5 rounded cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* STAGED ANALYSIS WORKFLOW CARD */}
        {(isAnalyzing || workflowProgress || forensicAuditReport) && (
          <StagedAnalysisWorkflowCard
            isAnalyzing={isAnalyzing}
            workflowProgress={workflowProgress}
            forensicReport={forensicAuditReport}
            currentLiveFingerprint={currentFingerprint}
            onCancelAnalysis={handleCancelAnalysis}
            onRetryAnalysis={handleCheckFormula}
            onConsultChemistryAI={() => handleOpenChemistryChat("Formula workflow audit me warnings ya check status aayi hai. Kripya is formula ke surfactant ratio, pH balance, aur viscosity ko analyze karke scientific solution batayein.")}
          />
        )}

        {/* PRIMARY ACTIONS: CHECK FORMULA & CONSULT CHEMISTRY AI */}
        <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleCheckFormula}
            disabled={isAnalyzing}
            className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 border ${
              isAnalyzing
                ? 'bg-[#152445] text-cyan-300 border-cyan-500/40 cursor-not-allowed shadow-cyan-950/40'
                : 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 active:bg-blue-800 text-white cursor-pointer border-cyan-400/30 shadow-cyan-950/60 active:scale-[0.99]'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                <span>SCIENTIFIC ANALYSIS IN PROGRESS...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white" />
                <span>CHECK FORMULA / ANALYZE</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleOpenChemistryChat()}
            className="w-full py-3.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 border bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 hover:from-purple-600 hover:to-indigo-500 text-white cursor-pointer border-purple-400/40 shadow-purple-950/60 active:scale-[0.99]"
            title="Ask Gemini Chemistry Bot regarding formula problems, neutralization, viscosity, or cloudiness"
          >
            <Bot className="w-4 h-4 text-purple-200" />
            <span>CONSULT GEMINI CHEMISTRY BOT</span>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 bg-purple-950 rounded border border-purple-400/40 text-purple-200">
              AI 3.8
            </span>
          </button>
        </div>
      </div>

      {/* SECTION 4 — SCIENTIFIC & PERFORMANCE RESULTS */}
      {hasAnalyzed && (
        <div className="space-y-6">
          {isStale && (
            <div className="bg-amber-950/80 border border-amber-500/60 rounded-2xl p-4 sm:p-5 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-xs sm:text-sm text-amber-300 uppercase tracking-wide flex items-center gap-2">
                    <span>Formulation Inputs Modified — Scientific Results Stale</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-900/60 text-amber-200 border border-amber-500/40">
                      STALE
                    </span>
                  </div>
                  <div className="text-xs text-amber-200/80 mt-1">
                    Live totals update immediately. Displayed scientific models reflect snapshot <span className="font-mono font-bold text-amber-300">{deepAnalysisState.fingerprint}</span>. Re-run Check Formula to update analysis for current inputs (<span className="font-mono font-bold text-amber-300">{currentFingerprint}</span>).
                  </div>
                </div>
              </div>
              <button
                onClick={handleCheckFormula}
                disabled={isAnalyzing}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl font-extrabold text-xs tracking-wider uppercase transition shadow-lg shrink-0 border flex items-center justify-center gap-1.5 ${
                  isAnalyzing
                    ? 'bg-amber-900/50 text-amber-300/50 border-amber-500/20 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-950/50 cursor-pointer border-amber-300/40 active:scale-95'
                }`}
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Re-run Check Formula</span>
              </button>
            </div>
          )}

          {isPowderCategory(deepAnalysisState.formulaSnapshot.productCategory) && powderReport ? (
            <PowderEngineDashboard
              report={powderReport}
              labInputs={powderLabInputs}
              onUpdateLabInputs={setPowderLabInputs}
              batchSizeKg={batchSizeKg}
            />
          ) : (
            <div className="space-y-6">
              <ScientificResultsPanel
                scientificResults={scientificResults}
                orchestratorResult={deepAnalysisState.orchestratorResult}
                productCategory={deepAnalysisState.formulaSnapshot.productCategory}
                batchSizeKg={deepAnalysisState.formulaSnapshot.batchSizeKg}
                waterHardnessPpm={deepAnalysisState.formulaSnapshot.waterHardnessPpm}
                totals={totals}
                ingredients={deepAnalysisState.formulaSnapshot.ingredients}
                comparisonFormula={comparisonFormula}
                scoreHistory={scoreHistory}
              />
              <FormulaVerdictPanel
                scientificResults={scientificResults}
                productCategory={deepAnalysisState.formulaSnapshot.productCategory}
                onConsultChemistryAI={() => handleOpenChemistryChat("Formula verdict status matrix me warnings / revision flags hain. Kripya is formula ke specific screening aur specification issues ko fix karne ke chemical adjustments batayein.")}
              />
            </div>
          )}
          {deepAnalysisState?.decisionReport && (
            <ScientificDecisionPanel report={deepAnalysisState.decisionReport} />
          )}
        </div>
      )}

      {/* PHASE 4: FORMULATION SPECIFICATION & EXPERT DECISION SYSTEM */}
      {hasAnalyzed && (
        <SpecificationDashboard
          formulaName={deepAnalysisState.formulaSnapshot.formulaName}
          formulaVersion="1.0"
          productCategory={deepAnalysisState.formulaSnapshot.productCategory}
          batchSizeKg={deepAnalysisState.formulaSnapshot.batchSizeKg}
          ingredients={deepAnalysisState.formulaSnapshot.ingredients.map((ing) => ({
            id: ing.id,
            name: ing.name,
            percentage: readFormulaPercentage(ing),
            activeMatterPct: readFormulaActiveMatter(ing) ?? Number.NaN,
            costPerKg: readFormulaCost(ing),
            role: ing.role
          }))}
          powderReport={isPowderCategory(deepAnalysisState.formulaSnapshot.productCategory) ? powderReport : null}
          costReport={calculateFormulaCost(deepAnalysisState.formulaSnapshot.ingredients, deepAnalysisState.formulaSnapshot.batchSizeKg)}
          liquidResults={!isPowderCategory(deepAnalysisState.formulaSnapshot.productCategory) ? {
            pH: scientificResults.pH,
            activeSurfactants: calculateBoundedActiveMatter(deepAnalysisState.formulaSnapshot.ingredients).status === 'COMPLETE' ? calculateActiveSurfactants(deepAnalysisState.formulaSnapshot.ingredients) : Number.NaN,
            totalPercentage: getFormulaMassBalance(deepAnalysisState.formulaSnapshot.ingredients),
            viscosity: scientificResults.viscosity,
            viscosityCp: scientificResults.viscosityCp,
            density: scientificResults.density?.densityGPerCm3,
            liquidNVR: scientificResults.nvrResult?.isComplete ? scientificResults.nvrResult?.nvrPercentage : undefined,
            liquidNVRComplete: scientificResults.nvrResult?.isComplete,
            nvrCoveragePct: scientificResults.nvrResult?.dataCompleteness,
            costPerKg: calculateFormulaCost(deepAnalysisState.formulaSnapshot.ingredients, deepAnalysisState.formulaSnapshot.batchSizeKg).costPerKg
          } : null}
        />
      )}

      {/* PHASE 9: CONSTRAINED FORMULATION OPTIMIZATION & ALTERNATIVE GENERATION */}
      {hasAnalyzed && (
        <FormulationOptimizationPanel
          currentIngredients={ingredients}
          productCategory={productCategory}
          batchSizeKg={batchSizeKg}
          waterHardnessPpm={waterHardnessPpm}
          currentCostPerKg={formulaCost.costPerKg}
          currentCpi={scientificResults.cleaning?.cpi}
          currentPH={scientificResults.pH}
          onApplyCandidateFormula={(newIngs, candName) => {
            setIngredients(newIngs.map((i, idx) => ({
              ...i,
              id: i.id || `opt-${idx}`,
              percentage: readFormulaPercentage(i),
              costPerKg: readFormulaCost(i) ?? undefined
            })));
            if (candName) {
              setFormulaName(candName);
            }
          }}
        />
      )}
        </>
      ) : (
        <div className="bg-[#0e1629] border border-slate-800 rounded-2xl p-6 shadow-xl">
          <FormulaComparisonView
            activeFormula={{
              id: 'active',
              name: formulaName,
              ingredients,
              category: productCategory,
              batchSizeKg
            } as any}
            comparisonFormula={comparisonFormula}
            onSelectComparison={setComparisonFormula}
            availableFormulas={FORMULAS as any}
          />
        </div>
      )}

      {/* SAVE MODAL */}
      <SaveFormulaModal
        isOpen={showSaveModal}
        ingredients={ingredients}
        batchSizeKg={batchSizeKg}
        targetPH={scientificResults.pH}
        saveFormulaName={formulaName}
        setSaveFormulaName={setFormulaName}
        onSave={handleSaveToLibrary}
        onClose={() => setShowSaveModal(false)}
      />

      {/* INCI MODAL */}
      <InciLabelModal
        isOpen={showInciModal}
        ingredients={ingredients}
        formulaName={formulaName || productCategory}
        onClose={() => setShowInciModal(false)}
      />

      {/* GEMINI CLEANING CHEMISTRY CHATBOT MODAL */}
      <GeminiChemistryChatModal
        isOpen={showChemistryChat}
        onClose={() => setShowChemistryChat(false)}
        formulaContext={formulaChatContext}
        initialPrompt={chatInitialPrompt}
        lang={_lang}
      />
      <CalibrationProposalModal
        isOpen={isCalibrationModalOpen}
        onClose={() => setIsCalibrationModalOpen(false)}
        onApply={(p) => {
          const result = CalibrationEngine.applyProposal(p);
          if (result.success) {
            setIsCalibrationModalOpen(false);
          }
        }}
      />
      <RefinementProposalModal
        isOpen={isRefinementModalOpen}
        onClose={() => setIsRefinementModalOpen(false)}
        proposals={refinementProposals}
      />

      {/* Chemical Label & COA Multimodal AI Vision Scanner */}
      <ChemicalLabelVisionScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onAddIngredientToFormula={(scanned) => {
          const newIng: FormulationIngredient = {
            id: `ing-${Date.now()}`,
            name: scanned.name,
            percentage: Number.isFinite(scanned.percentage) ? scanned.percentage : Number.NaN,
            activeMatterPct: scanned.activeMatterPct ?? undefined,
            role: scanned.role || "Component",
            costPerKg: scanned.costPerKg ?? null
          };
          setIngredients((prev) => [...prev, newIng]);
          collaborationManager.broadcastFormulaChange(
            { ...activeFormula, ingredients: [...ingredients, newIng] } as any,
            {
              actionType: 'ADD_INGREDIENT',
              description: `Added raw material ${scanned.name} (${scanned.percentage}%) via AI Vision Scanner`,
              ingredientName: scanned.name,
              newValue: scanned.percentage
            }
          );
        }}
      />

      {/* Multi-Chemist Real-Time Collaboration Room Modal */}
      <CollaborativeFormulaRoomModal
        isOpen={isCollabOpen}
        onClose={() => setIsCollabOpen(false)}
      />

      {/* Official Certificate of Analysis (COA) & Batch Manufacturing Record (BMR) Modal */}
      <COAAndBatchSheetModal
        isOpen={showCOAModal}
        onClose={() => setShowCOAModal(false)}
        formula={{
          id: activeFormula?.id || 'current-active-formula',
          name: formulaName,
          category: productCategory,
          productType: productCategory,
          batchSizeKg,
          batchSize: batchSizeKg,
          waterHardnessPpm,
          waterHardnessSource: waterHardnessPpm === null ? 'UNKNOWN' : 'USER_ENTERED',
          targetPH: deepAnalysisState.scientificResults?.pH ?? null,
          ingredients
        }}
        labAlignmentScore={labAlignmentScore ?? 96.5}
        orchestratorResult={deepAnalysisState.orchestratorResult}
      />

      {/* Category-First Add Ingredients Modal */}
      <CategoryIngredientSelector
        mode="modal-only"
        isOpen={isAddIngredientModalOpen}
        onOpenChange={setIsAddIngredientModalOpen}
        title="ADD INGREDIENTS — CATEGORY LIBRARY"
        allowMultiAdd={true}
        onAddMultiple={handleAddIngredientFromCategoryModal}
        onSelect={handleAddIngredientFromCategoryModal}
        onClose={() => setIsAddIngredientModalOpen(false)}
      />
    </div>
  );
}
