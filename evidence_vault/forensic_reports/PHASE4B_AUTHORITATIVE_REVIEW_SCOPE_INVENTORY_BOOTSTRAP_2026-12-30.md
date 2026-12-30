# Phase 4B Authoritative Review Scope Inventory — Bootstrap

**Status:** PARTIAL SCOPE INVENTORY — NOT A PHASE 4B REVIEW MANIFEST  
**Review type:** AI-assisted repository audit; not human review and not laboratory validation  
**Base commit audited:** `2a00e06b302e14bcd2ae9231413c45d1086d26ef`  
**Phase 4B:** ACTIVE / OPEN  
**Phase 5:** LOCKED

## Purpose

Establish a reproducible scope definition before creating the pinned `PHASE4B_COMPLETE` source manifest and conducting two separate AI review executions. This document deliberately does not claim complete coverage, source-byte SHA-256 pinning, execution of either review pass, or closure.

## Live canonical state observed

From `src/domain/vault/initialData.ts` at the audited base commit:

- Phase 4B is `ACTIVE`, `reportedClosed=false`, and `independentVerificationStatus=UNESTABLISHED`.
- AI review is `IN_PROGRESS`, scope `PARTIAL_SUBGATE`, coverage `0`, `sourceHashesPinned=false`, automation `NOT_RUN`, with no evidence refs, checklist items, discrepancy entries, or review passes.
- `humanReviewPerformed=false` is recorded; this means no human review is claimed. It does not mean a human approval exists.
- Phase 5 is `LOCKED`.
- The owner-authorized AI-only route is described in the Phase 4B deliverable notes. No human-review status is to be fabricated.

## Required complete-scope manifest domains

The eventual source manifest must enumerate concrete, uniquely identified items from each domain below. A domain heading or a count alone is not a manifest item.

1. **Canonical evidence register:** every current `EvidenceRecord`, including restricted, pending, unknown, quarantined, and absent-ID dispositions. Each item must point to its canonical record and source/rights disposition.
2. **Dataset register:** every current `DatasetRecord`, with raw-file/archive references, schema/units, row-count semantics, inspection state, duplicate/lineage notes, and applicability disposition.
3. **Scientific engine inventory:** every canonical engine record and its implementation/source file, entry point, equation/model, input/output units, dependencies, evidence mapping, known limitations, and required experimental variables.
4. **Audit and reconciliation records:** every audit record in the canonical vault plus the authoritative Phase 4B forensic reports and addenda that determine source identity, numerical transcription, licensing, dataset lineage, engine counts, equation/unit semantics, category applicability, and historical-count disposition.
5. **Source-rights and supplier provenance:** source-register rows and supplier-grade/SDS/COA/lot dossiers, including explicit restricted/unknown states. A public URL or product page is not proof of commercial reuse permission or supplier-lot identity.
6. **Active blockers and closure deliverables:** every Phase 4B blocker and key deliverable, with a traceable disposition. At minimum retain BLK-002's lack of eligible matched formula-prediction/measurement pairs and unresolved historical inventory/count claims.
7. **Executable gate contracts:** the phase state transition, semantic AI-review gate, artifact-integrity validator, discrepancy derivation, coverage derivation, and Release Quality Gate workflow/tests that enforce the closure decision.

## Required source identity and hash rules

- Each manifest item needs a stable unique ID, exact repository-relative `sourceRef`, required/optional classification, and SHA-256 computed from the exact committed file bytes.
- Git blob SHA-1, commit SHA, DOI, URL, file size, and row count are not substitutes for source-byte SHA-256.
- For datasets, hash the exact archived raw bytes; do not hash a report and imply it is the raw dataset.
- For directory-scoped content, enumerate individual files. Do not treat a directory URL or aggregate count as a pinned source.
- Missing, restricted, inaccessible, or unarchived sources must be represented as explicit blockers/dispositions; never invent a hash or mark them complete.
- The manifest itself must be committed and then pinned by both review passes. Any change to a source file requires a new manifest and both passes to restart against the same new manifest.
- The complete manifest must be reviewed by both passes. Partial inventories remain `PARTIAL_SUBGATE`.

## Dual-pass execution requirements

Follow `evidence_vault/forensic_reports/PHASE4B_AI_EXECUTION_RECEIPT_PROTOCOL_v2.md`:

- Pass A: `SOURCE_FIRST_TRANSCRIPTION`.
- Pass B: `INDEPENDENT_SOURCE_RECHECK`, in a separate execution/session after Pass A completes.
- Same pinned manifest and protocol bytes; distinct execution IDs, sessions, result artifacts, and receipts.
- Pass B input must exclude Pass A's result artifact.
- Record timezone-aware start/completion timestamps and exact prompt, input bundle, result, receipt, protocol, and manifest references/hashes.
- Compare results only after both passes complete; retain a discrepancy ledger with evidence-backed resolutions.
- The protocol explicitly warns that repository receipts do not cryptographically prove provider-side hidden-context isolation or that a declared model execution occurred. Do not overstate that guarantee.

## Acceptance gates before Phase 4B can close

All must be satisfied, not merely CI green:

- Complete, non-empty `PHASE4B_COMPLETE` manifest whose item set matches the canonical scope and all required source hashes are valid.
- Two valid, distinct, correctly ordered blind-pass records with matching manifest/protocol hashes and valid artifact receipts.
- Both passes cover 100% of required manifest items; comparison artifact is pinned; zero unresolved discrepancies.
- Automated semantic and artifact-integrity validators pass against committed bytes.
- Every scientific, source-rights, supplier-provenance, dataset-lineage, engine-applicability, and historical reconciliation gate is either satisfied or explicitly dispositioned under the approved closure policy. A software review cannot turn unavailable empirical pairs into measured evidence.
- No recorded human-review rejection is bypassed. Human review is not claimed by the AI-only route.
- Phase 5 remains locked until the canonical Phase 4B closure transition itself passes.

## Current known open scientific/evidence dispositions

These are not exhaustive and must be rechecked against the live canonical registries before the complete manifest is frozen:

- BLK-002: no eligible matched finished-formula input → engine prediction → measured finished-formula output pairs for ENG-003/ENG-005.
- Eight datasets were recorded as deficient for finished-formula/model validation in the 2026-11-27 evidence-ledger audit; re-evaluate current records rather than copying historical counts as current truth.
- Source-specific commercial rights and archival/hash status remain incomplete for multiple EVD records; public access is not commercial permission.
- Historical engine inventory claims (59/64/97) and the 27,982 aggregate remain unverified as historical claims; 27,982 is not a verified physical-observation count.
- Supplier-grade dossiers and current-lot COA/SDS evidence must not be inferred from generic manufacturer pages or ingredient names.

## Next executable work

1. Generate a machine-readable inventory directly from the current canonical registries and enumerate each source file individually.
2. Compute source-byte SHA-256 values from the exact files and preserve explicit unresolved/blocked dispositions.
3. Reconcile the generated inventory against the Phase 4B scope domains above; independent scope audit must confirm no required category is omitted.
4. Only then freeze the actual `PHASE4B_COMPLETE` manifest and prepare isolated Pass A and Pass B executions.

**Decision:** This bootstrap inventory is a scope-control artifact only. It is not a completed manifest, AI review result, human approval, laboratory validation, or Phase 4B closure.
