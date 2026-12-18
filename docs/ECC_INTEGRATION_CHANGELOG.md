# ECC Integration Changelog

Tracks every reconciled PR #148 update, CI repair, adapted ECC module, and verified execution run for Formula Expert / SCI-LAB.

## GitHub PR #148 Reconciliation (`audit/phase4b-batch9-micg098-100` @ `84d609cf31b8d49869b0ce1a5a550baaf37a7d45`)
- Reconciled local workspace against PR #148 without overwriting PR #148's Phase 4B Batches 9–18, `src/services/ingredientResearchPlan.ts`, `src/services/phase4bAutonomyEngine.ts`, `src/services/phase4bEvidenceSnapshot.ts`, or `docs/PHASE4B_*` / `docs/ECC_ZIP_EXTRACTION_AND_INTEGRATION_MAP.md`.
- Removed redundant local `src/services/researchQueryPlanner.ts` and unified `buildResearchCacheKey` and `buildStructuredResearchPlan` directly into PR #148's `src/services/ingredientResearchPlan.ts` (also updating its first query to include `technical data sheet TDS` so both `ingredientResearchPlan.test.ts` and `P1-8` `plannedQueries[0].includes('TDS')` pass cleanly).
- Restored PR #148's authenticated `GET /api/phase4b/plan` endpoint (`buildPhase4BPlan`, `getCurrentPhase4BEvidenceSnapshot`) in `server.ts` alongside ECC request serialization (`serializeIngredientResearchRequest`), `INGREDIENT_RESEARCH_SYSTEM_INSTRUCTION`, and `auditReceiptHash`.
- Updated `package.json` to preserve PR #148's full `test:all` (Batches 9–18, `test:ingredient-research-plan`, `test:phase4b-autonomy`, `test:phase4b-evidence-snapshot`) and append `test:ecc`.

## CI Failure Repairs
1. **Batch 18 CMC Audit Failure (`scripts/test-phase4b-identity-source-audit-batch18-cmc.ts`)**:
   - Aligned `evidence_vault/datasets/phase4b_identity_source_audit_batch18-cmc-cellulose-gum-2026-12-08.csv` (`notes`: `degree of substitution (DS)`, `activeDefault 50`) and `evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH18_CMC_CELLULOSE_GUM_2026-12-08.md` (`0 supplier grades verified and 0 matching-lot CoAs verified`) without weakening any test assertion.
2. **Production Node 22 ESM Startup Failure (`ERR_MODULE_NOT_FOUND` & Strip-Types SyntaxErrors)**:
   - Added explicit `.ts` extension and `import type` on `ProductCategoryId` in `src/types.ts` (`./domain/productTaxonomy.ts`).
   - Added `import type` annotations for compile-time-only types in `src/utils/hlbEngine.ts` (`FormulationIngredient`, `UniversalIngredient`), `src/utils/activeMatterEngine.ts` (`FormulationIngredient`, `UniversalIngredient`), and `src/data/masterIngredientDocumentEvidenceBatches.ts` (`SupplierDocumentGateState`), while keeping runtime class imports (`ActiveMatterResultObject`, `IngredientIdentitySSOT`) as value imports.
   - Verified `NODE_ENV=production PORT=3199 node server.ts` boots cleanly under Node v22.24.0, answers `GET /api/health` with `200 OK` (`{"status":"ok",...}`), and keeps `GET /api/phase4b/plan` fail-closed (`401` unauthenticated).

## Adapted & Integrated ECC Modules
- **Batch 1 — Security Envelope & Audit (`src/utils/eccSecurityEnvelope.ts`, `src/services/serverSecurity.ts`)**:
  - Canonical JSON, pure-TS FIPS 180-4 UTF-8 SHA-256 (`sha256Hex`, `canonicalHash`), `SECRET_CANARIES` scanning/redaction wired into `sanitizeErrorMessage`, `SE0`–`SE4` effect classes, hash-linked append-only chains, and offline execution receipt verification.
- **Batch 2 — Research Quality, Planning & Provenance (`src/services/ingredientResearchPlan.ts`, `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchBridge.ts`, `src/db/database.ts`, `server.ts`)**:
  - Property- and jurisdiction-scoped cache keys (`buildResearchCacheKey`), untrusted-source JSON serialization (`serializeUntrustedSourcesAsData`, `serializeIngredientResearchRequest`), prompt-injection detection (`detectPromptInjectionPatterns`, hardened `sanitizeWebContent`), SDS-vs-CoA confusion guard (`detectSdsVsCoaConfusion`), 7-tier `ScientificEvidenceClassification`, `validatePropertyEvidenceRecord`, and `research_audit_chain`.
- **Batch 3 — Bounded Research Runner & Replay (`src/services/researchTaskRunner.ts`)**:
  - Library + tested utility providing `MemoryFixtureStore`, `createDeclaredToolReplayer` (`SE0`–`SE2`), `runBoundedResearchTask`, and disabled-by-default `getExternalResearchProviderStatuses` (`exa`/`firecrawl` unconfigured/disabled).
- **Batch 4 — Scientific AI Evaluation Harness (`src/utils/scientificAiEvalHarness.ts`, `tests/ecc-integration/*`)**:
  - Offline deterministic suite covering all 10 failure-mode categories, `isValidCasChecksum`, reward-hack tripwires, `passAtK`/`passPowK`, canonical execution receipts, and fail-closed `refuseUnisolatedSubprocessEval`.

## Final Verification Ledger
- `bun run typecheck`: **PASS**
- `npx vite build`: **PASS** (`dist/` built cleanly)
- `NODE_ENV=production PORT=3199 node server.ts` + `/api/health`: **PASS** (`status: "ok"`; unauthenticated `/api/phase4b/plan`: `401`)
- `bun run test:correction-static`: **PASS** (6/6 protected routes)
- `bun run test:phase6`: **48/48 PASS**
- `bun run test:phase5b2`: **34/34 PASS**
- `bun run test:ai-policy`: **14/14 PASS**
- `bun run scripts/test-ai-scientific-validation-analyzer-integration.ts`: **14/14 PASS**
- `bun run test:scientific-provenance`: **PASS**
- `bun run src/services/ingredientResearchPlan.test.ts`: **PASS**
- `bun run test:phase4b-autonomy`: **PASS**
- `bun run test:phase4b-evidence-snapshot`: **PASS**
- `bun run test:ecc`: **4/4 suites PASS** (10/10 AI eval categories + tripwires + receipts)
- `bun run src/services/formulaIngredientResearchPipeline.test.ts` & `ingredientResearchRouting.test.ts`: **PASS**
- `bun run src/utils/__tests__/serverSecurityAndTruthfulHealth.test.ts`: **PASS**
- `bun run scripts/test-phase4b-identity-source-audit-batch18-cmc.ts`: **PASS**
- `bun run test:all`: **Historical result at the earlier reconciliation snapshot only** — 141/142 modules and 5734/5735 assertions passed; the single remaining failure was the synthetic calibration-date fixture subsequently repaired in PR #149. Do not treat this historical count as the current main-branch result.
- Evidence guardrails (`verify_engine_inventory.mjs` 62/65/94, `audit_engine_import_graph.mjs`, `audit_93_candidate_capability_graph.mjs`, `audit_93_candidate_symbol_invocations.mjs`, and Python `evidence_vault` tests): **PASS**


## Remote verification update — 2026-12-18

- PR #149 (`0f55e08a5c71b966420638763b076f9613932210`) was merged by squash as `6285f44c78b12509537a9107877489fafd9f5ef5` after all 7 exact-head pull-request jobs passed, including Android WebView persistence/download instrumentation.
- The post-merge `main` push workflow (`50245377220`) completed successfully: all 6 applicable jobs passed. Android instrumentation is a PR-only job and was already green in PR #149.
- PR #148 remains open/draft at `d8f621b82fba7da619b08e9df51a050a84a4552e`, `mergeable=false`, 4 commits behind `main`; no exact-head pull-request workflow run was found. Its reconciliation and merge are still blocked.
- These CI results establish software checks only. They do not establish supplier-grade SDS/received-lot CoA coverage or laboratory validation; Phase 4B remains OPEN and Phase 5 LOCKED.
