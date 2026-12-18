/**
 * Strict allow-list boundary for formula context sent to /api/ai/chat.
 * This validates structure and bounds only; it does not establish scientific truth.
 */
export type SafeFormulaChatContext = {
  formulaName?: string;
  productType?: string;
  productCategory?: string;
  batchSizeKg?: number;
  waterHardnessPpm?: number | null;
  ingredients?: Array<{
    name: string;
    percentage?: number;
    activeMatterPct?: number;
    role?: string;
    costPerKg?: number | null;
  }>;
  properties?: {
    pH?: string | number;
    viscosity?: string | number;
    activeMatter?: number;
    calculatedHlb?: string | number;
  };
  warnings?: string[];
  verdictReasons?: string[];
  specVerdict?: string;
  screeningStatus?: string;
  fingerprint?: string;
};

const TOP_LEVEL_KEYS = new Set([
  'formulaName', 'productType', 'productCategory', 'batchSizeKg',
  'waterHardnessPpm', 'ingredients', 'properties', 'warnings',
  'verdictReasons', 'specVerdict', 'screeningStatus', 'fingerprint'
]);
const INGREDIENT_KEYS = new Set(['name', 'percentage', 'activeMatterPct', 'role', 'costPerKg']);
const PROPERTY_KEYS = new Set(['pH', 'viscosity', 'activeMatter', 'calculatedHlb']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: Set<string>): boolean {
  return Object.keys(value).every((key) =>
    allowed.has(key) && key !== '__proto__' && key !== 'prototype' && key !== 'constructor'
  );
}

function boundedString(value: unknown, max: number, allowEmpty = false): value is string {
  return typeof value === 'string' && value.length <= max &&
    (allowEmpty || value.trim().length > 0);
}

function finiteNumber(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function scalarLabel(value: unknown): value is string | number {
  return boundedString(value, 80) || finiteNumber(value, -1_000_000, 1_000_000);
}

/** Returns a fresh, bounded copy or null when any supplied field violates the contract. */
export function validateFormulaChatContext(value: unknown): SafeFormulaChatContext | null {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, TOP_LEVEL_KEYS)) return null;
  const safe: SafeFormulaChatContext = {};

  for (const key of ['formulaName', 'productType', 'productCategory', 'specVerdict', 'screeningStatus', 'fingerprint'] as const) {
    const field = value[key];
    const max = key === 'fingerprint' ? 256 : key === 'specVerdict' ? 500 : 160;
    if (field !== undefined) {
      if (!boundedString(field, max)) return null;
      safe[key] = field;
    }
  }

  if (value.batchSizeKg !== undefined) {
    if (!finiteNumber(value.batchSizeKg, 0.001, 1_000_000)) return null;
    safe.batchSizeKg = value.batchSizeKg;
  }
  if (value.waterHardnessPpm !== undefined) {
    if (value.waterHardnessPpm !== null && !finiteNumber(value.waterHardnessPpm, 0, 100_000)) return null;
    safe.waterHardnessPpm = value.waterHardnessPpm as number | null;
  }

  if (value.ingredients !== undefined) {
    if (!Array.isArray(value.ingredients) || value.ingredients.length > 80) return null;
    const ingredients: NonNullable<SafeFormulaChatContext['ingredients']> = [];
    for (const item of value.ingredients) {
      if (!isPlainRecord(item) || !hasOnlyKeys(item, INGREDIENT_KEYS) ||
        !boundedString(item.name, 160)) return null;
      const ingredient: NonNullable<SafeFormulaChatContext['ingredients']>[number] = {
        name: item.name.trim()
      };
      if (!ingredient.name) return null;
      if (item.percentage !== undefined) {
        if (!finiteNumber(item.percentage, 0, 100)) return null;
        ingredient.percentage = item.percentage;
      }
      if (item.activeMatterPct !== undefined) {
        if (!finiteNumber(item.activeMatterPct, 0, 100)) return null;
        ingredient.activeMatterPct = item.activeMatterPct;
      }
      if (item.role !== undefined) {
        if (!boundedString(item.role, 100)) return null;
        ingredient.role = item.role;
      }
      if (item.costPerKg !== undefined) {
        if (item.costPerKg !== null && !finiteNumber(item.costPerKg, 0, 10_000_000)) return null;
        ingredient.costPerKg = item.costPerKg as number | null;
      }
      ingredients.push(ingredient);
    }
    safe.ingredients = ingredients;
  }

  if (value.properties !== undefined) {
    if (!isPlainRecord(value.properties) || !hasOnlyKeys(value.properties, PROPERTY_KEYS)) return null;
    const properties: NonNullable<SafeFormulaChatContext['properties']> = {};
    for (const key of ['pH', 'viscosity', 'calculatedHlb'] as const) {
      if (value.properties[key] !== undefined) {
        if (!scalarLabel(value.properties[key])) return null;
        properties[key] = value.properties[key];
      }
    }
    if (value.properties.activeMatter !== undefined) {
      if (!finiteNumber(value.properties.activeMatter, 0, 100)) return null;
      properties.activeMatter = value.properties.activeMatter;
    }
    safe.properties = properties;
  }

  for (const key of ['warnings', 'verdictReasons'] as const) {
    const field = value[key];
    if (field !== undefined) {
      if (!Array.isArray(field) || field.length > 20 ||
        !field.every((entry) => boundedString(entry, 500))) return null;
      safe[key] = [...field] as string[];
    }
  }

  return safe;
}

export type SafeAiChatHistoryItem = { role: 'user' | 'assistant'; content: string };
export type PreparedAiChatRequest = {
  message: string;
  history: SafeAiChatHistoryItem[];
  context?: SafeFormulaChatContext;
};
export type AiChatRequestValidation =
  | { ok: true; value: PreparedAiChatRequest }
  | { ok: false; status: 400 | 413; error: string };

const CHAT_BODY_KEYS = new Set(['message', 'history', 'context']);
const HISTORY_KEYS = new Set(['role', 'content']);

/**
 * Exact request-body boundary shared by the Express route and adversarial tests.
 * Unknown top-level/history fields are rejected rather than forwarded downstream.
 */
export function prepareAiChatRequest(body: unknown): AiChatRequestValidation {
  if (!isPlainRecord(body) || !hasOnlyKeys(body, CHAT_BODY_KEYS)) {
    return { ok: false, status: 400, error: 'Request body must contain only message, history, and context.' };
  }
  if (typeof body.message !== 'string' || !body.message.trim()) {
    return { ok: false, status: 400, error: 'Field "message" is required and must be a non-empty string.' };
  }
  if (body.message.length > 12_000) {
    return { ok: false, status: 413, error: 'Message is too long. Maximum length is 12000 characters.' };
  }

  const history: SafeAiChatHistoryItem[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > 6) {
      return { ok: false, status: 400, error: 'History must contain at most 6 valid user/assistant messages.' };
    }
    for (const item of body.history) {
      if (!isPlainRecord(item) || !hasOnlyKeys(item, HISTORY_KEYS) ||
        !['user', 'assistant'].includes(String(item.role)) ||
        !boundedString(item.content, 6000, true)) {
        return { ok: false, status: 400, error: 'History must contain at most 6 valid user/assistant messages.' };
      }
      history.push({ role: item.role as 'user' | 'assistant', content: item.content as string });
    }
  }

  const context = body.context === undefined ? undefined : validateFormulaChatContext(body.context);
  if (body.context !== undefined && !context) {
    return { ok: false, status: 400, error: 'Context does not match the supported formula-context schema or exceeds an allowed bound.' };
  }
  return { ok: true, value: { message: body.message, history, ...(context ? { context } : {}) } };
}
