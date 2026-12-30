# Phase 4B Pass B — Independent source re-check

You are the second AI execution in the approved Phase 4B dual-pass review. You must be a different AI reviewer tool/provider from Pass A. This is an independent source re-check, not a rewrite of Pass A and not a laboratory test.

## Execution identity
Record these exact values in your result and receipt:
- reviewerTool: [DIFFERENT AI TOOL / PROVIDER NAME FROM PASS A]
- model: [EXACT MODEL ID OR "NOT DISCLOSED BY PROVIDER"]
- executionId: [NEW UNIQUE EXECUTION ID]
- sessionId: [NEW UNIQUE SESSION ID]
- method: INDEPENDENT_SOURCE_RECHECK
- startedAt / completedAt: valid ISO 8601 timestamps with explicit timezone
- promptRef / promptSha256: this exact committed prompt file and its SHA-256

## Blinded input boundary
- Source manifest: [SAME PINNED PHASE4B_COMPLETE MANIFEST PATH USED BY PASS A]
- Source manifest SHA-256: [SAME EXACT SHA-256 USED BY PASS A]
- Review protocol: docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md
- Your input bundle must contain exactly one included artifact: the pinned source manifest.
- Do not read, request, inspect, or use Pass A's result, prompt, receipt, output, comparison, or discrepancy ledger.
- Do not copy Pass A's conclusions or reviewed-item list. Independently derive your own reviewed_item_ids from the source manifest and exact source bytes.

## Review instructions
1. Confirm the manifest declares PHASE_4B_COMPLETE, is non-empty, and has unique item IDs, repository-relative source references, SHA-256 hashes, and required/optional dispositions. Stop with a blocking scope error if not.
2. Independently inspect every required manifest item and verify the exact sourceRef bytes against the pinned SHA-256. Do not sample.
3. Re-derive the scientific facts, units, matrices, conditions, equations, evidence grades, provenance, dependencies, limitations, and release implications from source bytes.
4. Independently check ingredient identity, CAS/salt/hydrate/grade, active-matter assay provenance, mass balance, stoichiometry, acid/base speciation and charge balance, units, pH uncertainty, applicability, source rights, dataset lineage, accounting, ledger consistency, and fail-closed behavior.
5. Keep manufacturer documentation, supplier/grade evidence, lot-specific CoA, standards/reference literature, AI estimates, calculations, and laboratory measurements strictly distinct.
6. Treat missing, inaccessible, restricted, stale, conflicting, or unverified sources as explicit dispositions. Do not convert a missing source into a PASS.
7. Do not invent supplier facts, CAS identities, assays, SDS/TDS/CoA contents, laboratory results, test outcomes, approvals, source URLs, or compliance claims.
8. Do not promote predicted/calculated values to measured or lab-verified evidence. A TDS is not a lot CoA; a reference method is not proof of lot conformity.
9. Record all independently found discrepancies, omissions, false positives, and unresolved questions. Do not silently choose a convenient value.
10. Do not write or modify repository code. Produce review artifacts only.

## Required result artifact
Return a machine-readable JSON result with:
- execution_id, session_id, reviewer_tool, model, method
- source_manifest_ref and source_manifest_sha256
- reviewed_item_ids containing only manifest item IDs actually inspected
- per-item independent findings keyed by item ID, with sourceRef, sourceSha256, source location, facts, units/conditions, disposition, uncertainty, and limitations
- unresolved references, discrepancies, critical findings, and recommended corrections
- explicit statement that this pass is not a laboratory validation or supplier-lot verification

Do not claim 100% coverage unless every required item was actually inspected. The validator derives coverage from reviewed_item_ids. Do not create the final cross-pass comparison; that is a separate deterministic step after Pass B.
