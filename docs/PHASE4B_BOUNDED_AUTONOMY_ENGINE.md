# Phase 4B bounded autonomy engine

## Purpose

`src/services/phase4bAutonomyEngine.ts` provides a deterministic task planner and bounded runner for software-side Phase 4B work. It is intended to let the app organize and execute repeatable audit steps without allowing AI-generated statements to become evidence.

## Current integration

- Authenticated API: `POST /api/phase4b/plan`.
- Request body: `{ "evidenceState": { ...seven non-negative integer counts... } }`.
- The route validates the snapshot and returns a task plan, blockers and closure readiness.
- `runPhase4BAutomation` executes only READY tasks explicitly marked automatable and only when a handler is registered.
- Regression: `bun run test:phase4b-autonomy`, also registered in `test:all`.

## Evidence boundaries

The planner distinguishes deterministic software work from evidence that must come from outside the app:

- Identity reconciliation and source-conflict triage may be automated as bounded software tasks.
- Exact commercial-grade SDS acquisition and received-lot CoA acquisition are external evidence tasks. The generic runner cannot execute them.
- Formula applicability requires formula-specific evidence and applicable measured results.
- Phase 4B closure remains blocked unless identity/conflict gates, exact-grade SDS coverage, matching-lot CoA coverage and required formula-applicability coverage are complete.

A count in an API request is a planning snapshot, not proof that a document is genuine. Production integration must populate this snapshot from the authoritative evidence ledger and verify document metadata/content before incrementing verified counts. Never accept AI summaries, comparator documents, catalog defaults or unrelated lots as supplier/lot verification.

## Next integration steps

1. Connect the planner to the authoritative evidence queue rather than caller-supplied counts.
2. Register deterministic handlers for repository-local identity crosswalk and source-ledger reconciliation.
3. Add a dashboard that shows READY, BLOCKED, FAILED and COMPLETED tasks with evidence references.
4. Add provider adapters only after API credentials, rate limits, source capture, licensing and prompt-injection isolation are configured.
5. Keep supplier confirmation, matching-lot CoA review and wet-lab applicability gates fail-closed.

This module does not close Phase 4B, certify a formulation, or unlock Phase 5.
