# ECC to SCI-LAB / Formula Expert Integration Map

## 1. Existing SCI-LAB Capabilities Inventory (No Duplication)

| Scientific / Security Domain | Authoritative SCI-LAB Location(s) | Already Covered | Concrete Gaps Identified During Audit |
|---|---|---|---|
| **Ingredient Identity & Aliases** | `src/data/universalIngredientLibrary.ts`, `src/data/ingredientFunctionalRouting.ts`, `IngredientResearchService.resolveIdentity` | Exact ID/CAS/INCI/alias resolution, ambiguous-grade fail-closed blocking, database-first routing | Missing structured multi-property + jurisdiction decomposition in query planning |
| **Multi-Source Web Research** | `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchController.ts`, `src/services/ingredientResearchBridge.ts`, `src/services/formulaIngredientResearchPipeline.ts` | Cross-domain deduplication, active-matter metrology checks, conflict refusal without midpoint averaging | Cache key omitted `properties`/`jurisdiction`; sanitizer missed `[INST]`/`<|system|>`/markdown-exfil; non-`activeMatter` property records lacked uniform unit/method/basis/date checks; no unified 7-state evidence classification; plain unhashed `research_audit_logs` |
| **Server API & Security** | `server.ts`, `src/services/serverSecurity.ts`, `scripts/verify-correction-static.mjs` | Firebase/Supabase Bearer auth, per-route rate limits, payload size limits, strict CORS, unverified AI provenance lock | `sanitizeErrorMessage` only redacted Google `AIza...` keys, missing AWS/OpenAI/GitHub/Slack/Bearer/JWT/private-key canaries |
| **AI Scientific Validation Policy** | `src/utils/aiScientificValidationPolicy.ts`, `docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md` | Non-compensatory caps (60/70), mass/charge/unit gates, supplier-lot COA completeness checks | No automated multi-case adversarial eval harness testing the 10 AI scientific failure modes |
| **Evidence & Provenance Engines** | `src/utils/provenanceEngine.ts`, `src/data/commercialEvidenceProtocol.ts`, `src/data/masterIngredientSupplierEvidenceGate.ts`, `src/utils/vault/evidenceVaultIntegrityValidator.ts`, `src/utils/closedLoopRAndD/*` | 9-dimension provenance, formula fingerprinting, commercial evidence gates, vault integrity validation | No canonical hash-linked audit receipt envelope bridging AI research tasks & eval runs |
| **Local Persistence** | `src/db/database.ts` (`DetergentDatabase` Dexie v3) | `researchedIngredients`, `documents`, `userSettings`, `formulas` | `ResearchedIngredientRecord` lacked `requestedProperties`, `jurisdiction`, `queryPlan`, `comparisonReport`, `auditReceiptHash` |
| **Deterministic Formula & Chemistry Engines** | `src/utils/{activeMatterEngine,hlbEngine,densityEngine,liquidNvrEngine,chelationEngine,compatibilityEngine,scientificDecisionEngine,scientificQualityGateEngine,orchestrator/formulaScientificOrchestrator}.ts`, `src/domain/ph/*` | Equilibrium pH (`PHEngineV2`), bounded neutralization intervals, active matter, HLB, chelation, compatibility, quality gate | Preserved untouched as authoritative deterministic engines; covered as regression targets in the eval harness |

---

## 2. ECC Component -> SCI-LAB Integration Table

| ECC Component | Target SCI-LAB Location | Integration Method | Runtime Dependencies | Verification Tests |
|---|---|---|---|---|
| `eval-harness/canonical.js` | `src/utils/eccSecurityEnvelope.ts` | Adapted into TypeScript with pure-TS UTF-8 SHA-256 (`TextEncoder`) + sorted canonical JSON | Zero new packages (browser + Node safe) | `tests/ecc-integration/eccSecurityEnvelope.test.ts` |
| `eval-harness/envelope.js` | `src/utils/eccSecurityEnvelope.ts`, `src/services/serverSecurity.ts` | `SE0`–`SE4` effect classes, payload redaction, `SECRET_CANARIES` scanning & redaction wired into `sanitizeErrorMessage` | Zero new packages | `tests/ecc-integration/eccSecurityEnvelope.test.ts` |
| `eval-harness/capsule.js` + `receipt.js` | `src/utils/eccSecurityEnvelope.ts`, `src/services/ingredientResearchService.ts`, `src/services/researchTaskRunner.ts` | Hash-linked append-only audit chain & verifiable execution receipts (`research_audit_logs`, task receipts, eval receipts) | Zero new packages | `tests/ecc-integration/eccSecurityEnvelope.test.ts`, `tests/ecc-integration/boundedResearchRunner.test.ts` |
| `skills/deep-research/SKILL.md` | `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchBridge.ts`, `src/db/database.ts`, `server.ts` | Property/jurisdiction/grade query decomposition, hardened prompt-injection sanitizer, data-as-data framing, SDS-vs-CoA confusion guard, 7-tier evidence classification | Existing `@google/genai` (only when configured) | `tests/ecc-integration/researchQualityAndEvidence.test.ts` |
| `eval-harness/replay.js` + bounded task execution | `src/services/researchTaskRunner.ts` | Bounded sub-queries/sources/retries, transient-only backoff, `MemoryFixtureStore`, `args_hash`/`response_hash` verification, `SE0`–`SE2` replay cap, mandatory `requiresHumanApproval: true` | Zero new packages | `tests/ecc-integration/boundedResearchRunner.test.ts` |
| `skills/exa-search/SKILL.md` | `src/services/researchTaskRunner.ts` | Explicit disabled-by-default external provider status (`EXA_NOT_CONFIGURED`, `FIRECRAWL_NOT_CONFIGURED`) | None | `tests/ecc-integration/boundedResearchRunner.test.ts` |
| `skills/eval-harness/SKILL.md` + `docs/architecture/eval-harness-frameworks.md` + static tripwires from `gate.js` | `src/utils/scientificAiEvalHarness.ts` | Deterministic chemistry/integrity graders across 10 adversarial categories, `pass@k`/`pass^k`, reward-hack tripwire detection, canonical eval receipt | Existing SCI-LAB engines + `eccSecurityEnvelope.ts` | `tests/ecc-integration/scientificAiEvalHarness.test.ts`, `tests/ecc-integration/run-all.ts` |

---

## 3. Staged Implementation Plan

- **Batch 1 (Security & Canonical Audit Foundation)**: `src/utils/eccSecurityEnvelope.ts` + `src/services/serverSecurity.ts` + `tests/ecc-integration/eccSecurityEnvelope.test.ts`.
- **Batch 2 (Research Quality & Evidence Classification)**: `src/services/ingredientResearchService.ts` + `src/services/ingredientResearchBridge.ts` + `src/db/database.ts` + `server.ts` + `tests/ecc-integration/researchQualityAndEvidence.test.ts`.
- **Batch 3 (Bounded Research Task Runner & Deterministic Replay)**: `src/services/researchTaskRunner.ts` + `tests/ecc-integration/boundedResearchRunner.test.ts`.
- **Batch 4 (Scientific AI Evaluation Harness & Suite Integration)**: `src/utils/scientificAiEvalHarness.ts` + `tests/ecc-integration/scientificAiEvalHarness.test.ts` + `tests/ecc-integration/run-all.ts` + `package.json` (`test:ecc`).
