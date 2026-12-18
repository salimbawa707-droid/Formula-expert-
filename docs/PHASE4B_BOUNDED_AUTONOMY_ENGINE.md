# Phase 4B bounded autonomy engine

## Purpose

`src/services/phase4bAutonomyEngine.ts` provides a deterministic task planner and bounded runner for software-side Phase 4B work. It organizes repeatable audit steps without allowing AI-generated statements to become evidence.

## Current integration

- Authenticated API: `GET /api/phase4b/plan`.
- The route derives its snapshot from the committed identity crosswalk, supplier evidence gate and 50-record document acquisition queue.
- Callers cannot submit evidence counts or mark documents verified through this endpoint.
- `src/services/phase4bEvidenceSnapshot.ts` reconciles ingredient IDs across the three registries and checks that SDS/CoA queue states match the supplier gate before calculating counts.
- The response includes the source label, generation timestamp, inventory reconciliation metadata, evidence counts and bounded task plan.
- Regression commands: `bun run test:phase4b-autonomy` and `bun run test:phase4b-evidence-snapshot`; both are registered in `test:all`.
- `runPhase4BAutomation` executes only READY tasks explicitly marked automatable and only when a handler is registered.

## Important source limitation

The current supplier evidence gate and document queue are committed, read-only TypeScript registries. They are not a live supplier-document database, LIMS, cloud ledger or user-editable persistence layer. The snapshot is authoritative only for the evidence states currently committed in this repository. It must not be described as real-time supplier verification. A future persisted evidence service must retain immutable document references, source/lot linkage, reviewer decisions, timestamps and audit history before it can replace these registries.

The formula-applicability scope counts only rows explicitly registered with a named formula or a non-default applicability state. An empty scope is not treated as closure-ready; the planner keeps closure blocked until at least one required applicability record exists and all required records are validated.

## Evidence boundaries

- Identity crosswalk and source-conflict counts are derived from the identity coverage and supplier evidence registries.
- Exact commercial-grade SDS and received-lot CoA counts are read only from explicit gate states; public comparators, catalog defaults and AI summaries are never promoted.
- Formula applicability requires named-formula evidence and applicable measured results.
- Phase 4B closure remains blocked unless identity/conflict gates, exact-grade SDS coverage, matching-lot CoA coverage and registered formula-applicability coverage are complete.
- Inventory mismatch, duplicate IDs or disagreement between the supplier gate and document queue causes the snapshot endpoint to fail closed with HTTP 503.

This module does not close Phase 4B, certify a formulation, or unlock Phase 5.
