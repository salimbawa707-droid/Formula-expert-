# Phase 4B — Master Ingredient SDS and Matching-Lot CoA Acquisition Programme

**Date:** 2026-12-05  
**Canonical catalog:** 430 unique ingredient records  
**Batch policy:** 50 ingredients per batch; 9 batches total (8 × 50, final batch 30).  
**Scope:** exact-grade supplier SDS and matching received-lot Certificate of Analysis (CoA).

## Important evidence distinction

- **SDS:** current safety data sheet for the exact supplier/manufacturer product grade. Record document number, revision/date, supplier/manufacturer, product identifier, hazard classification, handling, storage and emergency controls.
- **CoA:** certificate of analysis for the actual received lot/batch. It must identify the lot and report specification limits, numeric results, units, methods, issue/retest dates and authorized issuer.
- A generic CAS page, public reference SDS, catalog default, supplier brochure, or comparator-grade document is not an exact-grade SDS or a matching-lot CoA.
- A generic supplier SDS may support hazard screening but does not verify the actual delivered lot. A CoA from another lot or grade cannot be substituted.
- Mixtures/proprietary blends require exact product composition disclosure to the extent available and grade-specific SDS/CoA; never infer a single CAS identity for the whole blend.

## 50-record execution plan

| Batch | Catalog sequence | Planned records | Closure condition |
|---:|---:|---:|---|
| 1 | 1–50 | 50 | Exact-grade SDS + matching-lot CoA verified for all 50 |
| 2 | 51–100 | 50 | Same |
| 3 | 101–150 | 50 | Same |
| 4 | 151–200 | 50 | Same |
| 5 | 201–250 | 50 | Same |
| 6 | 251–300 | 50 | Same |
| 7 | 301–350 | 50 | Same |
| 8 | 351–400 | 50 | Same |
| 9 | 401–430 | 30 | Same |

The machine-readable queue is generated directly from `UNIVERSAL_INGREDIENTS` and the existing master supplier-evidence gate. It retains stable catalog order, ingredient ID, sequence, batch number, exact-grade SDS status, matching-lot CoA status, supplier/grade/lot fields and blockers. It does not invent or attach documents.

## Current verified baseline

The existing 430-row master supplier evidence gate initializes every ingredient with supplier SDS `NOT_PROVIDED`, matching-lot CoA `NOT_PROVIDED`, no lot assay, formula applicability `NOT_TESTED` and release `BLOCKED`. Therefore the starting baseline is:

- Catalog records: 430
- Batches: 9
- Verified exact-grade SDS: 0
- Verified matching-lot CoA: 0
- Fully documented ingredients: 0
- Completed batches: 0

These are intake-control counts, not a claim that no documents exist anywhere outside the repository.

## Required intake fields for each ingredient

1. Stable catalog ingredient ID and exact display name.
2. Manufacturer legal name and actual supplier/distributor.
3. Exact trade name, product code and grade/concentration.
4. Current SDS PDF, document number, revision and issue date.
5. Received-lot CoA PDF, lot/batch number, manufacturing/expiry or retest date.
6. Each CoA property, specification range, reported value, unit and test method.
7. Document source, received date, reviewer, verification state and mismatch notes.
8. Separate flags for SDS exact-grade match, CoA exact-lot match, identity match and assay basis.

## Release and closure rules

- Never mark a batch complete while even one ingredient lacks either required document.
- A document is `RECEIVED_UNREVIEWED` until exact product/grade/lot matching and authenticity checks are complete.
- Mark SDS `VERIFIED_FOR_EXACT_GRADE` only after exact manufacturer/product/grade and current revision are confirmed.
- Mark CoA `VERIFIED_FOR_EXACT_GRADE` only after the received lot matches and the results/methods/specification are reviewed.
- Mismatched, expired, illegible or unauthenticated files remain rejected or pending; do not infer missing assay values.
- Formula applicability and release remain separate gates. SDS + CoA alone do not prove cleaning performance, compatibility, stability or suitability in a named formula.

## Phase 4B status

This programme establishes the 430-record acquisition queue and 50-at-a-time closure controls. It does **not** claim that 430 supplier documents have been obtained. Actual SDS/CoA attachment requires the user's exact suppliers, commercial grades and received-lot documents. Phase 4B remains OPEN until all required evidence and remaining scientific/code gates are independently closed; Phase 5 remains LOCKED.
