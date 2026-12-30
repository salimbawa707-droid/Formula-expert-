# Phase 4B — Scope Inventory Execution Audit (2026-12-30)

**Audited source commit:** `a5f67bb8386a700b9fa18a986fb03d558396620f`  
**Workflow:** Current Release Quality Gates, run `52809190919` (#2170), completed SUCCESS.  
**Generated artifact:** `phase4b-partial-scope-inventory-a5f67bb8386a700b9fa18a986fb03d558396620f` (artifact `18264689477`).  
**Artifact ZIP SHA-256:** `a7473d2dc355398b99974f829ef9a18dc7b47f9b6d9a1d1ec1d061a64f346873`.  
**Inventory JSON SHA-256:** `fdc443d245c0f982ad146a60c8b86b6977ff8148706df51f10eda369da65ca0a`.  
**Artifact expiry:** 2027-01-13T18:06:47Z (temporary CI artifact; not durable archival).

## 1. Reproducible result

The committed generator `scripts/generate-phase4b-scope-inventory.ts` ran against the canonical vault state and enumerated:

- **480** uniquely identified repository-byte scope items.
- **81** unresolved references.
- **25** canonical evidence records.
- **8** dataset records.
- **9** canonical scientific-engine records.
- **147** forensic reports/addenda.
- **89** dataset/source archive files.
- **7** archived primary-source files.
- **10** executable gate-contract files.
- **2** active Phase 4B blockers.

Unresolved-reference classes:

| Class | Count | Interpretation |
|---|---:|---|
| `DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING` | 30 | Descriptive citations/notes need a canonical source mapping or an explicit historical/unavailable disposition. |
| `PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE` | 27 | Historical audit/source paths are absent from current `main`; do not invent replacement files. |
| `EXTERNAL_URL_REQUIRES_SOURCE_AND_LICENSE_DISPOSITION` | 24 | External sources require source-specific rights/access and archival disposition. |

The inventory records SHA-256 values from exact repository file bytes. It does not hash external source bytes, infer missing files, or mark unresolved sources complete.

## 2. Important historical path gaps

The 27 missing paths are predominantly historical references to the old `src/core/` tree and earlier `reports/audit_phase*.md` files. The current repository contains later implementations and reconciliation reports, but a current replacement must not be presented as the original historical artifact. Preserve the old reference as unresolved unless an explicit, evidence-backed crosswalk is created.

## 3. Full-scope closure is not yet authorized

This artifact is explicitly `PARTIAL_SCOPE_INVENTORY`, scope `NOT_YET_PHASE_4B_COMPLETE`. It is not the required `PHASE4B_COMPLETE` manifest and neither formal review pass has been recorded against a complete pinned manifest.

The following independent evidence gates remain open in the canonical Phase 4B records:

1. Source-specific commercial rights and exact-byte archival for multiple EVD records.
2. 112 ingredient identity candidate groups requiring authoritative source evidence; 397/430 catalog records remain outside the exact identity SSOT crosswalk.
3. Supplier-grade provenance: 0/430 grade-specific TDS/SDS/CoA/lot assays attached.
4. All eight datasets remain deficient for finished-formula/model validation; BLK-002 remains active because there are zero eligible matched finished-formula prediction/measurement pairs.
5. Historical engine-count claims and the 27,982 aggregate remain unreproduced as historical claims; 27,982 is not accepted as a verified physical-observation count.
6. Full `PHASE4B_COMPLETE` manifest, distinct Pass A and Pass B execution receipts, comparison artifact, and zero-open-discrepancy result remain pending.

## 4. Required next actions

- Reconcile each missing historical path to a current source only where equivalence can be demonstrated; otherwise preserve an explicit unavailable/historical disposition.
- Map the 30 descriptive references to canonical evidence records and the 24 external URLs to source-register rows, rights states and exact source-byte availability.
- Re-run the inventory after any mapping changes and independently audit domain completeness.
- Freeze a complete manifest only when every required item has an exact source reference and verifiable source-byte hash; do not convert missing external bytes into hashes of metadata.
- Execute Pass A and Pass B separately against the same pinned manifest and protocol, then compare results and retain all unresolved discrepancies.

**Decision:** The generator and partial inventory are reproducible and useful for scope control. **Phase 4B remains OPEN; Phase 5 remains LOCKED.** CI success does not satisfy the missing evidence, source-rights, supplier-grade or finished-formula validation requirements. No human review, supplier approval, or laboratory validation is claimed.
