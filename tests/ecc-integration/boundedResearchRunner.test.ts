import assert from 'node:assert/strict';
import {
  createDeclaredToolReplayer,
  getExternalResearchProviderStatuses,
  isTransientResearchError,
  MemoryFixtureStore,
  runBoundedResearchTask,
  ToolReplayError
} from '../../src/services/researchTaskRunner.ts';
import type { MultiSourceResearchResult } from '../../src/services/ingredientResearchService.ts';
import { verifyExecutionReceipt, verifyHashLinkedAuditChain } from '../../src/utils/eccSecurityEnvelope.ts';

async function runTests() {
  // 1. Disabled-by-default Exa / Firecrawl provider safety check
  const statuses = getExternalResearchProviderStatuses({});
  const exa = statuses.find((s) => s.provider === 'exa');
  const firecrawl = statuses.find((s) => s.provider === 'firecrawl');
  assert.equal(exa?.configured, false);
  assert.equal(exa?.enabled, false);
  assert.equal(firecrawl?.configured, false);
  assert.equal(firecrawl?.enabled, false);

  // 2. Transient-only retry classification
  assert.equal(isTransientResearchError({ status: 503, message: 'Service Unavailable' }), true);
  assert.equal(isTransientResearchError(new Error('Request timed out after 5000ms')), true);
  assert.equal(isTransientResearchError({ status: 401, message: 'Unauthorized' }), false);
  assert.equal(isTransientResearchError(new Error('INVALID_ARGUMENT: API key not valid')), false);

  // 3. Tool FixtureStore + Replayer (record -> replay -> tamper refusal -> SE3 refusal)
  const store = new MemoryFixtureStore();
  let sideCalls = 0;
  const tools = {
    lookupCatalog: {
      effectClass: 'SE0' as const,
      determinism: 'deterministic' as const,
      impl: (args: { name: string }) => {
        sideCalls++;
        return { matched: args.name, cas: '27176-87-0' };
      }
    },
    publishExternal: {
      effectClass: 'SE3' as const,
      determinism: 'nondeterministic' as const,
      impl: () => ({ published: true })
    }
  };

  const recorder = createDeclaredToolReplayer(tools, { mode: 'record', store, maxEffectClass: 'SE2' });
  const recorded = await recorder.invoke('lookupCatalog', { name: 'LABSA' });
  assert.equal(recorded.cas, '27176-87-0');
  assert.equal(sideCalls, 1);

  const replayer = createDeclaredToolReplayer(tools, { mode: 'replay', store, maxEffectClass: 'SE2' });
  const replayed = await replayer.invoke('lookupCatalog', { name: 'LABSA' });
  assert.equal(replayed.cas, '27176-87-0');
  assert.equal(sideCalls, 1, 'Replay must serve recorded fixture without re-invoking impl');

  await assert.rejects(
    () => replayer.invoke('publishExternal', {}),
    (err: unknown) => err instanceof ToolReplayError && err.code === 'tool.effect_denied'
  );
  await assert.rejects(
    () => replayer.invoke('lookupCatalog', { name: 'SLES' }),
    (err: unknown) => err instanceof ToolReplayError && err.code === 'tool.fixture_missing'
  );

  const fixKey = store.key('lookupCatalog', { name: 'LABSA' });
  const existing = store.get('lookupCatalog', { name: 'LABSA' });
  store.putRawCorruptForTest(fixKey, { ...existing, response: { matched: 'TAMPERED' } });
  await assert.rejects(
    () => replayer.invoke('lookupCatalog', { name: 'LABSA' }),
    (err: unknown) => err instanceof ToolReplayError && err.code === 'tool.fixture_mismatch'
  );

  // 4. Bounded retry succeeds on transient failure & enforces human approval gate on external sources
  let transientCount = 0;
  const retryTask = await runBoundedResearchTask(
    { ingredientName: 'Novel Bio-Surfactant X1', grade: 'Grade A', properties: ['activeMatter'], jurisdiction: 'EU' },
    {
      maxRetries: 2,
      maxSources: 2,
      backoffBaseMs: 5,
      executor: async () => {
        transientCount++;
        if (transientCount === 1) {
          throw Object.assign(new Error('Gateway Timeout'), { status: 504 });
        }
        const fakeResult: MultiSourceResearchResult = {
          researchId: 'res-ms-novel',
          query: 'Novel Bio-Surfactant X1',
          ingredientName: 'Novel Bio-Surfactant X1',
          resolvedName: 'Novel Bio-Surfactant X1',
          confidence: 'HIGH_CONFIDENCE_MATCH',
          status: 'SUCCESS',
          sourcesRetrieved: [
            {
              sourceId: 's1', url: 'https://mfr.example/s1', domain: 'mfr.example', title: 'TDS 1', publisher: 'Mfr',
              sourceType: 'MANUFACTURER_TDS', retrievedAt: '2026-10-01T00:00:00Z', extractedParameters: {}, rawContent: 'text'
            },
            {
              sourceId: 's2', url: 'https://mfr2.example/s2', domain: 'mfr2.example', title: 'TDS 2', publisher: 'Mfr2',
              sourceType: 'SUPPLIER_TDS', retrievedAt: '2026-10-01T00:00:00Z', extractedParameters: {}, rawContent: 'text'
            },
            {
              sourceId: 's3', url: 'https://mfr3.example/s3', domain: 'mfr3.example', title: 'TDS 3', publisher: 'Mfr3',
              sourceType: 'TECHNICAL_REFERENCE', retrievedAt: '2026-10-01T00:00:00Z', extractedParameters: {}, rawContent: 'text'
            }
          ],
          propertiesExtracted: { activeMatter: 50 },
          comparisonReport: [],
          requiresUserApproval: false // Must be overridden fail-closed to true for non-local web evidence
        };
        return fakeResult;
      }
    }
  );

  assert.equal(retryTask.attempts, 2);
  assert.equal(retryTask.retriesUsed, 1);
  assert.equal(retryTask.status, 'COMPLETED_PENDING_HUMAN_REVIEW');
  assert.equal(retryTask.requiresHumanApproval, true, 'External research must NEVER auto-verify without human approval');
  assert.equal(retryTask.sourceReferences.length, 2, 'Source references must obey maxSources=2 bound');
  assert.equal(verifyHashLinkedAuditChain(retryTask.auditChain).ok, true);
  assert.equal(verifyExecutionReceipt(retryTask.receipt, retryTask.auditChain).ok, true);

  // 5. Permanent/non-transient failure must NOT retry
  let permCount = 0;
  const permTask = await runBoundedResearchTask(
    { ingredientName: 'Novel Chem Y' },
    {
      maxRetries: 3,
      backoffBaseMs: 5,
      executor: async () => {
        permCount++;
        throw Object.assign(new Error('Unauthorized token ghp_1234567890abcdefghij1234567890abcd'), { status: 401 });
      }
    }
  );
  assert.equal(permCount, 1, '401 permanent failure must not retry');
  assert.equal(permTask.retriesUsed, 0);
  assert.equal(permTask.status, 'FAILED');
  assert.ok(!permTask.errors[0].includes('ghp_1234567890'), 'Task errors must redact secret canaries');

  console.log('ECC Bounded Research Runner & Tool Replay tests: PASS');
}

void runTests();
