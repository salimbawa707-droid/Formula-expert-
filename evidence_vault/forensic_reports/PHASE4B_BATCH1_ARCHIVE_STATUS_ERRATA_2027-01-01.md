# Phase 4B — Batch 1 Archive and Rights Status Errata (2027-01-01)

**Purpose:** Correct two archive-status statements in `PHASE4B_SOURCE_RECONCILIATION_BATCH1_2027-01-01.md` against files and checksum records already present on `main`. This is an AI repository-evidence reconciliation, not human review or rights-holder confirmation.

## 1. Allgood–Jones / Zenodo 18961871: four tabular workbooks are already archived

The Batch 1 report stated `SOURCE_BYTES_NOT_ARCHIVED` and described the four selected spreadsheet files as not yet archived. That statement is contradicted by the existing repository tree and checksum manifest.

The following files already exist under `evidence_vault/datasets/zenodo_18961871/`:
- `Supplementary_SolutionFlowCurves.xlsx` — 22,280 bytes; SHA-256 `90ee8648151c2df423355650db1f82420317a53d4d3de1717ea9d4b34b61d590`.
- `Supplementary_FilmThickness_v1.xlsx` — 149,923 bytes; SHA-256 `170eb18c3c17abab7a6f45aaf8fd8ddb59d6ad3c21b76c55a6e9390e57ff7428`.
- `Supplementary_BubbleSizes_v1.xlsx` — 557,745 bytes; SHA-256 `9de9b8cc1775a66b26c9d40c1c5d6914ce99f2282ddb0666727acb51e0fb00ad`.
- `Supplementary_RheometerData_v2.xlsx` — 162,970 bytes; SHA-256 `073d40064a6b77c8e14aaea32f16f98b07a4283f326b1680f834437eb302db70`.

These values are recorded in `evidence_vault/datasets/zenodo_18961871/round4_checksum_manifest.csv` and the source register. The Zenodo record lists these four files and their MD5 values. The 895.5 MB `Microscope_Images.zip` is not among the four archived tabular workbooks and must remain explicitly excluded unless separately retrieved and verified.

**Corrected disposition:** `FOUR_TABULAR_WORKBOOKS_ARCHIVED_AND_SHA256_RECORDED / IMAGE_ARCHIVE_NOT_ESTABLISHED_BY_THIS_MANIFEST / SCIENTIFIC_APPLICABILITY_REVIEW_STILL_REQUIRED.` Do not describe the entire 896.4 MB dataset as fully archived.

## 2. SurfPro / Zenodo 15861809: the master CSV is already present; rights metadata remains disputed

The Batch 1 report's `SOURCE_BYTES_NOT_ARCHIVED` statement is also contradicted by the existing repository file:
`evidence_vault/datasets/surfpro/S129_SURFPRO.csv` (799,214 bytes).

The source register records SHA-256 `316a136630ab08097454518231b952c78d65773a125627ae38d874b889b8d841` and Zenodo-displayed MD5 `e5bcd1bbab2fc56717a3cd6a0cf1c152`. The Zenodo landing page for record 15861809 displays that same MD5 for `S129_SURFPRO.csv`. This supports identity of the archived CSV with the file checksum displayed for that record; it does not prove that every file/version in the record or repository is archived.

**Rights require a separate correction/reconciliation.** Existing repository records are inconsistent:
- `PHASE4B_SURFPRO_RECORD_IDENTITY_AND_RIGHTS_ADDENDUM_2026-12-30.md` states that the Zenodo record displays CC BY 4.0 and the linked repository LICENSE.md displays CC BY-NC-SA 4.0; it sets the rights review to pending and commercial reuse not cleared.
- `evidence_vault/datasets/source-register.csv` currently says `CC-BY-NC-SA-4.0_REPO_LICENSE_ZENODO_RIGHTS_FIELD_BLANK`.

This errata does not choose between those conflicting descriptions. The exact record/version's authoritative machine-readable rights metadata and the license scope of each deposited file must be captured and reconciled. Until then, preserve `REVIEW_PENDING` / commercial reuse not cleared. A separate record DOI or its license must not be substituted.

**Corrected disposition:** `MASTER_CSV_ARCHIVED_WITH_RECORDED_CHECKSUM / RECORD_VERSION_AND_RIGHTS_METADATA_RECONCILIATION_OPEN / COMMERCIAL_REUSE_NOT_CLEARED.`

## 3. RheoData

No claim of source-byte archival is added for RheoData by this errata. The current repository-level MIT license is not a blanket license for the underlying datasets. Exact dataset identity, per-dataset rights, original-source provenance and archived bytes remain open.

## 4. Required next actions

1. Amend the Batch 1 report's archive-status conclusions using this errata; retain this file as the correction record.
2. Reconcile the SurfPro source-register rights string with the existing 2026-12-30 rights addendum using authoritative record metadata and file-level scope; do not clear commercial use by inference.
3. Re-run local SHA-256 verification against the exact checked-in workbook/CSV bytes when a reproducible checkout is available; preserve the existing manifest values as recorded evidence, not as a claim that this errata itself rehashed the bytes.
4. Keep all related 99-ledger entries OPEN until the full evidence, rights and applicability criteria are satisfied.

**Gate decision:** This errata corrects archive-status reporting only. It closes zero unresolved references, creates no new supplier evidence, no independent Pass A/Pass B receipt, no matched finished-formula wet-lab pairs, and no human or laboratory validation. Phase 4B remains OPEN; Phase 5 remains LOCKED.
