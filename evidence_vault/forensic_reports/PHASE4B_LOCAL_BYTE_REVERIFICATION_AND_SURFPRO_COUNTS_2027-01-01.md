# Phase 4B — Local Byte Re-Verification & SurfPro Count Reconciliation (2027-01-01)

**Review type:** AI REVIEW — NOT HUMAN REVIEW.  
**Phase 4B:** OPEN — NOT CLOSED. **Phase 5B:** LOCKED.

## 1. Zenodo 18961871 workbook manifest cross-check

The repository contains four archived workbooks and a checksum manifest at `evidence_vault/datasets/zenodo_18961871/round4_checksum_manifest.csv`.

| File | Bytes | MD5 | SHA-256 |
|---|---:|---|---|
| `Supplementary_SolutionFlowCurves.xlsx` | 22,280 | `cd5bfd6e95fc65e412807d53935c2d96` | `90ee8648151c2df423355650db1f82420317a53d4d3de1717ea9d4b34b61d590` |
| `Supplementary_FilmThickness_v1.xlsx` | 149,923 | `bc9582baafecd6552f6014216a0844e6` | `170eb18c3c17abab7a6f45aaf8fd8ddb59d6ad3c21b76c55a6e9390e57ff7428` |
| `Supplementary_BubbleSizes_v1.xlsx` | 557,745 | `9fcfe68a37d2d92a7999569a07908854` | `9de9b8cc1775a66b26c9d40c1c5d6914ce99f2282ddb0666727acb51e0fb00ad` |
| `Supplementary_RheometerData_v2.xlsx` | 162,970 | `c9b5a9cde073eb7c58933eec37a559a6` | `073d40064a6b77c8e14aaea32f16f98b07a4283f326b1680f834437eb302db70` |

These values are cross-checked against the committed manifest. The correction-pack author reports a fresh local byte re-hash; this review did not independently recompute the binary workbook digests. The 895.5 MB `Microscope_Images.zip` is not present in the repository and remains excluded.

## 2. SurfPro S129 direct count

The committed `evidence_vault/datasets/surfpro/S129_SURFPRO.csv` was parsed directly:

- Data rows: **1,624**
- Columns: **31**
- Non-empty `SMILES`: **1,624**
- Non-empty `CASRN`: **259**
- Non-empty `CMC`: **1,395**
- Non-empty `pCMC`: **1,395**
- Non-empty `AW_ST_CMC`: **972**
- Non-empty `Gamma_max`: **672**
- Non-empty `Pi_CMC`: **744**
- Non-empty `pC20`: **657**

The 672 count directly resolves the archived CSV's non-empty `Gamma_max` count. The README's 700 count should not be used for this file.

The repository source register records MD5 `e5bcd1bbab2fc56717a3cd6a0cf1c152` and SHA-256 `316a136630ab08097454518231b952c78d65773a125627ae38d874b889b8d841`. This report cross-checks the register entry; it does not claim a fresh digest computation here.

## 3. Batch 15 duplicate CSV reconciliation — MICG-106

Two non-identical files are retained:

- `phase4b_identity_source_audit_batch15-polyquaternium-37-2026-12-08.csv`
- `phase4b_identity_source_audit_batch15-polyquaternium37-2026-12-08.csv`

They cite different source sets. Preserve both historical records. Both point to CAS 26161-33-1; CAS 9003-05-8 is a negative reference for polyacrylamide, not a substitute identity. Catalog `activeDefault 30` is not an assay/solids result. Grade remains BLOCKED pending exact-grade TDS, SDS, carrier composition and matching-lot CoA.

## 4. Aristo 9 public disclosure

The Blue Chem public listing describes Aristo 9 as a blend of 12 ingredients but does not disclose a single CAS, ingredient percentages, active-matter assay, SDS, TDS or CoA. Keep `MICG-004` as `NO_SINGLE_CAS / UNKNOWN / BLOCKED`; do not infer composition.

## 5. Scope limits

A checksum proves byte identity, not scientific applicability, reuse rights, supplier grade, or laboratory validation. SurfPro's Zenodo record-level CC BY 4.0 statement and the linked repository's CC BY-NC-SA 4.0 license remain separate signals. Commercial reuse stays blocked pending written rights-holder clarification for the exact dataset and embedded third-party material.
