# Phase 4B — Runtime Artifact Integrity Gate Hardening (2026-12-30)

**Status:** IMPLEMENTED IN REVIEW; NOT YET MERGED  
**Review type:** AI code-path audit; **AI REVIEW — NOT HUMAN REVIEW**.  
**Phase 4B:** OPEN. **Phase 5:** LOCKED.

## Finding

The Phase 5 predicate `canUnlockPhase5()` in `src/utils/vault/vaultLogic.ts` called the semantic `validatePhase4BAIReview()` function. That semantic validator checked the structure of hashes, paths, pass records, and review metadata, but did not read the committed artifact bytes.

Actual byte-level checks existed in `scripts/validate-phase4b-ai-review-artifacts.ts`, which verifies the pinned manifest, protocol, input bundles, results, execution receipts, source-file hashes, and safe non-symlink paths. However, the runtime semantic predicate did not require evidence that this byte-level validator had passed.

The UI component `src/components/vault/RoadmapView.tsx` calls `canUnlockPhase5()` to display the current gate reason. It does not itself perform an artifact-byte check or execute Phase 5.

## Change

A required field was added to `AIReviewGateRecord`:

- `artifactIntegrityStatus: 'NOT_VERIFIED' | 'VERIFIED'`
- Initial Phase 4B state is explicitly `NOT_VERIFIED`.
- `validatePhase4BAIReview()` now fails closed unless the field is `VERIFIED`.
- The exact-head CI artifact validator still independently verifies actual committed bytes and rejects a PASSED review whose pinned artifacts or source files do not match.
- Positive semantic test fixtures now require the explicit integrity state; a negative regression case verifies that `NOT_VERIFIED` blocks Phase 5.
- The artifact-validator test verifies that a review marked `NOT_VERIFIED` fails even when its other review metadata is structurally valid.

## Trust boundary

`VERIFIED` is not a human approval and is not laboratory validation. It is a required CI-attested state marker: the same exact commit must pass the artifact-byte validator before it can be merged. A text hash or syntactically valid receipt alone is insufficient.

The artifact validator continues to read and hash actual files from the checked-out repository. This patch does not create synthetic review artifacts, populate review passes, or mark the current Phase 4B review as PASSED.

## Current-main integration note

The SurfPro metadata and license correction merged as main commit `0f59d9062d02fdb518a507dbb5e4cb16a166711a`; the subsequent CurveClaw/RheoData software-license corrections merged as main commit `bec8c8e5af2012643f2a362b5f528630d62997c7`. This change touches separate Phase 4B evidence records; the artifact-integrity gate changes are in the AI-review schema, validator, and regression tests. The Android WebView instrumentation timeout adjustment is now also present on main. Re-run all seven gates against the updated main base before merge.

## Validation still required

- Full TypeScript regression suite.
- Evidence syntax/regression/fail-closed gate.
- Typecheck and production build.
- P1 Phase 6 lab evidence regression suite.
- Production server health smoke test.
- Capacitor Android debug APK.
- Confirm all seven checks correspond to the exact PR head before merge.

**Gate statement:** This is a fail-closed integrity improvement. It does not close Phase 4B, unlock Phase 5, claim human review, or establish laboratory validation.
