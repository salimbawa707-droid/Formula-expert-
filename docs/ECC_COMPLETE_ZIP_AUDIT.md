# ECC ZIP Complete Audit (`SCI-LAB_ECC_Selected_Resources.zip`)

**Archive Inspected**: `SCI-LAB_ECC_Selected_Resources.zip` (`86,667` bytes, `35` files total: `2` integration metadata files under `SCI-LAB_ECC_SELECTED/` + `33` ECC files under `ECC-main/`)  
**Target Codebase**: Formula Expert / SCI-LAB `main`, rechecked against the current remote tree on 2026-12-18. The original integration baseline referenced PR #148 at `84d609cf31b8d49869b0ce1a5a550baaf37a7d45`; PR #148 has since advanced to `d8f621b82fba7da619b08e9df51a050a84a4552e` and remains an unmerged, divergent draft.  
**Existing PR #148 References**: Cross-referenced with `docs/ECC_ZIP_EXTRACTION_AND_INTEGRATION_MAP.md`, `docs/PHASE4B_ECC_RESEARCH_WORKFLOW.md`, and `docs/PHASE4B_BOUNDED_AUTONOMY_ENGINE.md` without duplicating existing PR #148 modules.

---

## 1. Complete 35-File ZIP Inventory & Classification

Every file in `SCI-LAB_ECC_Selected_Resources.zip` is classified under exactly one of the five status labels:
- **Integrated** — Capability directly wired into Formula Expert / SCI-LAB runtime paths and tests.
- **Adapted** — ECC pattern or JavaScript/workflow logic ported and reshaped to Formula Expert's TypeScript + scientific fail-closed architecture.
- **Already existed** — Equivalent or stronger capability already present on PR #148 (`audit/phase4b-batch9-micg098-100`) prior to this pass; preserved without duplication.
- **Not applicable** — Generic process template, CJS-only shim, or toy `slugify` demo without scientific utility in Formula Expert.
- **Deferred** — Requires unconfigured external API credentials (`EXA_API_KEY`, `FIRECRAWL_API_KEY`), OS subprocess isolation, or multi-run capsule corpus; kept explicitly disabled-by-default / fail-closed.

| # | ZIP File Path | Purpose | Status | Target SCI-LAB Location | Notes & Verification |
|---|---|---|---|---|---|
| 1 | `SCI-LAB_ECC_SELECTED/README_SCI-LAB_INTEGRATION.md` | Curated ECC subset selection guide for SCI-LAB | **Already existed** | `docs/ECC_ZIP_EXTRACTION_AND_INTEGRATION_MAP.md`, `docs/ECC_*` | Framing already documented in PR #148; reconciled in `docs/ECC_*`. |
| 2 | `SCI-LAB_ECC_SELECTED/MANIFEST.json` | SHA-256 inventory of the 33 ECC files | **Adapted** | `docs/ECC_COMPLETE_ZIP_AUDIT.md` | Used as authoritative checklist for 35-file reconciliation. |
| 3 | `ECC-main/.agents/skills/deep-research/SKILL.md` | Property/jurisdiction query decomposition & source-grounded synthesis | **Already existed** | `src/services/ingredientResearchPlan.ts`, `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchBridge.ts`, `server.ts` | Core planner already existed in PR #148 (`ingredientResearchPlan.ts`); enhanced with `buildResearchCacheKey`, `buildStructuredResearchPlan`, 7-state `ScientificEvidenceClassification`, SDS-vs-CoA guards, and data-only source serialization. |
| 4 | `ECC-main/.agents/skills/exa-search/SKILL.md` | Exa/Firecrawl MCP search & crawl workflow | **Deferred** | `src/services/researchTaskRunner.ts` (`getExternalResearchProviderStatuses`) | Kept explicitly disabled-by-default (`EXA_API_KEY` and `FIRECRAWL_API_KEY` unconfigured); no fake credentials. |
| 5 | `ECC-main/.agents/skills/eval-harness/SKILL.md` | Deterministic graders, `pass@k` / `pass^k`, baseline-vs-candidate deltas | **Adapted** | `src/utils/scientificAiEvalHarness.ts`, `tests/ecc-integration/scientificAiEvalHarness.test.ts` | Adapted to 10 detergent R&D scientific failure modes; standalone offline eval test suite (`test:ecc`). |
| 6 | `ECC-main/.agents/skills/module-regression/SKILL.md` | Per-module regression discipline | **Already existed** | `package.json` (`test:all`, `test:phase6`, `test:phase5b2`), `scripts/test-*.ts` | Enforced across SCI-LAB test scripts; supplemented by `test:ecc`. |
| 7 | `ECC-main/.agents/skills/module-regression/templates/REGRESSION.example.md` | Generic markdown template for regression logs | **Not applicable** | N/A | Redundant with SCI-LAB forensic reports & execution manifests. |
| 8 | `ECC-main/.agents/skills/change-impact/SKILL.md` | Dependency & contract impact review process | **Already existed** | `evidence_vault/scripts/audit_93_candidate_capability_graph.mjs`, `audit_93_candidate_symbol_invocations.mjs` | Automated static AST/dependency audits already exist in PR #148. |
| 9 | `ECC-main/.agents/skills/backend-patterns/SKILL.md` | Express validation, rate limiting, error safety patterns | **Already existed** | `server.ts`, `src/services/serverSecurity.ts`, `scripts/verify-correction-static.mjs` | Already enforced in Express 5 backend; enhanced with `SECRET_CANARIES` redaction. |
| 10 | `ECC-main/.agents/skills/api-design/SKILL.md` | REST error schemas & bounded payloads | **Already existed** | `server.ts`, `src/services/serverSecurity.ts` | Already enforced; `/api/account` remains fail-closed `501`. |
| 11 | `ECC-main/.agents/skills/coding-standards/SKILL.md` | General TypeScript/JS readability conventions | **Not applicable** | N/A | Style guide only; no runtime artifact. |
| 12 | `ECC-main/.agents/skills/docs-governance/SKILL.md` | Keep documentation aligned with code reality | **Already existed** | `docs/PHASE4B_*`, `docs/ECC_*`, `evidence_vault/` | Observed across all Phase 4B and ECC reconciliation docs. |
| 13 | `ECC-main/.agents/skills/mcp-dependency-review/SKILL.md` | Least-privilege MCP supply-chain review checklist | **Deferred** | `docs/ECC_REMAINING_WORK.md` | No `.mcp.json` or MCP runtime exists in Formula Expert. |
| 14 | `ECC-main/.agents/skills/context-and-decisions/SKILL.md` | Architecture decision context logging | **Already existed** | `docs/`, `evidence_vault/forensic_reports/` | Handled by phase forensic reports and manifests. |
| 15 | `ECC-main/.claude/research/ecc-research-playbook.md` | Database-first lookup before web search | **Already existed** | `IngredientResearchService.resolveIdentity`, `IngredientResearchBridge.localIngredient`, `server.ts` | Already enforced locally before Gemini dispatch; cache keys enhanced with property/jurisdiction scoping. |
| 16 | `ECC-main/docs/architecture/eval-harness-frameworks.md` | Blueprint for canonical hashing, secret canaries, replay, receipts, isolation | **Adapted** | `src/utils/eccSecurityEnvelope.ts`, `src/services/researchTaskRunner.ts`, `src/utils/scientificAiEvalHarness.ts` | Architectural blueprint adapted without introducing `child_process` eval execution. |
| 17 | `ECC-main/scripts/lib/eval-harness/canonical.js` | Sorted-key canonical JSON + UTF-8 SHA-256 | **Adapted** | `src/utils/eccSecurityEnvelope.ts` | Ported with pure-TS FIPS 180-4 UTF-8 SHA-256 (`sha256Hex`, `canonicalHash`) matching Node `crypto` bit-for-bit across browser & Node ESM. |
| 18 | `ECC-main/scripts/lib/eval-harness/envelope.js` | `SE0`–`SE4` effect classes, `SECRET_CANARIES`, payload allowlists | **Integrated** | `src/utils/eccSecurityEnvelope.ts`, `src/services/serverSecurity.ts`, `src/services/ingredientResearchService.ts` | Wired into `sanitizeErrorMessage` (`serverSecurity.ts`) and `sanitizeWebContent` (`IngredientResearchService`). |
| 19 | `ECC-main/scripts/lib/eval-harness/capsule.js` | Hash-linked append-only journal + tamper/truncation check | **Adapted** | `src/utils/eccSecurityEnvelope.ts`, `src/services/ingredientResearchService.ts` (`research_audit_chain`), `src/services/researchTaskRunner.ts` | Storage decoupled from `fs` so browser IndexedDB (`research_audit_chain`) + Node both work cleanly. |
| 20 | `ECC-main/scripts/lib/eval-harness/receipt.js` | Offline-verifiable canonical execution receipt builder & verifier | **Integrated** | `src/utils/eccSecurityEnvelope.ts`, `server.ts`, `src/services/researchTaskRunner.ts`, `src/utils/scientificAiEvalHarness.ts` | Emitted as `auditReceiptHash` on `/api/ai/research-ingredient` & `researchMultiSource`, plus `ExecutionReceipt` on task/eval runs. |
| 21 | `ECC-main/scripts/lib/eval-harness/replay.js` | Declared tool `FixtureStore` (`args_hash`/`response_hash`, `SE0`–`SE2` max effect) | **Adapted** | `src/services/researchTaskRunner.ts` (`MemoryFixtureStore`, `createDeclaredToolReplayer`) | Adapted as in-memory library & tested in `boundedResearchRunner.test.ts`; synchronous Express route unchanged. |
| 22 | `ECC-main/scripts/lib/eval-harness/gate.js` | Baseline-vs-candidate gate, reward-hack tripwires, `gate.isolation_required` | **Adapted** | `src/utils/scientificAiEvalHarness.ts` (`refuseUnisolatedSubprocessEval`, `detectRewardHacks`) | Static tripwires integrated in offline eval suite; OS subprocess execution stays fail-closed (`gate.isolation_required`) and is separately counted as deferred capability. |
| 23 | `ECC-main/scripts/lib/eval-harness/retrospective.js` | Multi-run capsule failure clustering & lessons learned | **Deferred** | `docs/ECC_REMAINING_WORK.md` | Deferred until persistent multi-run eval archive exists. |
| 24 | `ECC-main/scripts/lib/eval-harness/index.js` | CommonJS barrel file for ECC Node harness | **Not applicable** | N/A | Repo uses `"type": "module"` ESM TypeScript exports. |
| 25 | `ECC-main/scripts/eval-harness.js` | CommonJS CLI runner for ECC harness | **Not applicable** | `tests/ecc-integration/run-all.ts` | Replaced by Bun/TypeScript `bun run test:ecc` test runner. |
| 26 | `ECC-main/examples/eval-harness/README.md` | Demo guide for toy `slugify` eval example | **Not applicable** | N/A | Replaced by `tests/ecc-integration/scientificAiEvalHarness.test.ts`. |
| 27 | `ECC-main/examples/eval-harness/gate.config.json` | Demo gate thresholds config | **Not applicable** | N/A | Toy example config only. |
| 28 | `ECC-main/examples/eval-harness/taskset.json` | Toy `slugify` task definitions | **Not applicable** | N/A | Replaced by deterministic chemistry eval cases. |
| 29 | `ECC-main/examples/eval-harness/run-example.js` | Toy CLI harness runner script | **Not applicable** | N/A | Toy example runner only. |
| 30 | `ECC-main/examples/eval-harness/variants/baseline/variant.json` | Toy baseline variant metadata | **Not applicable** | N/A | Toy example fixture. |
| 31 | `ECC-main/examples/eval-harness/variants/baseline/run.js` | Toy baseline `slugify` implementation | **Not applicable** | N/A | Toy example fixture. |
| 32 | `ECC-main/examples/eval-harness/variants/candidate/variant.json` | Toy candidate variant metadata | **Not applicable** | N/A | Toy example fixture. |
| 33 | `ECC-main/examples/eval-harness/variants/candidate/run.js` | Toy candidate `slugify` implementation | **Not applicable** | N/A | Toy example fixture. |
| 34 | `ECC-main/examples/eval-harness/variants/reward-hack/variant.json` | Toy reward-hack variant metadata | **Not applicable** | N/A | Toy example fixture. |
| 35 | `ECC-main/examples/eval-harness/variants/reward-hack/run.js` | Toy reward-hack bypass example | **Not applicable** | N/A | Pattern studied for tripwires (`detectRewardHacks`), code not applicable. |

---

## 2. Classification Totals (35 / 35 Accounted)

- **Integrated**: 2 (`envelope.js`, `receipt.js`)
- **Adapted**: 7 (`MANIFEST.json`, `eval-harness/SKILL.md`, `eval-harness-frameworks.md`, `canonical.js`, `capsule.js`, `replay.js`, and `gate.js` static tripwires)
- **Already existed**: 9 (`README_SCI-LAB_INTEGRATION.md`, `deep-research/SKILL.md`, `module-regression/SKILL.md`, `change-impact/SKILL.md`, `backend-patterns/SKILL.md`, `api-design/SKILL.md`, `docs-governance/SKILL.md`, `context-and-decisions/SKILL.md`, `ecc-research-playbook.md`)
- **Deferred**: 3 (`exa-search/SKILL.md`, `mcp-dependency-review/SKILL.md`, `retrospective.js`; the OS subprocess sandbox portion of `gate.js` is also deferred but remains part of the adapted row)
- **Not applicable**: 14 (`REGRESSION.example.md`, `coding-standards/SKILL.md`, `index.js`, `eval-harness.js`, and 10 files under `examples/eval-harness/`).

The five row-level categories above are mutually exclusive and total exactly 35. The deep-research base is counted as **Already existed**; its subsequent SCI-LAB enhancements are described in the notes, not double-counted as a second file status.


## 3. Remote-tree recheck (2026-12-18)

The following adapted runtime modules and tests were confirmed present on GitHub `main`: `src/utils/eccSecurityEnvelope.ts`, `src/utils/scientificAiEvalHarness.ts`, `src/services/researchTaskRunner.ts`, `src/services/ingredientResearchPlan.ts`, `tests/ecc-integration/eccSecurityEnvelope.test.ts`, and `tests/ecc-integration/scientificAiEvalHarness.test.ts`. `package.json` registers `test:ecc` and includes it in `test:all`.

This confirms code and test presence, not external-provider availability, OS-level subprocess isolation, persistent multi-run retrospective analysis, supplier document acquisition, or laboratory validation. Exa and Firecrawl remain disabled when credentials are absent. PR #148 is still a separate unmerged branch and must not be treated as merged into `main` merely because ECC runtime files are present there.
