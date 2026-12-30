/**
 * Safely hydrates a formula ingredient persisted by older app versions.
 *
 * Missing or blank formula percentages are unknown, not 0%. Explicit zero is
 * preserved. This prevents localStorage recovery from silently changing the
 * formula mass balance.
 */
export function normalizePersistedFormulaIngredient(
  ingredient: Record<string, any>,
  index: number
): Record<string, any> {
  const rawPercentage =
    ingredient.percentage ?? ingredient.percent ?? ingredient.percentageInFormula;
  const percentage =
    rawPercentage === undefined ||
    rawPercentage === null ||
    (typeof rawPercentage === 'string' && rawPercentage.trim() === '')
      ? Number.NaN
      : Number(rawPercentage);

  const rawActiveMatter =
    ingredient.activeMatterPct ??
    ingredient.activePercent ??
    ingredient.purity ??
    ingredient.activeMatterPurity;
  const activeMatter =
    rawActiveMatter === undefined ||
    rawActiveMatter === null ||
    (typeof rawActiveMatter === 'string' && rawActiveMatter.trim() === '')
      ? undefined
      : Number(rawActiveMatter);

  const rawHlb = ingredient.hlbValue ?? ingredient.hlb;
  const hlb =
    rawHlb === undefined ||
    rawHlb === null ||
    (typeof rawHlb === 'string' && rawHlb.trim() === '')
      ? undefined
      : Number(rawHlb);

  const rawCost = ingredient.costPerKg;
  const costPerKg =
    rawCost === undefined ||
    rawCost === null ||
    (typeof rawCost === 'string' && rawCost.trim() === '') ||
    !Number.isFinite(Number(rawCost))
      ? null
      : Number(rawCost);

  return {
    ...ingredient,
    id: ingredient.id || `ing-${index}`,
    name: ingredient.name || `Ingredient ${index + 1}`,
    percentage,
    percent: percentage,
    activeMatterPct: activeMatter,
    activePercent: activeMatter,
    hlbValue: hlb,
    hlb,
    costPerKg,
    role: ingredient.role || ingredient.function || 'Component',
  };
}

/**
 * Converts an optional persisted formula percentage for advisory/chat context.
 * Unknown or malformed values remain null; explicit zero remains zero.
 */
export function toOptionalFormulaPercentage(value: unknown): number | null {
  if (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  ) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}
