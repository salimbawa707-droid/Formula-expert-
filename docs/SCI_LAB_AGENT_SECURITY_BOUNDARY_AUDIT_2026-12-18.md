# SCI-LAB Agent / Research Security Boundary Audit — refreshed 2026-12-19

## Scope and method

Focused source re-audit of the SCI-LAB AI/research trust boundaries after security fixes merged in PRs #154, #155 and #156. This is not a penetration test, complete application security review, or proof of live deployment configuration.

Files inspected on current `main` include:
- `server.ts`
- `src/services/labelOcrContract.ts`
- `src/services/ingredientResearchEvidence.ts`
- `src/services/ingredientResearchPlan.ts`
- `src/services/serverSecurity.ts`
- `src/utils/eccSecurityEnvelope.ts`
- `src/services/researchTaskRunner.ts`
- `src/services/phase4bAutonomyEngine.ts`

## Findings and current disposition

| ID | Boundary | Current source evidence | Disposition |
|---|---|---|---|
| SEC-AI-01 | Label OCR certainty and inference | PR #154 replaced the overclaiming prompt with visible-text-only extraction, unknown/illegible = null, strict allow-listed schema/ranges, and explicit unverified-transcription status. Client fallback heuristics that fabricated chemical values were removed. | **Addressed in code; transcription accuracy still requires document review.** Schema validation cannot prove the model read the image correctly. |
| SEC-AI-02 | Property-to-source attribution | PR #155 requires each populated research parameter to carry a bounded excerpt and an exact HTTPS URL present in grounding metadata; otherwise the value is withheld/null. | **Addressed as an attribution gate, not source-truth verification.** Matching URL/excerpt do not prove the page supports the value or that the excerpt is authentic. |
| SEC-AI-03 | Retrieved-content prompt injection / forged status | Research prompt treats retrieved content as untrusted. PR #156 routes the actual research response through `finalizeIngredientResearchCandidate`, overwriting model status, approval, evidence classification and provenance; a regression fixture includes hostile instruction text and forged verified fields. | **Partially addressed.** Deterministic response-boundary tests exist; a full live-route adversarial test against provider-returned hostile content remains desirable. |
| SEC-AI-04 | Chat context allowlisting | `POST /api/ai/chat` bounds request size, message and history, and checks that context is a plain object. It then interpolates selected fields and serializes `context.ingredients`; nested keys, item counts and nested value shapes are not validated by a strict allow-list schema. | **Open — medium priority.** Add bounded schema validation for allowed keys, nested ingredient records, array sizes, string lengths and serialized context size. Reject unexpected/prototype-like keys. |
| SEC-AI-05 | OCR extraction schema | PR #154 added `validateLabelOcrExtraction`: unknown keys rejected; bounded strings; finite assay/density/pH; enumerated role; bounded hazard list; missing values stay null. | **Addressed in code; source-image fidelity remains unverified.** |
| SEC-OPS-01 | Rate limiting | Rate-limit implementation identifies its scope as `instance-memory-single-process`. | **Deployment-dependent.** Confirm topology. If multiple instances/serverless, a shared limiter is required before claiming global protection. |
| SEC-OPS-02 | CORS configuration | `server.ts` installs CORS only when `ALLOWED_ORIGINS` or `APP_URL` is configured; source comments require exact web and Android WebView origins. | **Deployment verification open.** Live environment values and installed WebView origin were not inspected. |

## Other confirmed controls

- `GET /api/phase4b/plan` uses authentication, rate limiting and a committed evidence snapshot; callers cannot submit their own evidence counts.
- Phase 4B automation rebuilds its plan from evidence state at the execution boundary. Exact-grade SDS, matching-lot CoA and formula applicability remain non-automatable evidence requirements.
- Research candidates are returned as `NEEDS_VERIFICATION`, require user approval and do not accept model-asserted `VERIFIED` / `LAB_VERIFIED` flags.
- Security primitives include request-size checks, authentication middleware, security headers, origin normalization/allowlisting, canonical hashing and audit-envelope utilities. Their existence does not prove every route or side effect uses every primitive.
- `GET /api/health` is intentionally public and exposes service health/configuration status only; deployment exposure should be reviewed separately.

## Android instrumentation note

The earlier PR #153 CI attempt failed in `DocumentRegisterWebViewPersistenceTest` with a JavaScript evaluation timeout after emulator/ADB startup diagnostics. The same Android instrumentation job passed on the exact PR #156 head during the later security-gate run. This is evidence that the test can pass in CI, not proof that the earlier failure was exclusively environmental or that the test is never flaky. No timeout was increased merely to hide the failure.

## Required remaining work

1. Add strict allow-list validation for `/api/ai/chat` context, including nested ingredient objects and bounded serialization.
2. Add a full route-level adversarial research test using hostile retrieved-content fixtures, while asserting no status, provenance, approval or evidence-state escalation.
3. Verify production `ALLOWED_ORIGINS`, `APP_URL`, trusted proxy configuration and actual Android WebView origin from deployment configuration.
4. Decide whether the deployed topology requires distributed rate limiting; do not claim cross-instance protection from the in-memory limiter.

## Explicit limitations

- This document does not claim a penetration test, complete hardening, vulnerability-free status, or live deployment verification.
- Attribution metadata is not proof of source correctness or laboratory measurement.
- No supplier SDS, matching-lot CoA, assay or physical laboratory result is created or upgraded by these software controls.
- Phase 4B remains OPEN. Phase 5 remains LOCKED pending its independent evidence and lab sign-off requirements.
