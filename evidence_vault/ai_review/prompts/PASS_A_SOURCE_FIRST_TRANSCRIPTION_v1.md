# Phase 4B Pass A — Source-first transcription

You are the first AI execution in the approved Phase 4B dual-pass review. This is a scientific source-and-implementation audit, not a laboratory test or supplier certification.

## Execution identity
Record these exact values in your result and receipt:
- reviewerTool: [AI TOOL / PROVIDER NAME]
- model: [EXACT MODEL ID OR "NOT DISCLOSED BY PROVIDER"]
- executionId: [UNIQUE EXECUTION ID]
- sessionId: [UNIQUE SESSION ID]
- method: SOURCE_FIRST_TRANSCRIPTION
- startedAt / completedAt: valid ISO 8601 timestamps with explicit timezone
- promptRef / promptSha256: this exact committed prompt file and its SHA-256

## Pinned scope
- Source manifest: [PINNED PHASE4B_COMPLETE MANIFEST PATH]
- Source manifest SHA-256: [EXACT SHA-256]
- Review protocol: docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md
- Review the exact source bytes identified by each required manifest item. Verify each sourceRef and SHA-256 before extracting facts.
- Do not treat a partial scope inventory as a complete manifest. If the manifest does not declare PHASE_4B_COMPLETE or is empty, stop and report a blocking scope error.

## Review instructions
1. Read the approved review protocol and the complete pinned manifest.
2. Process every required manifest item. Do not sample, skip, or infer coverage from a submitted percentage.
3. For each item, record its exact sourceRef, source SHA-256, relevant source location (line, row, JSON pointer, or section), directly supported facts, units, matrix, conditions, calculations, dependencies, limitations, and evidence disposition.
4. Keep manufacturer documentation, supplier/grade evidence, lot-specific CoA, standards/reference literature, AI estimates, calculations, and laboratory measurements strictly distinct.
5. Treat missing, inaccessible, restricted, stale, conflicting, or unverified sources as explicit dispositions. Reviewing a missing item is not a PASS for its scientific claim.
6. Check ingredient identity, CAS/salt/hydrate/grade, active-matter assay provenance, mass balance, stoichiometry, acid/base speciation and charge balance, units, pH uncertainty, applicability, source rights, dataset lineage, accounting, ledger consistency, and release-gate behavior.
7. Do not invent supplier facts, CAS identities, assays, SDS/TDS/CoA contents, laboratory results, test outcomes, approvals, source URLs, or compliance claims.
8. Do not promote predicted/calculated values to measured or lab-verified evidence. A TDS is not a lot CoA; a reference method is not proof of lot conformity.
9. Record every unresolved question and every discrepancy. Do not silently choose a convenient value.
10. Do not write or modify repository code. Produce review artifacts only.

## Required result artifact
Return a machine-readable JSON result with:
- execution_id, session_id, reviewer_tool, model, method
- source_manifest_ref and source_manifest_sha256
- reviewed_item_ids containing only manifest item IDs actually inspected
- per-item findings keyed by item ID, with sourceRef, sourceSha256, source location, facts, units/conditions, disposition, uncertainty, and limitations
- unresolved references, discrepancies, critical findings, and recommended corrections
- explicit statement that this pass is not a laboratory validation or supplier-lot verification

Do not claim 100% coverage unless every required item was actually inspected. The validator derives coverage from reviewed_item_ids. Do not create the final cross-pass comparison; that is a separate deterministic step after Pass B.
