/**
 * Real HTTP integration test for POST /api/ai/research-ingredient.
 *
 * Starts the production Express app on an ephemeral loopback port and exercises
 * the real authentication, rate-limit, JSON parser, payload-size and route chain.
 * The test-only Firebase issuer is accepted only by serverSecurity in genuine
 * test processes. Gemini is deliberately unconfigured, so no external AI call is made.
 */
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.FORMULA_EXPERT_SKIP_LISTEN = 'true';
process.env.GEMINI_API_KEY = '';

const { app } = await import('../../server.ts');

function makeTestToken(overrides: Record<string, unknown> = {}): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iss: 'https://securetoken.google.com/test-project',
    sub: 'ingredient-research-http-integration-user',
    user_id: 'ingredient-research-http-integration-user',
    exp: Math.floor(Date.now() / 1000) + 300,
    ...overrides
  })).toString('base64url');
  // The signature is intentionally synthetic; serverSecurity accepts this issuer
  // only when isGenuineTestEnvironment() is true and NODE_ENV is not production.
  return `${header}.${payload}.integration-test-signature`;
}

const validToken = makeTestToken();
const expiredToken = makeTestToken({ exp: Math.floor(Date.now() / 1000) - 60 });
const server = app.listen(0, '127.0.0.1');

try {
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const address = server.address();
  assert.ok(address && typeof address !== 'string', 'Express test server must bind an ephemeral TCP port');
  const endpoint = `http://127.0.0.1:${address.port}/api/ai/research-ingredient`;

  async function post(rawBody: string, token?: string): Promise<Response> {
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {})
      },
      body: rawBody
    });
  }

  const unauthenticated = await post(JSON.stringify({ nameOrAlias: 'Unlisted integration surfactant' }));
  assert.equal(unauthenticated.status, 401, 'requests without bearer credentials must be rejected');

  const malformedToken = await post('{}', 'not-a-jwt');
  assert.equal(malformedToken.status, 401, 'malformed bearer tokens must be rejected');

  const expired = await post('{}', expiredToken);
  assert.equal(expired.status, 401, 'expired bearer tokens must be rejected');

  const malformedJson = await post('{', validToken);
  assert.equal(malformedJson.status, 400, 'authenticated malformed JSON must receive a JSON parser error');
  assert.match((await malformedJson.json()).error, /valid JSON/i);
  assert.equal(malformedJson.headers.get('x-ratelimit-scope'), 'instance-memory-single-process');

  const oversized = await post(JSON.stringify({ nameOrAlias: 'x', padding: 'x'.repeat(270 * 1024) }), validToken);
  assert.equal(oversized.status, 413, 'authenticated oversized JSON must be rejected before route execution');

  const missingName = await post('{}', validToken);
  assert.equal(missingName.status, 400, 'authenticated requests must satisfy route input validation');
  assert.match((await missingName.json()).error, /nameOrAlias/i);

  const noGemini = await post(JSON.stringify({
    nameOrAlias: 'Unlisted integration-only surfactant ZQ-HTTP-BOUNDARY-94731',
    grade: 'test grade',
    jurisdiction: 'India'
  }), validToken);
  assert.equal(noGemini.status, 503, 'valid authenticated request must reach the route and fail closed when Gemini is unconfigured');
  assert.equal((await noGemini.json()).status, 'GEMINI_NOT_CONFIGURED');

  // The authenticated requests above consumed four of the ten per-minute slots:
  // malformed JSON, oversized JSON, missing field, and unconfigured Gemini.
  for (let index = 0; index < 6; index++) {
    const response = await post('{}', validToken);
    assert.equal(response.status, 400, `authenticated request ${index + 5} should remain below the rate limit`);
  }
  const rateLimited = await post('{}', validToken);
  assert.equal(rateLimited.status, 429, 'the eleventh authenticated request must be rate limited');
  assert.ok(Number(rateLimited.headers.get('retry-after')) >= 1, 'rate limit response must include Retry-After');

  console.log('ingredientResearchHttpIntegration.test: live Express HTTP, auth, parser, payload and rate-limit checks passed.');
} finally {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
}
