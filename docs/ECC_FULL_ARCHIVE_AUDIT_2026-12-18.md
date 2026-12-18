# ECC Full Archive Audit — 2026-12-18

## Scope and archive identity

This report audits the user-uploaded `ECC-main.zip`, not the earlier curated `SCI-LAB_ECC_Selected_Resources.zip`.

- Archive: `ECC-main.zip`
- SHA-256: `6ed8b27bd51f24813a4c7a00106a2bf9f8d80ea9c09cca357311ce970ac28abd`
- ZIP entries: 6,844
- Files (excluding directories): 5,025
- Uncompressed file bytes: 66,630,324
- Top-level file concentration: docs (1,555), tests (677), skills (675), scripts (425), docker (333), pi (234), .kiro (155), rules (122), .agents (121), commands (99), examples (89), .opencode (85), .cursor (73), agents (72), assets (54), .github (35), src (24), ecc2 (21).

This is a full ECC harness repository with multiple IDE/agent-host adapters, translated documentation, language-specific skills, tests, scripts, examples, and a Rust ECC2 runtime. It is not a 5,025-file SCI-LAB feature specification. Repeated host copies and translated versions are not separate product capabilities.

## Executive finding

**No: not every useful capability in this full archive has been integrated into SCI-LAB.** The earlier 35-file curated ZIP integration covered a selected subset. This larger archive contains additional useful research, security, evaluation, and scientific-literature workflows. Some are already represented by stronger SCI-LAB-specific runtime code; others are only partially covered or remain unimplemented.

The following status labels are used:
- **Present/adapted** — corresponding SCI-LAB runtime behavior or tests were confirmed on current `main`.
- **Partial** — an adjacent capability exists, but the full workflow from ECC is not implemented.
- **Not implemented / deferred** — no matching SCI-LAB runtime integration was confirmed in this audit.
- **Not applicable** — host-specific, language-specific, generic template, duplicate translation, or unrelated ECC product functionality.

## 1. Capabilities already present or adapted on SCI-LAB main

| ECC archive area | SCI-LAB evidence checked on main | Status | Assessment |
|---|---|---|---|
| Canonical envelope, hash-linked audit, receipts, effect bounds | `src/utils/eccSecurityEnvelope.ts`, `tests/ecc-integration/eccSecurityEnvelope.test.ts` | **Present/adapted** | SCI-LAB TypeScript implementation supports canonical serialization, SHA-256, hash-linked audit entries, execution receipts, secret-canary handling and SE effect classes. It is adapted rather than a wholesale ECC runtime copy. |
| Deterministic evaluation / reward-hack tripwires | `src/utils/scientificAiEvalHarness.ts`, `tests/ecc-integration/scientificAiEvalHarness.test.ts` | **Present/adapted** | Scientific failure categories include wrong CAS/checksum, grade mismatch, unsupported active matter, units, invalid calculations, missing supplier evidence, SDS/CoA confusion, unsupported claims and refusal to invent missing data. Baseline/candidate and pass metrics exist. |
| Bounded research execution and replay | `src/services/researchTaskRunner.ts`, `src/services/ingredientResearchPlan.ts` | **Present/adapted** | Bounded task planning/retries, deterministic replay/receipt concepts, source handling and approval boundaries are implemented. External providers remain disabled unless configured. |
| Evidence-first ingredient research | `src/services/ingredientResearchService.ts`, `src/services/ingredientResearchPlan.ts` | **Present/adapted** | Structured ingredient/property/jurisdiction research planning and scientific evidence classification are present. This is the domain-specific replacement for a generic agent research harness. |
| Phase 4B evidence integrity and closure gates | `src/services/phase4bEvidenceSnapshot.ts`, `src/services/phase4bAutonomyEngine.ts`, their tests, supplier gate and document queue | **Present/adapted** | Counts are derived from committed registries; external supplier SDS, matching-lot CoA and named-formula applicability remain non-automatable. This is more restrictive than generic agent automation and must remain so. |
| AI regression / verification discipline | Existing `test:all`, evidence gates, fail-closed tests and CI workflows | **Present in project practice; partial as a reusable framework** | SCI-LAB already has broad deterministic regression and CI gates. The full ECC skill library is not installed as a runtime skill system. |

## 2. Additional useful ECC material not fully integrated

| ECC archive resource | Why it matters to SCI-LAB | Current status | Safe next step |
|---|---|---|---|
| `skills/agent-security-hardening/SKILL.md` | Untrusted research content, model output, tool results, action-boundary validation, least privilege and fail-closed side effects. | **Partial** — security envelope and request serialization exist, but the full boundary-by-boundary control matrix is not demonstrated by the envelope alone. | Derive a SCI-LAB security threat/control matrix and add targeted tests for every real tool/action boundary. Do not add generic autonomous write permissions. |
| `skills/scientific-thinking-literature-review/SKILL.md` | Systematic literature review, search reproducibility, source-quality grading, methods/results/limitations appraisal. | **Partial** — structured multi-source ingredient research exists, but no complete systematic-review workflow was confirmed. | Adapt a literature-review evidence record and appraisal rubric for surfactants, builders, polymers, enzymes, biodegradation and toxicology. |
| `skills/scientific-thinking-scholar-evaluation/SKILL.md` | Separates methodology, data, analysis, results, limitations and citation quality when evaluating papers. | **Not implemented as a dedicated SCI-LAB workflow** | Add a transparent paper-appraisal schema only if it records evidence and limitations; do not use an opaque model score as proof. |
| `skills/scientific-db-openalex-database/SKILL.md` | Cross-disciplinary papers, DOI/PMID metadata, abstracts and open-access discovery; relevant to detergent chemistry and materials science. | **Not implemented as a native provider adapter confirmed in this audit** | Consider an opt-in, read-only OpenAlex connector with query/date/result logs, provenance, rate limits and no credentials in source. |
| `skills/scientific-db-pubmed-database/SKILL.md` | Biomedical/toxicology literature, exposure and safety evidence. | **Not implemented as a native provider adapter confirmed in this audit** | Optional read-only source for toxicology/safety literature, not a replacement for SDS or regulatory review. |
| `skills/scientific-db-uspto-database/SKILL.md` | Official patent and prior-art searches for detergent compositions, surfactants, builders and formulation technology. | **Not implemented as a native provider adapter confirmed in this audit** | Consider a separately labeled patent-research lane; never present patent search as freedom-to-operate or legal advice. |
| `skills/research-ops/SKILL.md` | Separates supplied evidence, sourced facts, inference and recommendation; supports recurring research decisions. | **Partial** — bounded research task runner covers part of the mechanics; durable monitoring and full operator workflow are not confirmed. | Reuse the evidence-boundary format in research reports; do not add background monitoring without explicit product scope. |
| `skills/benchmark-methodology/SKILL.md` and `skills/eval-harness/SKILL.md` | Reproducible benchmark design, baselines, metrics and evaluator quality. | **Partial** — SCI-LAB has deterministic scientific cases and pass metrics; full benchmark dataset/versioning and independent validation methodology need separate audit. | Build a versioned scientific benchmark corpus with gold sources, calculation fixtures, blind holdouts and regression thresholds. |
| `skills/agent-self-evaluation/SKILL.md` | Reflection and structured self-critique. | **Intentionally not adopted as an authority mechanism** | A model may suggest review questions, but only deterministic checks, source evidence and independent validation may determine pass/fail. |
| `skills/ai-regression-testing/SKILL.md`, `skills/test-collaboration/SKILL.md`, `skills/verification-loop/SKILL.md` | Catch AI-introduced regressions and enforce actual build/type/test verification. | **Mostly represented by current CI and regression practice; not imported as skill files** | Preserve exact-head CI and test assertions. Do not add duplicate testing engines or weaken existing gates. |

## 3. ECC material deliberately not copied wholesale

The following large parts of the archive do not belong in the SCI-LAB runtime merely because they are in ECC:

- IDE/harness-specific copies under `.agents`, `.claude`, `.codex`, `.cursor`, `.kiro`, `.opencode`, `.pi`, `.gemini`, `.qwen`, `.zed` and other host directories.
- Translated copies of the same skills and documentation. These are distribution surfaces, not new scientific capabilities.
- Language/framework-specific skills unrelated to the current TypeScript/React/Capacitor application.
- ECC2 Rust daemon/TUI/session/worktree runtime and its host-specific orchestration. Importing this would create a second application/runtime and new maintenance/security surface.
- Docker images, agent-provider adapters, installer scripts, marketing/business docs, sponsor assets, generic examples and unrelated community skills.
- External-provider or MCP integrations that require credentials, permissions, network policy, rate-limit handling and ongoing API maintenance.

No ECC package, runtime dependency, provider credential, host adapter or external API dependency is authorized by this audit.

## 4. Important evidence boundaries

1. A literature paper, OpenAlex/PubMed record, patent or secondary web page is research evidence, not a supplier's exact-grade SDS or received-lot CoA.
2. Patent search is not legal clearance, freedom-to-operate advice or proof that a formula is novel.
3. A model's self-evaluation score is not laboratory validation.
4. Deterministic software tests establish tested software behavior only; they do not establish measured detergent performance, chemical identity, stability, safety or regulatory compliance.
5. Exa/Firecrawl/OpenAlex/PubMed/USPTO provider credentials and live integrations must not be claimed as active unless actually configured and tested.
6. Phase 4B remains OPEN until actual exact-grade supplier SDS, matching-lot CoA and named-formula applicability evidence are reviewed. Phase 5 remains LOCKED until its defined gate is satisfied.

## 5. Recommended integration order

1. **Security boundary audit** — compare every model/research/tool action with the agent-security-hardening controls; add focused fail-closed tests where a real gap exists.
2. **Scientific literature review schema** — reproducible search log, source hierarchy, methods/results/limitations appraisal, conflicting-source handling and confidence labels.
3. **Benchmark corpus** — versioned gold cases for identity, active matter, units, stoichiometry, hardness/builders, formula calculations, evidence conflicts and unsupported claims; include blind holdouts.
4. **Optional OpenAlex read-only provider** — broad scientific literature discovery first; maintain provenance and no fabricated coverage.
5. **Optional PubMed and USPTO lanes** — only for toxicology/safety and patent/prior-art use cases respectively, clearly separated from supplier evidence and legal conclusions.
6. **No self-grading authority** — model critique may generate review prompts, never override deterministic gates or external lab evidence.

## Verification statement

This report records a ZIP inventory/structure scan and a focused source review of the high-relevance ECC resources, cross-checked against the named files on GitHub `main`. It does **not** claim a manual semantic review of all 5,025 files, nor does it claim all useful ECC capabilities have been integrated. The status is a capability-level assessment; before implementing any deferred connector or workflow, inspect its exact source, current provider documentation, threat model, tests and maintenance cost.
