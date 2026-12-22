# SCI-LAB Agent / Research Security Boundary Reconciliation — 2026-12-22

## Scope and review standard

This is a focused source reconciliation against `main` after merge commit
`331f3f0729a9dbb07e65df3f5084e4546ddcc774`. It updates stale findings in the
2026-12-18/19 security audit; it is not a penetration test, complete application
security review, or verification of live deployment settings.

Files rechecked:
- `server.ts`
- `src/services/aiChatContextContract.ts`
- `src/services/aiChatContextContract.test.ts`
- `src/services/ingredientResearchEvidence.ts`
- `src/services/ingredientResearchEvidence.test.ts`
- `src/services/ingredientResearchPlan.ts`
- `src/services/serverSecurity.ts`
- `src/services/researchTaskRunner.ts`
- `src/services/paperAppraisalContract.ts`
- `src/services/paperAppraisalResearchSidecar.ts`
- `src/utils/eccSecurityEnvelope.ts`

## Reconciled findings

| ID | Boundary | Current disposition | Evidence / remaining limitation |
|---|---|---|---|
| SEC-AI-01 | Label OCR certainty and inference | **Addressed in code; document review remains required.** | Strict extraction schema and null-for-unknown behavior remain. Schema validation cannot prove transcription fidelity to the source image. |
| SEC-AI-02 | Property-to-source attribution | **Addressed as an attribution gate, not source-truth verification.** | `auditIngredientPropertyEvidence` requires an exact HTTPS URL from grounding metadata and a bounded excerpt; unsupported values are withheld. URL/excerpt association does not prove that the page actually supports the value. |
| SEC-AI-03 | Retrieved-content prompt injection / forged research status | **Partially addressed.** | The live `POST /api/ai/research-ingredient` route treats retrieved content as untrusted, maps HTTPS grounding chunks, and passes the parsed candidate through `finalizeIngredientResearchCandidate`. Deterministic tests assert hostile excerpt text cannot change status, provenance, approval, or raw evidence output. A full HTTP-route adversarial test with provider-shaped hostile fixtures is still desirable. |
| SEC-AI-04 | AI chat context allowlisting | **Addressed in code and regression tests; deployment behavior still requires runtime verification.** | The live `POST /api/ai/chat` route calls `prepareAiChatRequest` before constructing model contents. The contract rejects unknown top-level/history/context keys, inherited/prototype-like records, oversized arrays/strings, invalid numeric ranges, and unsupported nested fields. `aiChatContextContract.test.ts` exercises accepted and adversarial request bodies. The earlier audit's claim that nested context was not allow-listed is stale and should not remain open. |
| SEC-AI-05 | OCR extraction schema | **Addressed in code; source-image fidelity remains unverified.** | Unknown keys and out-of-range values are rejected; absent values remain unknown. |
| SEC-OPS-01 | Rate limiting | **Deployment-dependent / open.** | Source implementation identifies an in-memory, single-process scope. Multi-instance/serverless deployment needs shared rate limiting before global protection can be claimed. |
| SEC-OPS-02 | CORS and trusted proxy configuration | **Deployment verification open.** | Source requires explicit origin configuration and a deliberate trusted-proxy hop count. Actual production `ALLOWED_ORIGINS`, `APP_URL`, `TRUST_PROXY`, and installed Android WebView origin were not available for this source-only review. |

## Additional research-quality reconciliation

The earlier ECC archive audit described paper appraisal as not implemented as a dedicated SCI-LAB workflow. That statement is now stale: `paperAppraisalContract.ts` defines bounded appraisal dimensions, evidence references, gaps, rights status, and a weighted method-quality screen; `paperAppraisalResearchSidecar.ts` keeps appraisal separate from ingredient properties and calculation readiness.

The sidecar explicitly discloses that source identity/content, ingredient properties, supplier grade, calculation readiness, and laboratory validation are not verified by the appraisal. Its score is a method-quality screen only, not paper authenticity, efficacy, safety, formula performance, or laboratory proximity.

This does not establish a complete systematic literature-review workflow. Reproducible search logs, independent source-content review, source-rights clearance, conflict resolution, and study-level dataset leakage controls remain separate work.

## Controls confirmed in source

- `GET /api/phase4b/plan` uses authentication, rate limiting, and committed evidence snapshots; callers cannot submit their own evidence counts.
- Phase 4B automation rebuilds its plan at execution time. Exact-grade SDS, matching-lot CoA, and named-formula applicability remain non-automatable evidence requirements.
- Research candidates remain unverified and require human approval. AI attribution metadata does not become a supplier assay or laboratory observation.
- External Exa/Firecrawl providers remain disabled by default unless a separately reviewed adapter is implemented and explicitly enabled.
- Deterministic test suites and CI establish software behavior only; they do not establish chemical identity, supplier-grade equivalence, finished-formula performance, stability, safety, regulatory compliance, or laboratory validation.

## Prioritized remaining work

1. Add a full HTTP-route adversarial test for `POST /api/ai/research-ingredient`, using provider-shaped grounding chunks and hostile retrieved-content fixtures. Assert that forged model status, provenance, approval flags, and unsupported property values cannot be promoted.
2. Verify production CORS origins, Android WebView origin, trusted proxy topology, and deployment rate-limit scope from actual deployment configuration.
3. Build a reproducible systematic literature-review workflow: query/date/provider log, source hierarchy, methods/results/limitations appraisal, rights disposition, conflicting-source handling, and explicit human-review status.
4. Continue Phase 4B supplier-document and dataset-lineage work from actual source records. Software automation must not fabricate missing supplier documents, lot assays, permissions, or physical measurements.

## Phase status and explicit limitations

- Phase 4B remains **OPEN**.
- Phase 5 remains **LOCKED**.
- No supplier SDS, matching-lot CoA, assay, or physical laboratory result is created or upgraded by this audit.
- No penetration test, complete hardening claim, vulnerability-free claim, or live deployment verification is made.
