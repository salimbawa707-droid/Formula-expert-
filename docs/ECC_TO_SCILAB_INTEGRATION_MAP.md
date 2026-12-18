# ECC to SCI-LAB / Formula Expert Integration Map

Reconciled against PR #148 (`audit/phase4b-batch9-micg098-100`) and complementary to:
- `docs/ECC_ZIP_EXTRACTION_AND_INTEGRATION_MAP.md`
- `docs/PHASE4B_ECC_RESEARCH_WORKFLOW.md`
- `docs/PHASE4B_BOUNDED_AUTONOMY_ENGINE.md`

## 1. Existing SCI-LAB Capabilities Inventory (No Duplication)

| Scientific / Security Domain | Authoritative SCI-LAB Location(s) | Already Covered in Repo / PR #148 | Enhancements Reconciled in This Integration |
|---|---|---|---|
| **Ingredient Identity, Routing & Phase 4B Batches** | `src/data/universalIngredientLibrary.ts`, `src/data/ingredientFunctionalRouting.ts`, `src/data/masterIngredientIdentityCoverage.ts`, `src/data/masterIngredientSupplierEvidenceGate.ts`, `src/data/masterIngredientDocumentEvidenceBatches.ts`, `src/services/phase4bAutonomyEngine.ts`, `src/services/phase4bEvidenceSnapshot.ts` | Exact ID/CAS/INCI crosswalk, Batches 1–18, 430-ingredient SDS/CoA batch queue, authenticated `GET /api/phase4b/plan` | Preserved intact; Batch 18 CMC CSV note & report summary wording aligned without weakening assertions; `src/types.ts` fixed for Node ESM (`./domain/productTaxonomy.ts`). |
| **Research Query Planning** | `src/services/ingredientResearchPlan.ts`, `src/services/ingredientResearchPlan.test.ts` | PR #148 `buildIngredientResearchPlan`, `serializeIngredientResearchRequest`, `INGREDIENT_RESEARCH_SYSTEM_INSTRUCTION` | Unified in place (no duplicate `researchQueryPlanner.ts`): added `buildResearchCacheKey` (normalized name/grade/sorted properties/jurisdiction) & `buildStructuredResearchPlan` (`subQuestions`, `queries`, `cacheKey`). |
| **Multi-Source Web Research & Bridge** | `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchBridge.ts`, `src/services/formulaIngredientResearchPipeline.ts`, `src/db/database.ts` | Cross-domain deduplication, active-matter metrology checks, non-averaging conflict checks | Added 7-tier `ScientificEvidenceClassification`, `SourceHierarchyTier`, `detectSdsVsCoaConfusion`, `validatePropertyEvidenceRecord`, `detectPromptInjectionPatterns`, `serializeUntrustedSourcesAsData`, property/jurisdiction cache scoping, and `research_audit_chain` hash links. |
| **Server API & Security** | `server.ts`, `src/services/serverSecurity.ts`, `scripts/verify-correction-static.mjs` | Firebase/Supabase Bearer auth, per-route rate limits, payload limits, CORS allowlist, `/api/phase4b/plan`, `/api/ai/research-ingredient` | Wired `redactSecretCanaries` into `sanitizeErrorMessage`; wired `serializeIngredientResearchRequest`, `INGREDIENT_RESEARCH_SYSTEM_INSTRUCTION`, `buildStructuredResearchPlan`, and `auditReceiptHash` into `/api/ai/research-ingredient`. |
| **Bounded Task Runner & Replay** | `src/services/researchTaskRunner.ts` | N/A | Standalone tested orchestration/replay utility: `MemoryFixtureStore`, `createDeclaredToolReplayer` (`SE0`–`SE2`), `runBoundedResearchTask` (transient-only retry + receipt), and disabled-by-default `getExternalResearchProviderStatuses` (`exa`/`firecrawl`). |
| **AI Evaluation Harness** | `src/utils/scientificAiEvalHarness.ts`, `src/utils/aiScientificValidationPolicy.ts` | 14 policy gate checks (`test:ai-policy`) | Offline deterministic evaluation suite (`test:ecc`) covering all 10 failure-mode categories, `isValidCasChecksum`, `detectRewardHacks`, `passAtK`/`passPowK`, and fail-closed `refuseUnisolatedSubprocessEval`. |

---

## 2. ECC Component -> SCI-LAB Integration Table

| ECC Component | Target SCI-LAB Location | Production Call Sites vs Library/Test Status | Verification Tests |
|---|---|---|---|
| `eval-harness/canonical.js` | `src/utils/eccSecurityEnvelope.ts` | **Wired**: imported by `server.ts`, `ingredientResearchService.ts`, `researchTaskRunner.ts`, `scientificAiEvalHarness.ts` | `tests/ecc-integration/eccSecurityEnvelope.test.ts` |
| `eval-harness/envelope.js` | `src/utils/eccSecurityEnvelope.ts`, `src/services/serverSecurity.ts` | **Wired**: `redactSecretCanaries` called on every Express error path via `sanitizeErrorMessage` and on web snippets in `IngredientResearchService.sanitizeWebContent` | `tests/ecc-integration/eccSecurityEnvelope.test.ts`, `researchQualityAndEvidence.test.ts` |
| `eval-harness/capsule.js` + `receipt.js` | `src/utils/eccSecurityEnvelope.ts`, `src/services/ingredientResearchService.ts`, `server.ts` | **Wired**: `appendHashLinkedAuditEntry` (`research_audit_chain`) in `applyVerifiedData`; `auditReceiptHash` emitted by `researchMultiSource` and `POST /api/ai/research-ingredient` | `eccSecurityEnvelope.test.ts`, `researchQualityAndEvidence.test.ts` |
| `skills/deep-research/SKILL.md` | `src/services/ingredientResearchPlan.ts`, `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchBridge.ts`, `src/db/database.ts`, `server.ts` | **Wired**: active in `IngredientResearchService.planQueries`, `researchMultiSource`, `IngredientResearchBridge.resolveForFormula`, and `POST /api/ai/research-ingredient` | `src/services/ingredientResearchPlan.test.ts`, `tests/ecc-integration/researchQualityAndEvidence.test.ts`, `src/services/ingredientResearchRouting.test.ts` |
| `eval-harness/replay.js` + bounded runner | `src/services/researchTaskRunner.ts` | **Library + Test Suite**: wired to `IngredientResearchService` & `ingredientResearchPlan.ts`; not replacing the synchronous `/api/ai/research-ingredient` Express endpoint | `tests/ecc-integration/boundedResearchRunner.test.ts` |
| `skills/exa-search/SKILL.md` | `src/services/researchTaskRunner.ts` | **Disabled-by-default**: `getExternalResearchProviderStatuses` explicitly reports `exa`/`firecrawl` `configured: false, enabled: false` | `tests/ecc-integration/boundedResearchRunner.test.ts` |
| `skills/eval-harness/SKILL.md` + `gate.js` | `src/utils/scientificAiEvalHarness.ts` | **Standalone Offline Test Suite**: exercises real SCI-LAB engines; OS subprocess runner blocked fail-closed (`gate.isolation_required`) | `tests/ecc-integration/scientificAiEvalHarness.test.ts`, `tests/ecc-integration/run-all.ts` |
