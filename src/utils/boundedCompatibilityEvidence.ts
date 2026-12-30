/**
 * Phase 5B-4 — bounded compatibility evidence adapter.
 *
 * Separates deterministic mechanism-rule findings from evidence confidence.
 * It does not calculate a numeric compatibility interval: the current rule
 * matrix has no validated quantitative uncertainty model. Unknown identity or
 * category context is preserved as insufficient data, never promoted to approval.
 */
import { resolveFunctionalRoutingForIngredient } from '../data/ingredientFunctionalRouting';
import { normalizeProductCategory } from '../domain/productTaxonomy';
import { tryGetScientificProductProfile } from '../domain/scientificProductProfiles';

export type CompatibilityEvidenceClass =
  | 'MEASURED'
  | 'SUPPLIER_SPECIFIED'
  | 'PUBLISHED_REFERENCE'
  | 'ENGINEERING_ESTIMATE'
  | 'CATALOG_DEFAULT'
  | 'UNKNOWN';

export interface CompatibilityEvidenceIngredient {
  id?: string;
  canonicalIngredientId?: string;
  ingredientId?: string;
  name?: string;
  percentage?: number;
  evidenceClass?: string;
}

export interface CompatibilityMechanismFinding {
  id?: string;
  title?: string;
  severity?: string;
  mechanism?: string;
  message?: string;
  recommendation?: string;
}

export interface BoundedCompatibilityEvidenceInput {
  ingredients: CompatibilityEvidenceIngredient[];
  category?: string | null;
  compatibilityResult?: {
    compatibilityStatusSemantic?: string;
    evidenceStatus?: string;
    alerts?: CompatibilityMechanismFinding[];
    warnings?: string[];
    limitations?: string;
  } | null;
}

export interface BoundedCompatibilityEvidenceReport {
  status: 'SCREENING_ONLY' | 'INSUFFICIENT_DATA' | 'BLOCKED';
  categoryContext: 'RECOGNIZED' | 'UNKNOWN';
  categoryId: string | null;
  ingredientIdentity: 'RESOLVED' | 'UNRESOLVED' | 'BLOCKED' | 'NO_ACTIVE_INGREDIENTS';
  ingredientEvidenceClasses: Array<{ ingredient: string; evidenceClass: CompatibilityEvidenceClass }>;
  mechanismFindings: CompatibilityMechanismFinding[];
  mechanismStatus: string;
  quantitativeUncertaintyRange: null;
  uncertaintyNote: string;
  missingData: string[];
  cannotConclude: string[];
  releaseEligible: false;
  empiricalValidationStatus: 'NOT_VALIDATED';
}

const ALLOWED_EVIDENCE_CLASSES = new Set<CompatibilityEvidenceClass>([
  'MEASURED',
  'SUPPLIER_SPECIFIED',
  'PUBLISHED_REFERENCE',
  'ENGINEERING_ESTIMATE',
  'CATALOG_DEFAULT',
  'UNKNOWN'
]);

function normalizeEvidenceClass(value: unknown): CompatibilityEvidenceClass {
  return typeof value === 'string' && ALLOWED_EVIDENCE_CLASSES.has(value as CompatibilityEvidenceClass)
    ? value as CompatibilityEvidenceClass
    : 'UNKNOWN';
}

export function buildBoundedCompatibilityEvidence(
  input: BoundedCompatibilityEvidenceInput
): BoundedCompatibilityEvidenceReport {
  const ingredients = Array.isArray(input?.ingredients) ? input.ingredients : [];
  const activeIngredients = ingredients.filter(item => Number.isFinite(item?.percentage) && Number(item.percentage) > 0);
  const normalizedCategory = input?.category ? normalizeProductCategory(input.category) : 'UNKNOWN_PRODUCT_CATEGORY';
  const categoryProfile = normalizedCategory !== 'UNKNOWN_PRODUCT_CATEGORY'
    ? tryGetScientificProductProfile(normalizedCategory)
    : undefined;
  const categoryContext = categoryProfile ? 'RECOGNIZED' : 'UNKNOWN';

  const missingData: string[] = [];
  if (activeIngredients.length === 0) missingData.push('No positive-percentage ingredients were supplied.');
  if (categoryContext === 'UNKNOWN') missingData.push('Recognized product category/profile is unavailable.');

  let unresolvedCount = 0;
  let blockedCount = 0;
  const ingredientEvidenceClasses = activeIngredients.map(item => {
    const route = resolveFunctionalRoutingForIngredient({
      id: item.id,
      canonicalIngredientId: item.canonicalIngredientId,
      ingredientId: item.ingredientId,
      name: item.name
    });
    const label = String(item.name || item.canonicalIngredientId || item.ingredientId || item.id || 'Unnamed ingredient');
    if (!route) {
      unresolvedCount += 1;
      missingData.push(`Ingredient identity is not resolved by the governed routing registry: ${label}.`);
    } else if (route.routingClass === 'BLOCKED' || route.role === 'IDENTITY_UNRESOLVED') {
      blockedCount += 1;
      missingData.push(`Ingredient identity is explicitly blocked by governed routing: ${label}.`);
    }
    return { ingredient: label, evidenceClass: normalizeEvidenceClass(item.evidenceClass) };
  });

  const ingredientIdentity = activeIngredients.length === 0
    ? 'NO_ACTIVE_INGREDIENTS'
    : blockedCount > 0
      ? 'BLOCKED'
      : unresolvedCount > 0
        ? 'UNRESOLVED'
        : 'RESOLVED';

  const status = blockedCount > 0
    ? 'BLOCKED'
    : categoryContext === 'UNKNOWN' || activeIngredients.length === 0 || unresolvedCount > 0
      ? 'INSUFFICIENT_DATA'
      : 'SCREENING_ONLY';

  const mechanismFindings = Array.isArray(input?.compatibilityResult?.alerts)
    ? input.compatibilityResult!.alerts!
    : [];
  const mechanismStatus = String(input?.compatibilityResult?.compatibilityStatusSemantic || 'UNKNOWN');

  return {
    status,
    categoryContext,
    categoryId: categoryContext === 'RECOGNIZED' ? String(normalizedCategory) : null,
    ingredientIdentity,
    ingredientEvidenceClasses,
    mechanismFindings,
    mechanismStatus,
    quantitativeUncertaintyRange: null,
    uncertaintyNote: 'No validated quantitative uncertainty model exists for the current deterministic compatibility-rule matrix; no numeric interval or confidence percentage is claimed.',
    missingData: [...new Set(missingData)],
    cannotConclude: [
      'A rule-matrix result does not establish physical or chemical stability.',
      'Recognized category context does not approve each ingredient for that category.',
      'Catalog or published-reference evidence does not verify supplier identity, commercial grade or matching-lot assay.',
      'No numeric uncertainty range, empirical accuracy, shelf life, finished-formula validation or release eligibility is established.'
    ],
    releaseEligible: false,
    empiricalValidationStatus: 'NOT_VALIDATED'
  };
}
