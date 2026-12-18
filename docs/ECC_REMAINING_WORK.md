# ECC Remaining & Deferred Work

Items intentionally deferred, disabled-by-default, or tracked outside this local reconciliation pass:

1. **PR #148 Remote Reconciliation (still blocked)**:
   - Current PR head: `d8f621b82fba7da619b08e9df51a050a84a4552e`; state: open + draft; `mergeable=false`.
   - Compared with `main` at merge commit `6285f44c78b12509537a9107877489fafd9f5ef5`, the PR branch is 116 commits ahead and 4 behind, with a diverged history and 60 overlapping paths among 61 changed files.
   - No pull-request workflow run exists for the exact current PR head. Do not merge until its work is reconciled against current `main` and all required exact-head checks pass. ECC runtime files listed in `ECC_COMPLETE_ZIP_AUDIT.md` are already present on `main`; their presence does not make PR #148 merged.
2. **External Search Providers (`exa-search` skill)**:
   - `EXA_API_KEY` and `FIRECRAWL_API_KEY` are not configured.
   - `src/services/researchTaskRunner.ts` (`getExternalResearchProviderStatuses`) keeps both `enabled: false` fail-closed without fabricating search responses or credentials.
3. **Untrusted Subprocess Isolation Backend (`eval-harness/gate.js`)**:
   - `src/utils/scientificAiEvalHarness.ts` (`refuseUnisolatedSubprocessEval`) preserves ECC's `gate.isolation_required` safeguard: untrusted external eval subprocesses are rejected fail-closed; only deterministic in-process TypeScript evaluators execute.
4. **Synchronous Express Route Adoption of `runBoundedResearchTask`**:
   - `runBoundedResearchTask` and `createDeclaredToolReplayer` are verified against `IngredientResearchService` and `ingredientResearchPlan.ts` in `tests/ecc-integration/boundedResearchRunner.test.ts`, while `POST /api/ai/research-ingredient` continues using the existing Express handler (`buildStructuredResearchPlan`, `serializeIngredientResearchRequest`, `INGREDIENT_RESEARCH_SYSTEM_INSTRUCTION`, `auditReceiptHash`).
5. **Calibration-date regression fixture (resolved in PR #149)**:
   - The stale synthetic fixture was corrected by explicitly setting a future `nextCalibrationDate` in the affected regression tests; no calibration record or production instrument date was falsified.
   - PR #149 exact-head CI passed all 7 jobs, including Android WebView instrumentation. The merged `main` push workflow also passed all 6 applicable jobs. Production calibration expiry checks remain strict.
6. **Multi-Run Retrospective Aggregator (`eval-harness/retrospective.js`) & MCP Supply-Chain Policy (`mcp-dependency-review`)**:
   - No `.mcp.json` or multi-month eval capsule archive exists; deferred cleanly until needed.


**Last remote status check: 2026-12-18.** PR #148 remains unmerged and Phase 4B remains OPEN; Phase 5 remains LOCKED. See the current PR metadata and exact-head CI status before changing this document again.
