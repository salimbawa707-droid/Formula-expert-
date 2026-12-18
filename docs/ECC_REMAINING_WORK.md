# ECC Remaining & Deferred Work

Items intentionally deferred, disabled-by-default, or tracked outside this local reconciliation pass:

1. **GitHub PR #148 Push / Remote Sync**:
   - The Cloud Run build sandbox contains no `.git` repository in `/app/applet` and no GitHub credentials (`gh` CLI, SSH keys, or `GITHUB_TOKEN`).
   - All reconciled files, CI fixes, and tests exist verified in the local workspace and require pushing from an authenticated checkout onto PR #148 (`audit/phase4b-batch9-micg098-100`).
2. **External Search Providers (`exa-search` skill)**:
   - `EXA_API_KEY` and `FIRECRAWL_API_KEY` are not configured.
   - `src/services/researchTaskRunner.ts` (`getExternalResearchProviderStatuses`) keeps both `enabled: false` fail-closed without fabricating search responses or credentials.
3. **Untrusted Subprocess Isolation Backend (`eval-harness/gate.js`)**:
   - `src/utils/scientificAiEvalHarness.ts` (`refuseUnisolatedSubprocessEval`) preserves ECC's `gate.isolation_required` safeguard: untrusted external eval subprocesses are rejected fail-closed; only deterministic in-process TypeScript evaluators execute.
4. **Synchronous Express Route Adoption of `runBoundedResearchTask`**:
   - `runBoundedResearchTask` and `createDeclaredToolReplayer` are verified against `IngredientResearchService` and `ingredientResearchPlan.ts` in `tests/ecc-integration/boundedResearchRunner.test.ts`, while `POST /api/ai/research-ingredient` continues using the existing Express handler (`buildStructuredResearchPlan`, `serializeIngredientResearchRequest`, `INGREDIENT_RESEARCH_SYSTEM_INSTRUCTION`, `auditReceiptHash`).
5. **Pre-existing Reference Instrument Calibration Expiry (`CANONICAL_LAB_INSTRUMENTS[0]`)**:
   - `CANONICAL_LAB_INSTRUMENTS[0]` (`INST-PH-001`) carries `nextCalibrationDate: '2026-12-15'`, which is genuinely expired relative to `2026-12-17`.
   - Calibration expiry safety checks remain strict/fail-closed (no fake future dates added). `p0RemediationScientificVsLabValidation.regression.test.ts` TEST 29 (which spreads `...CANONICAL_LAB_INSTRUMENTS[0]` without an explicit synthetic future due date) therefore continues to surface `allowed === false` cleanly until either real renewed calibration evidence is recorded or the synthetic test fixture supplies explicit current dates (as TEST 9 already does).
6. **Multi-Run Retrospective Aggregator (`eval-harness/retrospective.js`) & MCP Supply-Chain Policy (`mcp-dependency-review`)**:
   - No `.mcp.json` or multi-month eval capsule archive exists; deferred cleanly until needed.
