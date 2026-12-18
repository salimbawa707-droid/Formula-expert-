/**
 * Bounded Research Task Runner & Deterministic Tool Replay
 *
 * Adapts ECC's replay.js (FixtureStore, args_hash/response_hash verification,
 * SE0-SE2 effect bounds) and deep-research bounded orchestration into SCI-LAB.
 *
 * Invariants:
 * 1. Bounded sub-queries, source counts, retries, and timeouts.
 * 2. Retries execute ONLY on transient transport/quota/timeout failures, never on
 *    auth, validation, scientific conflict, or missing-evidence refusals.
 * 3. External search providers (Exa/Firecrawl) stay disabled-by-default unless
 *    explicitly configured; never fabricate credentials or search responses.
 * 4. Every task emits a hash-linked audit chain + verifiable ExecutionReceipt and
 *    keeps `requiresHumanApproval: true` whenever external evidence is returned.
 */

import {
  appendHashLinkedAuditEntry,
  buildExecutionReceipt,
  canonicalHash,
  canonicalJson,
  effectRank,
  HASH_PATTERN,
  redactSecretCanaries,
  toCanonicalSafeValue,
  type EffectClass,
  type ExecutionReceipt,
  type HashLinkedAuditEntry
} from '../utils/eccSecurityEnvelope';
import {
  IngredientResearchService,
  type MultiSourceResearchResult,
  type ResearchRequest,
  type WebSearchResultSource
} from './ingredientResearchService';
import { buildStructuredResearchPlan, type StructuredResearchPlan } from './ingredientResearchPlan';

// =============================================================================
// DISABLED-BY-DEFAULT EXTERNAL PROVIDER STATUS (EXA / FIRECRAWL)
// =============================================================================

export interface ExternalResearchProviderStatus {
  provider: 'exa' | 'firecrawl' | 'gemini_search_grounding';
  configured: boolean;
  enabled: boolean;
  reason: string;
}

export function getExternalResearchProviderStatuses(
  env: Record<string, string | undefined> = typeof process !== 'undefined' && process.env ? process.env : {}
): ExternalResearchProviderStatus[] {
  const exaKey = (env.EXA_API_KEY || '').trim();
  const firecrawlKey = (env.FIRECRAWL_API_KEY || '').trim();
  const geminiKey = (env.GEMINI_API_KEY || '').trim();

  return [
    {
      provider: 'exa',
      configured: Boolean(exaKey && exaKey.length >= 10),
      enabled: false,
      reason: exaKey ? 'Disabled-by-default until EXA adapter is explicitly enabled.' : 'EXA_API_KEY is not configured; disabled fail-closed.'
    },
    {
      provider: 'firecrawl',
      configured: Boolean(firecrawlKey && firecrawlKey.length >= 10),
      enabled: false,
      reason: firecrawlKey ? 'Disabled-by-default until Firecrawl adapter is explicitly enabled.' : 'FIRECRAWL_API_KEY is not configured; disabled fail-closed.'
    },
    {
      provider: 'gemini_search_grounding',
      configured: Boolean(geminiKey && geminiKey.length >= 10 && geminiKey !== 'MY_GEMINI_API_KEY'),
      enabled: Boolean(geminiKey && geminiKey.length >= 10 && geminiKey !== 'MY_GEMINI_API_KEY'),
      reason: geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'
        ? 'Server-side Google Search grounding configured.'
        : 'GEMINI_API_KEY is not configured; local database resolution only.'
    }
  ];
}

// =============================================================================
// DETERMINISTIC TOOL FIXTURE STORE & REPLAYER (ADAPTED FROM ECC replay.js)
// =============================================================================

export type ReplayErrorCode =
  | 'replay.bad_mode'
  | 'replay.bad_declaration'
  | 'tool.undeclared'
  | 'tool.effect_denied'
  | 'tool.fixture_missing'
  | 'tool.fixture_corrupt'
  | 'tool.fixture_mismatch';

export class ToolReplayError extends Error {
  public readonly code: ReplayErrorCode;
  public readonly details?: Record<string, unknown>;

  constructor(code: ReplayErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'ToolReplayError';
    this.code = code;
    this.details = details;
  }
}

export interface ToolFixtureRecord {
  key: string;
  tool: string;
  argsHash: string;
  responseHash: string;
  response: unknown;
}

export function computeToolFixtureIdentity(tool: string, args: unknown): {
  key: string;
  argsHash: string;
  argsSnapshot: unknown;
} {
  const safeArgs = toCanonicalSafeValue(args ?? {});
  const argsHash = canonicalHash(safeArgs);
  const key = canonicalHash({ tool, args_hash: argsHash });
  return { key, argsHash, argsSnapshot: JSON.parse(canonicalJson(safeArgs)) };
}

export class MemoryFixtureStore {
  private readonly records = new Map<string, ToolFixtureRecord>();

  public key(tool: string, args: unknown): string {
    return computeToolFixtureIdentity(tool, args).key;
  }

  public has(tool: string, args: unknown): boolean {
    return this.records.has(this.key(tool, args));
  }

  public put(tool: string, args: unknown, response: unknown): ToolFixtureRecord {
    const { key, argsHash } = computeToolFixtureIdentity(tool, args);
    const snapshot = JSON.parse(canonicalJson(toCanonicalSafeValue(response)));
    const record: ToolFixtureRecord = {
      key,
      tool,
      argsHash,
      responseHash: canonicalHash(snapshot),
      response: snapshot
    };
    this.records.set(key, record);
    return record;
  }

  public putRawCorruptForTest(key: string, record: ToolFixtureRecord): void {
    this.records.set(key, record);
  }

  public get(tool: string, args: unknown): ToolFixtureRecord {
    const { key, argsHash } = computeToolFixtureIdentity(tool, args);
    const record = this.records.get(key);
    if (!record) {
      throw new ToolReplayError('tool.fixture_missing', `No fixture recorded for ${tool} (${key.slice(0, 12)})`, {
        tool,
        key
      });
    }
    if (
      typeof record.tool !== 'string' ||
      !HASH_PATTERN.test(record.key) ||
      !HASH_PATTERN.test(record.argsHash) ||
      !HASH_PATTERN.test(record.responseHash)
    ) {
      throw new ToolReplayError('tool.fixture_corrupt', `Fixture ${key.slice(0, 12)} has invalid schema`, { tool, key });
    }
    if (record.key !== key || record.tool !== tool || record.argsHash !== argsHash) {
      throw new ToolReplayError('tool.fixture_mismatch', `Fixture ${key.slice(0, 12)} argument identity mismatch`, {
        tool,
        key
      });
    }
    if (canonicalHash(toCanonicalSafeValue(record.response)) !== record.responseHash) {
      throw new ToolReplayError('tool.fixture_mismatch', `Fixture ${key.slice(0, 12)} response hash tampered`, {
        tool,
        key
      });
    }
    return record;
  }
}

export interface DeclaredResearchTool<TArgs = any, TRes = any> {
  effectClass: EffectClass;
  determinism: 'deterministic' | 'nondeterministic';
  impl: (args: TArgs) => Promise<TRes> | TRes;
}

export interface ReplayerCallEvent {
  tool: string;
  mode: 'record' | 'replay';
  effectClass: EffectClass;
  argsHash: string;
  responseHash: string;
  fixtureKey: string;
}

export function createDeclaredToolReplayer<TTools extends Record<string, DeclaredResearchTool>>(
  tools: TTools,
  options: {
    mode?: 'record' | 'replay';
    store: MemoryFixtureStore;
    maxEffectClass?: EffectClass;
    onCall?: (event: ReplayerCallEvent) => void;
  }
) {
  const mode = options.mode || 'replay';
  if (mode !== 'record' && mode !== 'replay') {
    throw new ToolReplayError('replay.bad_mode', `Invalid replay mode: ${String(mode)}`);
  }
  const maxEffect = options.maxEffectClass || 'SE2';
  const maxRank = effectRank(maxEffect);

  for (const [name, tool] of Object.entries(tools)) {
    if (!tool || typeof tool.impl !== 'function' || !['SE0', 'SE1', 'SE2', 'SE3', 'SE4'].includes(tool.effectClass)) {
      throw new ToolReplayError('replay.bad_declaration', `Tool ${name} must declare a valid effectClass and impl function`);
    }
  }

  return {
    async invoke<K extends keyof TTools & string>(
      toolName: K,
      args: Parameters<TTools[K]['impl']>[0]
    ): Promise<Awaited<ReturnType<TTools[K]['impl']>>> {
      const tool = tools[toolName];
      if (!tool) {
        throw new ToolReplayError('tool.undeclared', `Undeclared tool: ${toolName}`, { tool: toolName });
      }
      if (effectRank(tool.effectClass) > maxRank) {
        throw new ToolReplayError(
          'tool.effect_denied',
          `Tool ${toolName} effect class ${tool.effectClass} exceeds maxEffectClass ${maxEffect}`,
          { tool: toolName, effectClass: tool.effectClass, maxEffectClass: maxEffect }
        );
      }

      if (mode === 'replay') {
        const record = options.store.get(toolName, args);
        options.onCall?.({
          tool: toolName,
          mode,
          effectClass: tool.effectClass,
          argsHash: record.argsHash,
          responseHash: record.responseHash,
          fixtureKey: record.key
        });
        return JSON.parse(JSON.stringify(record.response));
      }

      const rawResult = await tool.impl(args);
      const record = options.store.put(toolName, args, rawResult);
      options.onCall?.({
        tool: toolName,
        mode,
        effectClass: tool.effectClass,
        argsHash: record.argsHash,
        responseHash: record.responseHash,
        fixtureKey: record.key
      });
      return JSON.parse(JSON.stringify(record.response));
    }
  };
}

// =============================================================================
// BOUNDED RESEARCH TASK RUNNER
// =============================================================================

export interface BoundedResearchTaskOptions {
  maxSubQueries?: number;
  maxSources?: number;
  maxRetries?: number;
  timeoutMs?: number;
  backoffBaseMs?: number;
  apiKey?: string;
  executor?: (request: ResearchRequest) => Promise<MultiSourceResearchResult>;
}

export interface ResearchTaskExecutionRecord {
  taskId: string;
  ingredientName: string;
  grade?: string;
  jurisdiction?: 'IN' | 'EU' | 'US';
  status: 'COMPLETED_LOCAL' | 'COMPLETED_PENDING_HUMAN_REVIEW' | 'FAILED' | 'BLOCKED_INSUFFICIENT_EVIDENCE';
  attempts: number;
  retriesUsed: number;
  requiresHumanApproval: boolean;
  queryPlan: StructuredResearchPlan;
  sourceReferences: Array<{
    sourceId: string;
    publisher: string;
    sourceType: string;
    url: string | null;
    sdsVsCoaConfusion: boolean;
  }>;
  result?: MultiSourceResearchResult;
  errors: string[];
  auditChain: HashLinkedAuditEntry[];
  receipt: ExecutionReceipt;
  startedAt: string;
  finishedAt: string;
}

/**
 * Retries are strictly limited to transient transport, timeout, or quota failures.
 * Authentication, schema validation, missing API key, and scientific integrity blocks
 * never retry.
 */
export function isTransientResearchError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  const code = String((err as any)?.code || '');
  const status = Number((err as any)?.status || (err as any)?.statusCode || 0);

  if ([400, 401, 403, 404, 422].includes(status)) return false;
  if (/API_KEY_INVALID|INVALID_ARGUMENT|PERMISSION_DENIED|GEMINI_NOT_CONFIGURED|SDS_VS_COA|CONFLICT/i.test(`${code} ${msg}`)) {
    return false;
  }
  if ([429, 502, 503, 504].includes(status)) return true;
  return /timed?\s*out|timeout|ECONNRESET|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|network|temporarily unavailable|RESOURCE_EXHAUSTED|rate.?limit/i.test(
    `${code} ${msg}`
  );
}

function sleep(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Research task attempt timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runBoundedResearchTask(
  request: ResearchRequest,
  options: BoundedResearchTaskOptions = {}
): Promise<ResearchTaskExecutionRecord> {
  const startedAt = new Date().toISOString();
  const taskId = `task-${canonicalHash(toCanonicalSafeValue({ request, startedAt })).slice(0, 16)}`;

  const maxSubQueries = Math.max(1, Math.min(10, Math.floor(options.maxSubQueries ?? 5)));
  const maxSources = Math.max(1, Math.min(12, Math.floor(options.maxSources ?? 6)));
  const maxRetries = Math.max(0, Math.min(4, Math.floor(options.maxRetries ?? 2)));
  const timeoutMs = Math.max(100, Math.min(60_000, Math.floor(options.timeoutMs ?? 15_000)));
  const backoffBaseMs = Math.max(0, Math.min(2000, Math.floor(options.backoffBaseMs ?? 25)));

  const rawPlan = buildStructuredResearchPlan(request);
  const boundedPlan: StructuredResearchPlan = {
    ...rawPlan,
    subQuestions: rawPlan.subQuestions.slice(0, maxSubQueries),
    queries: rawPlan.queries.slice(0, maxSubQueries)
  };

  let auditChain: HashLinkedAuditEntry[] = [];
  auditChain = appendHashLinkedAuditEntry(auditChain, {
    runId: taskId,
    capsuleId: 'bounded-research-runner',
    lineage: 'plan',
    kind: 'research_task_planned',
    effectClass: 'SE0',
    taskFamily: 'ingredient_research',
    payload: {
      task_id: taskId,
      ingredient_name: boundedPlan.ingredientName || '[EMPTY]',
      grade: boundedPlan.grade || 'UNSPECIFIED',
      jurisdiction: boundedPlan.jurisdiction || 'GLOBAL',
      query_count: boundedPlan.queries.length,
      status: 'PLANNED'
    }
  });

  if (!boundedPlan.ingredientName) {
    const errMsg = 'Research request failed validation: ingredientName is required.';
    auditChain = appendHashLinkedAuditEntry(auditChain, {
      runId: taskId,
      capsuleId: 'bounded-research-runner',
      lineage: 'attempt',
      kind: 'research_task_rejected',
      effectClass: 'SE0',
      taskFamily: 'ingredient_research',
      payload: { task_id: taskId, status: 'FAILED', reason: errMsg, requires_human_approval: true }
    });
    const receipt = buildExecutionReceipt({
      runId: taskId,
      capsuleId: 'bounded-research-runner',
      entries: auditChain,
      gateReceipt: { verdict: 'FAIL', reason: errMsg }
    });
    return {
      taskId,
      ingredientName: '',
      grade: request.grade,
      jurisdiction: request.jurisdiction,
      status: 'FAILED',
      attempts: 0,
      retriesUsed: 0,
      requiresHumanApproval: true,
      queryPlan: boundedPlan,
      sourceReferences: [],
      errors: [errMsg],
      auditChain,
      receipt,
      startedAt,
      finishedAt: new Date().toISOString()
    };
  }

  const execFn =
    options.executor ||
    ((req: ResearchRequest) => IngredientResearchService.researchMultiSource(req, options.apiKey));

  const errors: string[] = [];
  let attempts = 0;
  let retriesUsed = 0;
  let result: MultiSourceResearchResult | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    attempts = attempt + 1;
    try {
      const rawResult = await withTimeout(execFn(request), timeoutMs);
      const boundedSources: WebSearchResultSource[] = (rawResult.sourcesRetrieved || []).slice(0, maxSources);
      result = {
        ...rawResult,
        sourcesRetrieved: boundedSources,
        // External/web-researched records never bypass human supplier TDS/CoA verification
        requiresUserApproval:
          rawResult.researchId.startsWith('local-') && rawResult.confidence === 'EXACT_MATCH'
            ? false
            : true
      };

      auditChain = appendHashLinkedAuditEntry(auditChain, {
        runId: taskId,
        capsuleId: 'bounded-research-runner',
        lineage: 'attempt',
        kind: 'research_attempt_succeeded',
        effectClass: rawResult.researchId.startsWith('local-') ? 'SE0' : 'SE1',
        taskFamily: 'ingredient_research',
        payload: {
          task_id: taskId,
          ingredient_name: boundedPlan.ingredientName,
          source_count: boundedSources.length,
          source_ids: boundedSources.map((s) => s.sourceId),
          status: result.status,
          classification: result.evidenceClassification || 'UNVERIFIED',
          requires_human_approval: result.requiresUserApproval
        }
      });
      break;
    } catch (err: unknown) {
      const safeErr = redactSecretCanaries(String((err as any)?.message || err || 'Unknown research failure'));
      errors.push(safeErr);
      const transient = isTransientResearchError(err);

      auditChain = appendHashLinkedAuditEntry(auditChain, {
        runId: taskId,
        capsuleId: 'bounded-research-runner',
        lineage: 'attempt',
        kind: transient ? 'research_attempt_transient_error' : 'research_attempt_terminal_error',
        effectClass: 'SE0',
        taskFamily: 'ingredient_research',
        payload: {
          task_id: taskId,
          status: 'RETRY_WAIT',
          reason: safeErr.slice(0, 240)
        }
      });

      if (!transient || attempt === maxRetries) {
        break;
      }

      retriesUsed++;
      const delayMs = backoffBaseMs * Math.pow(2, attempt);
      await sleep(delayMs);
    }
  }

  const sourceReferences = (result?.sourcesRetrieved || []).map((src) => ({
    sourceId: src.sourceId,
    publisher: src.publisher,
    sourceType: src.sourceType,
    url: src.url,
    sdsVsCoaConfusion: IngredientResearchService.detectSdsVsCoaConfusion(src).confused
  }));

  const isLocalExact = Boolean(result && result.researchId.startsWith('local-') && result.confidence === 'EXACT_MATCH');
  const status: ResearchTaskExecutionRecord['status'] = !result
    ? 'FAILED'
    : isLocalExact
      ? 'COMPLETED_LOCAL'
      : result.status === 'INSUFFICIENT_EVIDENCE' || result.status === 'RESEARCH_UNAVAILABLE'
        ? 'BLOCKED_INSUFFICIENT_EVIDENCE'
        : 'COMPLETED_PENDING_HUMAN_REVIEW';

  const requiresHumanApproval = isLocalExact ? false : true;

  const receipt = buildExecutionReceipt({
    runId: taskId,
    capsuleId: 'bounded-research-runner',
    entries: auditChain,
    artifact: result ? toCanonicalSafeValue({ status, resultStatus: result.status, sourceReferences }) : { status, errors },
    gateReceipt: {
      verdict: status === 'FAILED' ? 'FAIL' : requiresHumanApproval ? 'PENDING_HUMAN_APPROVAL' : 'PASS',
      requiresHumanApproval
    }
  });

  return {
    taskId,
    ingredientName: boundedPlan.ingredientName,
    grade: boundedPlan.grade,
    jurisdiction: request.jurisdiction,
    status,
    attempts,
    retriesUsed,
    requiresHumanApproval,
    queryPlan: boundedPlan,
    sourceReferences,
    result,
    errors,
    auditChain,
    receipt,
    startedAt,
    finishedAt: new Date().toISOString()
  };
}
