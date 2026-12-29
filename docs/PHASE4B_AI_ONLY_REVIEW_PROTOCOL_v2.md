# Phase 4B AI-only independent review protocol v2

**Owner-authorized review route:** two separate AI executions. A mandatory human second review is not required.
**Human review performed:** false unless a real human action is separately recorded.
**Canonical phase state:** Phase 4B remains OPEN / IN_PROGRESS until all full-scope evidence gates pass. Phase 5 remains LOCKED.

## 1. Relationship to the scientific evidence policy

This protocol supplements `docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md`. It does not weaken ingredient identity, supplier-grade, lot-specific CoA, international test-method, or laboratory evidence requirements.

Quantitative TDS/CoA evidence must use an applicable ISO, ASTM, EN, AOCS, USP, Ph. Eur., BP, JECFA, or other competent method where one exists. Store issuing body, exact identifier, edition/year, clause/method, analyte and matrix, preparation, concentration/reporting basis, units, temperature/conditions, calculation basis, limitations, and current/withdrawn/superseded status. Supplier internal methods must be labelled internal and include validation/equivalence evidence. A TDS is not a lot CoA; a reference method does not prove supplier identity or lot conformity. Missing applicability remains METHOD_UNVERIFIED or REFERENCE_ONLY.

AI review is a source and implementation audit. It is not laboratory testing, supplier certification, or model accuracy validation.

## 2. Independent execution requirements

### Pass A — source-first transcription
- Pin a source manifest before extracting source values.
- Read only the pinned source material and the approved review protocol.
- Record exact source locations, identities, units, conditions, and unresolved ambiguity.
- Write a result artifact and an execution receipt under `evidence_vault/ai_review/`.

### Pass B — independent source re-check
- Start only after Pass A has completed.
- Use a distinct, non-empty executionId.
- Re-read the same pinned source manifest independently.
- Its hash-pinned input bundle must use the minimal two-field schema `included_artifacts` and `source_manifest_sha256`, and declare exactly one included artifact: the pinned source manifest. It must not include extra metadata or Pass A's result, output, prompt, comparison, discrepancy ledger, or result path.
- Write its own result artifact and execution receipt.
- A `blindToOtherPasses` boolean is metadata only; it is not proof of isolation. The validator checks the committed input bundle and receipt bytes.

Both passes record:
- executionId, start and completion timestamps;
- sourceManifestRef and sourceManifestSha256;
- inputBundleRef and inputBundleSha256;
- protocolVersionRef and protocolVersionHash;
- resultArtifactRef and resultSha256;
- executionReceiptRef and executionReceiptSha256;
- reviewer model identity and manifest item IDs reviewed.

Execution receipts must be hash-pinned JSON whose execution ID, timestamps, input-bundle hash, protocol hash, source-manifest hash, and result hash exactly match the pass record. Each receipt declares `allowedInputRefs` as exactly the pinned source-manifest path; Pass B additionally declares Pass A's result path in `excludedArtifactRefs`. Receipts provide auditable declared-process provenance; they do not cryptographically attest a provider's hidden context or internal execution environment.

## 3. Chronology and discrepancy comparison

- Pass A completion must precede Pass B start strictly.
- Each pass completion must not precede its own start.
- Both result artifacts must exist and match their SHA-256 hashes before a discrepancy comparison artifact may be accepted.
- The comparison artifact must pin both result hashes and have a timestamp later than Pass B completion.
- Disagreements remain explicit ledger entries. No reviewer may silently choose a convenient value.

## 4. Derived metrics — never trust submitted percentages

The hash-pinned source manifest must explicitly declare `scope: "PHASE_4B_COMPLETE"` and contain the authoritative, non-empty checklist:
`{ "scope": "PHASE_4B_COMPLETE", "items": [{ "id": "...", "sourceRef": "...", "sourceSha256": "...", "required": true }] }`. Item IDs must be unique and every item must carry a source reference, SHA-256, and required/optional disposition.

Each pass result contains `reviewed_item_ids`. Coverage is computed from the number of required manifest items reviewed by **both** passes divided by all required manifest items. A submitted `coveragePct` is accepted only when it equals this derived value.

The comparison artifact contains the discrepancy ledger. Unresolved discrepancy count is computed from ledger entries whose status is `OPEN`. A submitted discrepancy count is accepted only when it equals the derived ledger count.

Unknown item IDs, duplicate checklist IDs, missing required items, mismatched manifest records, and unreviewed required items fail closed. A 100% user-entered claim cannot override incomplete checklist evidence.

## 5. Artifact integrity and path safety

All manifest, protocol, input-bundle, result, receipt, and comparison artifacts must be under `evidence_vault/ai_review/`. The validator recomputes SHA-256 from committed bytes.

Path validation must:
- reject absolute paths and traversal;
- reject symlinks at every component, including links resolving outside the vault;
- verify resolved real paths remain under the trusted review-vault root;
- require regular files;
- reject missing or hash-mismatched artifacts.

## 6. Human review truthfulness and phase gates

- Always preserve `humanReviewPerformed: false` for the AI-only route.
- Never label an AI execution as a human reviewer or human sign-off.
- Human confirmation may remain an optional separate route; it is not a prerequisite for the AI dual-pass route.
- A recorded human rejection cannot be overridden by AI.
- Phase 4B remains OPEN while its canonical record is IN_PROGRESS or any evidence/checklist/discrepancy gate remains incomplete.
- Phase 5 remains LOCKED until the complete Phase 4B gate and all existing provenance, accounting, ledger, dataset, audit, and blocker gates pass.
- Do not generate synthetic execution IDs, receipts, result artifacts, supplier documents, CoAs, or laboratory measurements to force closure.

## 7. Regression requirements

Negative tests must reject:
1. identical or missing execution IDs;
2. Pass B input bundle containing Pass A's result or any artifact beyond the pinned source manifest;
3. missing or mismatched execution receipt hashes or receipt metadata;
4. Pass B starting before Pass A completion;
5. unreviewed required manifest items while a caller claims 100% coverage;
6. symlink escape from the AI review vault;
7. source-manifest, protocol, input-bundle, result, or comparison hash mismatch;
8. discrepancy comparison before both result artifacts exist.

The validator must remain safe when the persisted canonical review state is IN_PROGRESS with no review artifacts. In that state, it reports the gate as not closed and does not demand or fabricate future artifacts.
