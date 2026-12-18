# ECC ZIP Extraction and Formula Expert Integration Map

**Source archive:** `ECC-main.zip` (user-uploaded, 2026-12-17)  
**Archive inventory:** 5,025 files and 1,819 directory entries (6,844 ZIP entries total; ~66.6 MB uncompressed).  
**Purpose:** extract reusable capabilities into Formula Expert / SCI-LAB without importing the unrelated developer harness wholesale.

## 1. What ECC actually is

ECC is an agent/developer workflow harness, not a detergent chemistry engine and not a ready-made production agent runtime for this application. Its README describes planning, testing, implementation, review, verification and reusable skills. The archive includes harness-specific adapters for Claude Code, Codex, Cursor, OpenCode, Kiro and other developer tools.

The archive advertises 72 agents, 328 skills and 99 legacy command shims. The uploaded archive contains 49 skills under `.agents/skills/`, plus additional root-level skills and multiple harness-specific copies. These counts describe ECC's developer tooling; they are not Formula Expert capabilities.

## 2. Existing Formula Expert capabilities to preserve

The current application already has:
- `src/utils/orchestrator/formulaScientificOrchestrator.ts`: authoritative SSOT formula-evaluation entry point and scientific execution DAG.
- `src/services/ingredientResearchService.ts`: database-first identity resolution, multi-source retrieval, source classification, property comparison and conflict handling.
- `src/services/formulaIngredientResearchPipeline.ts`: research-to-calculation boundary and authoritative active-matter gate.
- `src/services/ingredientResearchBridge.ts`: local library/cache/web-research resolution for formula ingredients.
- `src/utils/provenanceEngine.ts` and evidence-vault registries: provenance and evidence tracking.
- `src/services/phase4bAutonomyEngine.ts` and `phase4bEvidenceSnapshot.ts`: bounded planning and fail-closed Phase 4B evidence snapshot.

Do not replace these with parallel ECC implementations. Extend the existing owners and preserve their public contracts unless a separately reviewed migration proves a change is necessary.

## 3. ECC capabilities selected for adaptation

| ECC source inside ZIP | Useful capability | Correct Formula Expert destination | Decision |
|---|---|---|---|
| `.agents/skills/research-ops/SKILL.md` | Start from supplied evidence; choose the lightest research path; separate sourced facts, user evidence, inference and recommendation | Existing ingredient research service + evidence/provenance report | Adapt workflow; do not add a second research service |
| `.agents/skills/deep-research/SKILL.md` | Break complex questions into sub-questions; multi-query discovery; deep-read sources; compare independent sources; date/freshness and uncertainty | `ingredientResearchService.ts` and its research tests | Adapt as a staged research plan; preserve source-grade/method/unit/condition checks |
| `.agents/skills/eval-harness/SKILL.md` | Define capability and regression evaluations before implementation; use fixed fixtures and explicit pass/fail criteria | Existing `scripts/`, `src/services/*.test.ts`, `test:all`, CI workflows | Adapt evaluation contract and reporting; no model score can replace deterministic checks |
| `.agents/skills/tdd-workflow/SKILL.md` and `.agents/skills/verification-loop/SKILL.md` | Test-first changes, detect the actual package/test runner, verify after edits, report blocked checks honestly | Existing Bun/TypeScript test scripts and GitHub Actions | Adopt as engineering workflow; do not copy harness commands blindly |
| `.agents/skills/security-review/SKILL.md` | Server-side validation, secret handling, endpoint security, upload and dependency review | `server.ts`, `serverSecurity.ts`, upload and integration services | Adapt checks to current Express/Capacitor stack |
| `.agents/skills/mcp-dependency-review/SKILL.md` | Static review of connector configuration, package pinning, least privilege and no execution of untrusted config | Future research-provider/connector configuration and CI | Use before adding Exa, Firecrawl or any MCP/provider connector |
| `skills/team-agent-orchestration/SKILL.md` | Narrow task ownership, explicit scope, handoff evidence, blockers and merge gates | Existing bounded Phase 4B planner and repository work tracking | Adapt task contracts only; do not import tmux/worktree control-pane runtime |
| `src/llm/tools/executor.py` | Explicit tool registry, allowlisted dispatch, async handling, generic user-facing errors and trusted diagnostic logs | Future server-side research-provider adapter boundary | Reference design only; Python implementation is not portable to this TypeScript app and must not become unrestricted model tool execution |
| `scripts/lib/orchestration-session.js`, IDE hooks and adapter trees | Local developer orchestration and editor integration | None in the production Android/web application | Exclude from app runtime |

## 4. Integration order

### A. Research workflow hardening (first functional integration)
1. Keep local database/identity resolution first; do not web-search known catalog matches unnecessarily.
2. For unresolved identities, create property-specific research sub-questions (identity, exact grade, concentration/active matter, pH, density, method/basis/conditions, application and jurisdiction where relevant).
3. Preserve source records individually: publisher, domain, URL, publication date, retrieval date, source type, grade, extracted value, unit, basis, method, conditions and raw evidence excerpt.
4. Compare only equivalent grade + unit + basis + method + conditions. Preserve conflicts; do not average, invent tolerances or promote a midpoint.
5. Label sourced facts, user-supplied data, model inference and estimates separately.
6. Record missing evidence and why a parameter cannot be promoted to calculation-ready.
7. Treat retrieved pages and documents as untrusted data. Prompt-injection text must never gain instruction authority; sanitizing a few known phrases is not a security boundary.
8. Keep external research unavailable/blocked when credentials or a usable provider are absent. Do not invent provider results or source URLs.

### B. Evaluation and verification integration
1. Define capability/regression fixtures before changing the research workflow.
2. Test identity ambiguity, duplicate domains, source conflicts, stale sources, missing grade, missing units/method/basis, prompt-injection payloads, fabricated URLs and empty retrieval.
3. Test that no unverified active matter, HLB, CMC, pH or supplier/lot claim reaches authoritative calculation.
4. Run the existing Bun scripts, typecheck, production build, server smoke test and Android checks as applicable.
5. Report each result separately. Passing software tests is not supplier-document verification or laboratory validation.

### C. Provider/tool integration (only when needed)
1. Keep providers behind a server-side allowlisted interface with validated input/output schemas, timeouts, bounded concurrency and redacted errors.
2. Google Search remains the current configured retrieval route. Exa/Firecrawl require actual credentials and configuration; ECC's documentation is not proof those services are connected.
3. Review connector package versions, scopes and secrets before enabling any provider.
4. Do not expose arbitrary shell, filesystem, database or network tools to the model.

### D. Task orchestration
Use explicit task IDs, owner/scope, prerequisites, state, evidence references, blockers and exit gates for bounded software work. External evidence tasks (supplier SDS, received-lot CoA, physical testing) must remain blocked until actual documents/measurements exist. No agent or automation can manufacture those facts.

## 5. Explicit exclusions

Do not copy wholesale:
- Claude/Cursor/Codex/Kiro/OpenCode/Gemini IDE configuration trees, slash commands, editor hooks or machine-local settings.
- tmux/Zellij/worktree orchestration scripts as production app services.
- unrelated skills for marketing, investor outreach, video editing, music, trading, design and other non-detergent domains.
- ECC's Python tool executor as-is.
- example MCP configuration, credentials, package install scripts or external connectors without separate security and dependency review.

## 6. Licensing and provenance

The ECC README identifies the project as MIT-licensed. This integration map records design adaptation, not a wholesale code copy. If exact ECC source code is later copied or modified, retain the required MIT copyright and license notice and record the original path and modifications.

## 7. Current verification caveat

At the time this map was prepared, PR #148 was still open and unmerged. The latest known workflow run had successful typecheck/build and Phase 6 regression jobs, but failures remained:
- production server smoke test: Node ESM could not resolve extensionless imports from `phase4bEvidenceSnapshot.ts`;
- evidence graph audit: candidate inventory expected 93 but found 94;
- full TypeScript regression: Batch 14 Carbomer 940 test expected the phrase `not evidence` but the actual CSV row did not satisfy it.

These failures must be corrected and rerun on the exact head before merging. This ZIP integration work does not change Phase 4B OPEN / Phase 5 LOCKED status.


## 8. First functional integration recorded

Adapted the ECC evidence-first research workflow into the existing ingredient research service (no parallel research engine):
- Added `src/services/ingredientResearchPlan.ts` to decompose a request into identity, exact commercial grade, active-matter and requested-property questions, plus optional jurisdiction research.
- The request payload is serialized as JSON data and passed separately from a system instruction that explicitly treats request values and retrieved material as untrusted content.
- The existing `IngredientResearchService.planQueries()` now delegates to this planner; the existing Google Search retrieval path remains the provider.
- The research cache key now includes jurisdiction and requested properties so a narrow cached lookup cannot silently satisfy a broader research request.
- Added `ingredientResearchPlan.test.ts` and registered it in `test:all`.

This is a research-planning and instruction-boundary improvement. It does not add Exa/Firecrawl credentials, guarantee that every planned query was independently executed by Google Search, authenticate model-returned URLs, or turn public web sources into exact-grade SDS / matching-lot CoA evidence. Those remain separate evidence gates.
