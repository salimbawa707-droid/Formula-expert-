/**
 * Shared Research Query Decomposition & Sanitization Helpers
 *
 * Uses zero Node-only or extensionless relative imports so it executes cleanly
 * in Vite browser bundles, Bun tests, tsx dev server, and native Node ESM (`node server.ts`).
 */

export interface ResearchQueryPlanInput {
  ingredientName: string;
  grade?: string;
  properties?: string[];
  jurisdiction?: 'IN' | 'EU' | 'US' | string;
}

export interface StructuredResearchPlan {
  ingredientName: string;
  grade?: string;
  properties: string[];
  jurisdiction?: string;
  cacheKey: string;
  subQuestions: string[];
  queries: string[];
}

export function buildResearchCacheKey(request: ResearchQueryPlanInput): string {
  const normName = (request.ingredientName || '').trim().toLowerCase();
  const normGrade = (request.grade || '').trim().toLowerCase();
  const normProps = Array.from(
    new Set((request.properties || []).map((p) => String(p).trim().toLowerCase()).filter(Boolean))
  )
    .sort()
    .join(',');
  const normJurisdiction = (request.jurisdiction || '').trim().toUpperCase();
  return `${normName}|${normGrade}|${normProps}|${normJurisdiction}`;
}

export function buildStructuredResearchPlan(request: ResearchQueryPlanInput): StructuredResearchPlan {
  const cleanName = (request.ingredientName || '').trim();
  const cleanGrade = request.grade?.trim() || undefined;
  const requestedProps = Array.from(
    new Set((request.properties || []).map((p) => String(p).trim()).filter(Boolean))
  );
  const effectiveProps = requestedProps.length > 0 ? requestedProps : ['activeMatter', 'pH', 'density'];
  const jurisdiction = request.jurisdiction?.trim() || undefined;
  const gradePhrase = cleanGrade ? ` "${cleanGrade}"` : '';

  const subQuestions: string[] = [
    `Verify exact chemical identity (CAS number, INCI name, ionic nature) for "${cleanName}"${cleanGrade ? ` at grade "${cleanGrade}"` : ''}.`,
    `Verify primary manufacturer TDS vs lot-specific CoA vs regulatory SDS separation (never treat SDS typical ranges as lot assay).`,
    ...effectiveProps.map(
      (prop) => `Retrieve ${prop} with explicit unit, measurement basis, analytical method, test conditions, and document date.`
    )
  ];

  if (jurisdiction && jurisdiction !== 'Global') {
    subQuestions.push(
      `Check ${jurisdiction} detergent/cosmetic regulatory status and concentration/biodegradability restrictions.`
    );
  }

  const queryProps = effectiveProps.map((prop) =>
    prop === 'activeMatter' ? 'active matter' : prop === 'ionicNature' ? 'ionic nature' : prop
  );

  const queries: string[] = [
    `"${cleanName}"${gradePhrase} Technical Datasheet TDS manufacturer specification`,
    `"${cleanName}"${gradePhrase} CAS INCI chemical identity Certificate of Analysis`,
    `"${cleanName}"${gradePhrase} ${queryProps.join(' ')} unit method test conditions`,
    ...(jurisdiction && jurisdiction !== 'Global'
      ? [`"${cleanName}"${gradePhrase} ${jurisdiction} regulatory detergent compliance SDS`]
      : [])
  ];

  return {
    ingredientName: cleanName,
    grade: cleanGrade,
    properties: requestedProps,
    jurisdiction,
    cacheKey: buildResearchCacheKey(request),
    subQuestions,
    queries
  };
}
