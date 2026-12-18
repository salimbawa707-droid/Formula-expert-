import { buildPaperAppraisalSidecar } from './paperAppraisalResearchSidecar.ts';

export interface GroundedResearchSource {
  url: string;
}

export interface PropertyEvidenceInput {
  sourceUrl?: unknown;
  excerpt?: unknown;
  units?: unknown;
  measurementBasis?: unknown;
  method?: unknown;
  testConditions?: unknown;
}

export interface PropertyEvidenceAuditRecord {
  property: string;
  status: 'ATTRIBUTED_UNVERIFIED' | 'UNATTRIBUTED_WITHHELD';
  sourceUrl: string | null;
  excerpt: string | null;
  units: string | null;
  measurementBasis: string | null;
  method: string | null;
  testConditions: string | null;
}

export interface PropertyEvidenceAuditResult {
  parameters: Record<string, unknown>;
  records: PropertyEvidenceAuditRecord[];
  withheldProperties: string[];
}

const MAX_LENGTHS = {
  excerpt: 1000,
  units: 80,
  measurementBasis: 200,
  method: 200,
  testConditions: 200
} as const;

function boundedText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim();
  return clean && clean.length <= max ? clean : null;
}

function isGroundedHttpsUrl(value: unknown, sources: GroundedResearchSource[]): value is string {
  if (typeof value !== 'string') return false;
  try {
    const candidate = new URL(value);
    if (candidate.protocol !== 'https:') return false;
    return sources.some((source) => {
      try {
        const grounded = new URL(source.url);
        return grounded.protocol === 'https:' && grounded.href === candidate.href;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

/**
 * A model's property-to-source mapping is only an auditable attribution
 * candidate, never proof that the cited page actually supports the value.
 * Values without an exact HTTPS URL present in grounding metadata and a
 * bounded excerpt are withheld (set to null) rather than exposed as sourced.
 */
export function auditIngredientPropertyEvidence(
  parameters: Record<string, unknown>,
  propertyEvidence: unknown,
  groundedSources: GroundedResearchSource[]
): PropertyEvidenceAuditResult {
  const evidenceMap = propertyEvidence && typeof propertyEvidence === 'object' && !Array.isArray(propertyEvidence)
    ? propertyEvidence as Record<string, unknown>
    : {};
  const safeParameters: Record<string, unknown> = { ...parameters };
  const records: PropertyEvidenceAuditRecord[] = [];
  const withheldProperties: string[] = [];

  for (const [property, value] of Object.entries(parameters)) {
    if (value === null || value === undefined || value === '') continue;
    const raw = evidenceMap[property];
    const evidence = raw && typeof raw === 'object' && !Array.isArray(raw)
      ? raw as PropertyEvidenceInput
      : {};
    const sourceUrl = isGroundedHttpsUrl(evidence.sourceUrl, groundedSources) ? evidence.sourceUrl : null;
    const excerpt = boundedText(evidence.excerpt, MAX_LENGTHS.excerpt);
    const attributable = Boolean(sourceUrl && excerpt);

    if (!attributable) {
      safeParameters[property] = null;
      withheldProperties.push(property);
    }

    records.push({
      property,
      status: attributable ? 'ATTRIBUTED_UNVERIFIED' : 'UNATTRIBUTED_WITHHELD',
      sourceUrl,
      excerpt: attributable ? excerpt : null,
      units: boundedText(evidence.units, MAX_LENGTHS.units),
      measurementBasis: boundedText(evidence.measurementBasis, MAX_LENGTHS.measurementBasis),
      method: boundedText(evidence.method, MAX_LENGTHS.method),
      testConditions: boundedText(evidence.testConditions, MAX_LENGTHS.testConditions)
    });
  }

  return { parameters: safeParameters, records, withheldProperties };
}


export interface IngredientResearchCandidateContext {
  groundedSources: GroundedResearchSource[];
  queryPlan: unknown;
  auditReceiptHash: string;
}

/**
 * Final response boundary used by the research API. It deliberately discards
 * model-asserted provenance/verification flags and always emits an unverified
 * candidate. Paper appraisal is preserved only as a validated sidecar and
 * cannot alter ingredient properties, verification, or calculation readiness.
 */
export function finalizeIngredientResearchCandidate(
  candidate: Record<string, unknown>,
  context: IngredientResearchCandidateContext
): Record<string, unknown> {
  const parameters = candidate.parameters && typeof candidate.parameters === 'object' &&
    !Array.isArray(candidate.parameters)
    ? candidate.parameters as Record<string, unknown>
    : {};
  const audit = auditIngredientPropertyEvidence(
    parameters,
    candidate.propertyEvidence,
    context.groundedSources
  );
  const paperAppraisalContext = buildPaperAppraisalSidecar(candidate.paperAppraisals);

  const result: Record<string, unknown> = {
    ...candidate,
    parameters: audit.parameters,
    propertyEvidenceAudit: audit.records,
    withheldProperties: audit.withheldProperties,
    sources: context.groundedSources,
    queryPlan: context.queryPlan,
    evidenceClassification: 'UNVERIFIED_PROPERTY_ATTRIBUTION',
    requiresUserApproval: true,
    status: 'NEEDS_VERIFICATION',
    auditReceiptHash: context.auditReceiptHash,
    provenance: {
      activeMatter: {
        value: audit.parameters.activeMatter ?? null,
        source: 'Gemini extraction; original document requires human verification',
        sourceUrl: '',
        status: 'AI_SUMMARY'
      },
      pH: {
        value: audit.parameters.pH ?? null,
        source: 'Gemini extraction; original document requires human verification',
        sourceUrl: '',
        status: 'AI_SUMMARY'
      }
    }
  };
  if (paperAppraisalContext) result.paperAppraisalContext = paperAppraisalContext;
  else delete result.paperAppraisalContext;
  delete result.paperAppraisals;
  delete result.propertyEvidence;
  // These are derived engine outputs, never model-authored research fields.
  delete result.calculationReady;
  delete result.authoritativeCalculationReady;
  delete result.verified;
  delete result.labVerified;
  delete result.sourceIdentityVerified;
  delete result.sourceContentVerified;
  delete result.rightsCleared;
  delete result.laboratoryValidation;
  return result;
}
