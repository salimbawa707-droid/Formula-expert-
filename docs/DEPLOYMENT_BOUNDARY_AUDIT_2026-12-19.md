# Deployment Boundary Audit — 2026-12-19

## Scope and evidence

This audit reviewed the committed `server.ts`, `src/services/serverSecurity.ts`,
`src/utils/__tests__/serverSecurityAndTruthfulHealth.test.ts`,
`.env.example`, and `capacitor.config.json` on the repository main branch.
No production hosting configuration file or live deployment environment was
available in the repository inspection. Therefore the actual proxy chain,
instance count, public web origin, deployed environment variables, and installed
Android WebView origin remain **unverified**.

## Findings

### CORS

- The Express server mounts CORS only when `ALLOWED_ORIGINS` or `APP_URL` is
  non-empty.
- The middleware uses exact normalized origins, rejects unlisted browser
  origins, and does not combine wildcard origin with credentials.
- Production `APP_URL` can act as the sole exact origin when no explicit list
  is set; `ALLOWED_ORIGINS` takes precedence.
- The Android Capacitor config declares `androidScheme: https`, but that alone
  does not prove the runtime Origin header emitted by the installed app.
- No production origin list or live preflight test was available. Do not add
  guessed origins. Verify the deployed web origin and actual Android WebView
  Origin, then configure exact values.

### Reverse-proxy trust

- Previously, an empty `TRUST_PROXY` silently trusted one hop. That assumes a
  specific deployment topology which is not evidenced by repository config.
- A wrong hop count can cause client-IP spoofing or cause multiple clients to
  share a rate-limit bucket.
- The code now defaults to `false`, accepts explicit `true` as one hop,
  accepts bounded integer hop counts 1-10, and rejects unknown values.
- The client-IP helper no longer parses `X-Forwarded-For` itself; Express
  `req.ip` is authoritative under the configured trust policy, with socket
  address fallback.
- Deployment owners must set a hop count only after confirming every request
  follows that exact trusted proxy chain. If exposed directly, keep false.

### Rate limiting

- Limits are stored in a process-local in-memory map and are keyed by endpoint
  plus Express-derived client IP.
- This protects one process only. It is not a global quota across multiple
  processes, containers, regions, or serverless instances.
- No Redis/shared counter integration is present or justified without knowing
  the deployment topology. If multiple instances are used, add a shared atomic
  store before describing limits as global.
- Current response header `X-RateLimit-Scope: instance-memory-single-process`
  correctly describes this limitation.

## Required deployment verification

1. Identify the actual hosting platform and whether the service has one or
   multiple instances/replicas.
2. Record the complete trusted proxy hop chain and set `TRUST_PROXY` explicitly
   only when verified; otherwise leave it false.
3. Record the exact deployed browser origin and test CORS preflight from it.
4. Inspect the installed Android app's actual WebView Origin and add only that
   exact origin if cross-origin API calls require CORS.
5. If more than one server instance can serve traffic, implement and test a
   shared atomic rate-limit store; until then retain the single-process scope.

## Status

This is a source/configuration audit, not a live penetration test or deployment
verification. No live secrets, origins, proxy addresses, or hosting provider
were inferred. CORS remains fail-closed for unlisted origins. Rate limiting
remains instance-local. Phase 4B remains OPEN and Phase 5 remains LOCKED.
