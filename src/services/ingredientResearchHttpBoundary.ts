import { finalizeIngredientResearchCandidate, type GroundedResearchSource } from './ingredientResearchEvidence.ts';
import { canonicalHash, toCanonicalSafeValue } from '../utils/eccSecurityEnvelope.ts';

export interface IngredientResearchGroundingChunk {
  web?: {
    uri?: unknown;
    title?: unknown;
  };
}

export interface IngredientResearchHttpBoundaryInput {
  candidate: Record<string, unknown>;
  groundingChunks: unknown;
  ingredientName: string;
  grade?: string | null;
  jurisdiction: string;
  queryPlan: { cacheKey?: unknown } & Record<string, unknown>;
  researchModelUsed: string;
}

export type IngredientResearchHttpBoundaryResult =
  | { ok: true; statusCode: 200; body: Record<string, unknown>; groundedSources: GroundedResearchSource[] }
  | { ok: false; statusCode: 422; body: Record<string, unknown>; groundedSources: [] };

function normalizeGroundedSources(chunks: unknown): GroundedResearchSource[] {
  if (!Array.isArray(chunks)) return [];
  return chunks.flatMap((chunk, index) => {
    const web = chunk && typeof chunk === 'object'
      ? (chunk as IngredientResearchGroundingChunk).web
      : undefined;
    const uri = typeof web?.uri === 'string' ? web.uri : '';
    try {
      const parsed = new URL(uri);
      if (parsed.protocol !== 'https:') return [];
      const domain = parsed.hostname.toLowerCase().replace(/^www\\./, '');
      if (!domain) return [];
      return [{
        sourceId: `google-grounding-${index + 1}`,
        title: typeof web?.title === 'string' && web.title.trim()
          ? web.title.trim().slice(0, 300)
          : 'Google Search grounded page',
        publisher: domain,
        url: parsed.href,
        domain,
        sourceType: 'TECHNICAL_REFERENCE'
      }];
    } catch {
      return [];
    }
  });
}

/**
 * Shared HTTP response boundary for POST /api/ai/research-ingredient.
 * Grounding metadata is normalized here, and the model candidate is passed
 * through the deterministic fail-closed finalizer before it can be returned.
 */
export function finalizeIngredientResearchHttpResponse(
  input: IngredientResearchHttpBoundaryInput
): IngredientResearchHttpBoundaryResult {
  const groundedSources = normalizeGroundedSources(input.groundingChunks);
  if (groundedSources.length === 0) {
    return {
      ok: false,
      statusCode: 422,
      groundedSources: [],
      body: {
        success: false,
        status: 'INSUFFICIENT_EVIDENCE',
        requiresUserApproval: true,
        error: 'Search returned no valid HTTPS source references. No ingredient profile was saved.'
      }
    };
  }

  const auditReceiptHash = canonicalHash(toCanonicalSafeValue({
    ingredientName: input.ingredientName,
    grade: input.grade || null,
    jurisdiction: input.jurisdiction,
    cacheKey: input.queryPlan.cacheKey,
    sourceUrls: groundedSources.map((source) => source.url)
  }));

  const candidate = {
    ...input.candidate,
    researchModelUsed: input.researchModelUsed
  };
  const body = finalizeIngredientResearchCandidate(candidate, {
    groundedSources,
    queryPlan: input.queryPlan,
    auditReceiptHash
  });

  return { ok: true, statusCode: 200, body, groundedSources };
}
