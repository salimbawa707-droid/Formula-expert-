# ECC Integration Changelog

Tracks every adapted module, existing file modification, and verification run during integration of valuable ECC capabilities into Formula Expert / SCI-LAB.

## Baseline (Pre-Edit Verification)
- Verified baseline before edits:
  - `bun run typecheck`: PASS
  - `bun run src/services/ingredientResearchRouting.test.ts`: PASS
  - `bun run src/services/formulaIngredientResearchPipeline.test.ts`: PASS
  - `bun run test:ai-policy`: 14/14 PASS
  - `bun run test:correction-static`: PASS
- Added initial documentation deliverables:
  - `docs/ECC_COMPLETE_ZIP_AUDIT.md` (35-file ZIP inventory + 15 inspection areas)
  - `docs/ECC_TO_SCILAB_INTEGRATION_MAP.md`
  - `docs/ECC_INTEGRATION_CHANGELOG.md`
  - `docs/ECC_REMAINING_WORK.md`

## Batch 1 — Canonical JSON, UTF-8 SHA-256, Secret Canaries & Hash-Linked Audit Envelope
- Created `src/utils/eccSecurityEnvelope.ts` (zero `node:*` imports; browser + Node/Bun compatible):
  - `canonicalize` / `canonicalJson` (recursive sorted keys, `toJSON` honoring, `-0 -> 0`, explicit rejection of `NaN`/`Infinity`, plus `toCanonicalSafeValue` for diagnostic records)
  - Pure TypeScript FIPS 180-4 UTF-8 `sha256Hex` + `canonicalHash`
  - `SECRET_CANARIES`, `scanForSecretCanaries`, `redactSecretCanaries`
  - `EffectClass` (`SE0`–`SE4`), `effectRank`, `isEffectPermitted`
  - `redactAuditPayload`, `createHashLinkedAuditEntry`, `appendHashLinkedAuditEntry`, `verifyHashLinkedAuditChain`
  - `buildExecutionReceipt`, `verifyExecutionReceipt`
- Updated `src/services/serverSecurity.ts` so `sanitizeErrorMessage` redacts all `SECRET_CANARIES` alongside filesystem paths and emails, and re-exported canary helpers.
- Created `tests/ecc-integration/eccSecurityEnvelope.test.ts` verifying SHA-256 parity against `node:crypto` on Unicode strings, secret canary redaction, tamper/truncation detection, and execution receipt verification.

## Batch 2 — Research Quality, Structured Decomposition, Prompt-Injection Sanitization & Evidence Classification
- Created `src/services/researchQueryPlanner.ts` (browser + Node ESM compatible) providing `buildResearchCacheKey` and `buildStructuredResearchPlan` decomposing CAS/INCI identity, exact grade, requested properties, jurisdiction, and TDS vs SDS vs CoA separation.
- Updated `src/services/ingredientResearchService.ts`:
  - Added `ScientificEvidenceClassification` (`VERIFIED`, `SOURCE_REPORTED`, `TYPICAL_RANGE`, `ESTIMATE`, `CONFLICTED`, `UNVERIFIED`, `MISSING`) and `SourceHierarchyTier` (`MANUFACTURER_PRIMARY`, `SUPPLIER_SECONDARY`, `INDEPENDENT_REFERENCE`, `AI_UNVERIFIED`).
  - Hardened `sanitizeWebContent` + added `detectPromptInjectionPatterns` and `serializeUntrustedSourcesAsData`.
  - Updated `researchMultiSource` cache keys to include normalized `properties` and `jurisdiction`, extended cross-source comparison to requested `density`/`hlb`/`nvr`/`cmc`, excluded SDS-confused sources from numeric comparisons, and attached `queryPlan`, `evidenceClassification`, `propertyEvidence`, and `auditReceiptHash`.
  - Added `detectSdsVsCoaConfusion` and `validatePropertyEvidenceRecord` checking units, basis, method, conditions, URLs, grade compatibility, and source-text grounding.
  - Added hash-linked audit entries (`research_audit_chain`) inside `applyVerifiedData` while preserving legacy `research_audit_logs`.
- Updated `src/db/database.ts` (`ResearchedIngredientRecord` optional `requestedProperties`, `jurisdiction`, `queryPlan`, `comparisonReport`, `evidenceClassification`, `auditReceiptHash`).
- Updated `src/services/ingredientResearchBridge.ts` to enforce `detectSdsVsCoaConfusion`, scope research cache lookups by property/jurisdiction (with legacy fallback), and persist extended provenance metadata.
- Updated `server.ts` `/api/ai/research-ingredient` to validate `properties`, attach `buildStructuredResearchPlan`, frame untrusted sources / TDS-vs-SDS-vs-CoA rules in prompts, and emit `auditReceiptHash` + `evidenceClassification: 'UNVERIFIED'` while preserving all `verify-correction-static.mjs` invariants.
- Created `tests/ecc-integration/researchQualityAndEvidence.test.ts`.

## Batch 3 — Bounded Research Task Runner & Deterministic Tool Replay
- Created `src/services/researchTaskRunner.ts`:
  - Explicit disabled-by-default external provider status (`getExternalResearchProviderStatuses` reporting `exa` and `firecrawl` unconfigured/disabled without fake keys).
  - ECC-adapted `MemoryFixtureStore` and `createDeclaredToolReplayer` enforcing `SE0`–`SE2` max effect bounds and `args_hash`/`response_hash` verification.
  - `runBoundedResearchTask` with bounded sub-queries/sources/retries/timeouts, transient-only backoff (`isTransientResearchError`), hash-linked audit chain, `ExecutionReceipt`, and fail-closed `requiresHumanApproval: true` for external sources.
- Created `tests/ecc-integration/boundedResearchRunner.test.ts`.

## Batch 4 — Scientific AI Evaluation Harness & Suite Integration
- Created `src/utils/scientificAiEvalHarness.ts` with official CAS check-digit validator (`isValidCasChecksum`), `inspectForRewardHackTripwires`, `computePassMetrics` (`pass@k` / `pass^k`), `evaluateScientificAiSuite` with canonical receipts, and `compareBaselineVsCandidate`.
- Created `tests/ecc-integration/scientificAiEvalHarness.test.ts` testing real SCI-LAB engines across all 10 required failure-mode categories plus reward-hack tripwires and execution receipts.
- Created `tests/ecc-integration/run-all.ts` and registered `"test:ecc": "bun run tests/ecc-integration/run-all.ts"` in `package.json`.

## Final Verification Ledger
- Cleaned temporary directory `/tmp/ecc_audit`.
- `bun run test:ecc`: **4/4 suites PASS** (including 10/10 AI scientific evaluation categories)
- `bun run typecheck`: **PASS**
- `npx vite build`: **PASS** (`dist/` built cleanly in ~29s)
- `bun run test:correction-static`: **PASS** (6 protected routes checked)
- `bun run test:ai-policy`: **14/14 PASS**
- `bun run test:scientific-provenance`: **PASS**
- `bun run test:phase6`: **48/48 PASS**
- `bun run test:phase5b2`: **34/34 PASS**
- `bun run src/services/ingredientResearchRouting.test.ts`: **PASS**
- `bun run src/services/formulaIngredientResearchPipeline.test.ts`: **PASS**
- `P1-8 Multi-Source Web Research Regression`: **17/17 PASS**
- `bun run test:all`: **140/142 modules PASS (5733/5735 assertions PASS)**; the sole remaining failure (`p0RemediationScientificVsLabValidation.regression.test.ts` TEST 29) is a pre-existing calendar expiry (`CANONICAL_LAB_INSTRUMENTS[0].nextCalibrationDate = '2026-12-15'` vs sandbox clock `2026-12-17`) untouched by ECC integration.
