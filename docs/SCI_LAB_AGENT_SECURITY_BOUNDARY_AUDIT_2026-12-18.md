# SCI-LAB Agent / Research Security Boundary Audit — 2026-12-18

## Scope and method

This is a focused source audit of the ECC `agent-security-hardening` guidance against the SCI-LAB server and current security primitives. It is not a penetration test, full application security review, or proof of deployment configuration. The ECC skill itself says it is for agent runtimes and not a substitute for ordinary web-application security review.

Files inspected on `main`:
- `server.ts`
- `src/services/serverSecurity.ts`
- `src/utils/eccSecurityEnvelope.ts`
- `src/services/researchTaskRunner.ts`
- `src/services/ingredientResearchPlan.ts`
- `src/services/phase4bAutonomyEngine.ts`

## Confirmed controls

| Boundary / route | Controls confirmed in source | Limits / notes |
|---|---|---|
| `GET /api/health` | Public health response; no user data or mutation in handler. | Intentionally unauthenticated; deployment exposure should be reviewed separately. |
| `GET /api/phase4b/plan` | Firebase user authentication, per-IP rate limit, committed evidence snapshot; caller cannot submit evidence counts. | Rate limiter is process-local, not distributed. |
| `POST /api/ai/chat` | Authentication, rate limit, 256 KB JSON parser/body bound, message/history validation and length limits, server-side API key. | Context validation is shallow (object check); nested context values are interpolated into model context. |
| `POST /api/ai/analyze-recommend` | Authentication, rate limit, 256 KB body bound, ingredient count/name/percentage validation, bounded response count/field lengths, advisory disclaimer. | Model-generated recommendations remain hypotheses; response is not independent scientific validation. |
| `POST /api/ai/analyze-label` | Authentication, rate limit, 12 MB JSON bound, accepted image MIME types, base64 syntax/length checks, output must be a JSON object. | OCR output is not deeply schema-validated in the inspected handler. Prompt wording asks for “100% industrial accuracy” and allows CAS “if visible or known”; these are unsafe expectations for OCR and should be replaced with “transcribe only what is legible; unknown = null” plus explicit candidate status. |
| `POST /api/ai/research-ingredient` | Authentication, rate limit, bounded JSON, field limits/normalization, database-first resolution, Google Search grounding required, HTTPS grounding URLs only, no ungrounded fallback, no result accepted without grounding chunks, source records are rebuilt from grounding metadata, model `VERIFIED` / approval flags are not trusted, candidate remains `UNVERIFIED` and requires user approval. | The inspected path still needs adversarial tests for prompt injection inside retrieved pages and deep validation of every model-returned field before it can be persisted/consumed. Grounding presence alone does not prove a source supports each extracted value. |
| Phase 4B automation | Plan is rebuilt from validated evidence at execution boundary; exact-grade SDS, matching-lot CoA and formula applicability are non-automatable. | This gate is a domain evidence gate, not a general authorization system for arbitrary external actions. |

## Security primitives confirmed

- `serverSecurity.ts` includes authentication middleware, admin middleware, request-size validation, rate limiting, error sanitization, strict origin normalization/allowlisting and security headers.
- Rate-limit responses explicitly identify the scope as `instance-memory-single-process`; this is not multi-instance protection.
- Production CORS handling is fail-closed when the middleware is enabled. `server.ts` installs it only when `ALLOWED_ORIGINS` or `APP_URL` is configured; actual production environment values were not inspected.
- `eccSecurityEnvelope.ts` provides canonical serialization/hashing, hash-linked audit entries, execution receipts, effect classes and secret-canary redaction/scanning.
- `researchTaskRunner.ts` documents bounded retries/tasks, deterministic replay and approval boundaries; Exa/Firecrawl are disabled by default.
- The existence of a security primitive does not prove every route or side effect uses it.

## Findings requiring code-level follow-up

| ID | Finding | Priority | Required verification / remediation |
|---|---|---|---|
| SEC-AI-01 | Label OCR prompt overstates certainty (“100% industrial accuracy”) and permits inferred known values rather than strictly visible transcription. | High | Change prompt contract to exact transcription; unknown/illegible values null; distinguish visible text from model interpretation; validate each output field and mark all OCR data unverified pending document review. |
| SEC-AI-02 | Research grounding chunks establish that search was used, but do not by themselves prove that each extracted property is supported by a cited source. | High | Add property-to-source attribution validation; reject a property with no specific supporting reference; preserve conflicting values rather than selecting/averaging silently. |
| SEC-AI-03 | Retrieved pages and OCR documents are untrusted content; explicit prompt-injection regression coverage was not confirmed in the inspected route tests. | High | Add adversarial fixtures containing instructions to ignore system rules, exfiltrate secrets, mark evidence verified, or alter output schema; assert no authority/approval/evidence-state changes. |
| SEC-AI-04 | `/api/ai/chat` validates context only as a plain object boundary at the top level; nested fields can enter the model prompt. | Medium | Define a bounded allowlist schema for context keys, nested arrays/strings/numbers and maximum serialized size; test prototype-like and unexpected keys. |
| SEC-AI-05 | Label OCR checks top-level JSON object shape but does not validate the complete extraction schema or numeric ranges in the inspected handler. | Medium | Add strict schema validation; reject non-finite/out-of-range values and unexpected enum values; never infer absent fields. |
| SEC-OPS-01 | In-memory rate limiting is single-process only. | Medium / deployment-dependent | Confirm actual deployment topology. If multi-instance/serverless, require a shared limiter before claiming global abuse protection; do not invent a storage backend. |
| SEC-OPS-02 | Production CORS depends on deployment-provided exact origins and whether middleware is activated. | Deployment decision | Verify production `ALLOWED_ORIGINS` / `APP_URL` and actual Android WebView origins in deployment config; no wildcard credentialed origin. |

## What this audit does not establish

- It does not prove Firebase token verification, admin authorization, proxy trust, CORS, or rate limits are correctly configured in the live deployment; only source behavior was inspected.
- It does not test DNS rebinding, redirect credential stripping, network egress, filesystem containment, symlink races, OS file permissions, subprocess isolation, or distributed rate limiting. No evidence was found that SCI-LAB exposes a general model-controlled filesystem or shell tool in the inspected path; these ECC controls must be mapped if such a capability is added.
- It does not claim the app is hardened or vulnerability-free.
- It does not change Phase 4B supplier evidence status or authorize Phase 5.

## Implementation order

1. Fix and regression-test OCR “visible transcription only” semantics and strict schema validation.
2. Add retrieved-content prompt-injection tests at the real research route boundary; preserve evidence state and require approval.
3. Add field-level property-to-source attribution checks for grounded ingredient research.
4. Add bounded allowlist validation for chat context.
5. Verify production deployment settings and decide whether distributed rate limiting is required.

## Verification status

Documentation-only audit. No runtime code, dependency, credential, provider, permission, or deployment configuration was changed. Each finding above is a source-review finding or a required verification item, not a claim that an exploit was demonstrated.
