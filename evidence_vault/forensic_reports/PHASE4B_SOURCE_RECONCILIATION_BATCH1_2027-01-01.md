# Phase 4B — Source Reconciliation Batch 1 (2027-01-01)

**Scope:** first-pass identity, rights, scientific-applicability and archival review for three source families already present in the unresolved-reference inventory: SurfPro/S129, RheoData, and the Allgood–Jones household-detergent foam/rheology dataset.

**Phase state:** Phase 4B remains OPEN; Phase 5 remains LOCKED. This report is a source-reconciliation work product, not a complete manifest, independent AI review receipt, supplier evidence, or laboratory validation.


**Archive-status correction (2027-01-01):** This report is superseded only on the specific SurfPro and Allgood–Jones archive-status points by `PHASE4B_BATCH1_ARCHIVE_STATUS_ERRATA_2027-01-01.md`. The corrected statements above reflect repository presence and recorded checksums, not a fresh local re-hash. RheoData remains unarchived in this review. No 99-ledger entry is closed by this correction.

## Audit rules

1. A DOI or public URL establishes a locator, not possession of the source bytes.
2. A repository-level software license is not automatically a license for every dataset, third-party figure, paper, or record referenced by that repository.
3. A Zenodo record's rights field applies to that record's deposited files as declared by its depositor; do not transfer rights from a similarly named or earlier record.
4. Record-level MD5 values displayed by a repository are useful integrity metadata but are not a substitute for retrieving the exact bytes and calculating SHA-256 locally.
5. Literature measurements, model imputations, and predictions must remain distinct. None of these sources validates the performance of a finished detergent formula.
6. No row is marked resolved in the 99-reference ledger by this report.

## 1. SurfPro / S129 surfactant-property database

### Identity and version separation

- Zenodo record: [10.5281/zenodo.15861809](https://doi.org/10.5281/zenodo.15861809), titled **S129 | SURFPRO | Surfactant Property (SURFPRO) Database**, version NORMAN-SLE-S129 0.1.1, published 2025-07-11 and modified 2025-12-04. Its live record page identifies it as a dataset, links publication DOI [10.1039/D4DD00393D](https://doi.org/10.1039/D4DD00393D), and points to the BigChemistry-RobotLab/SurfPro repository. The page's description separately names dataset DOI [10.5281/zenodo.15750784](https://doi.org/10.5281/zenodo.15750784), which is a distinct identifier from the record's own DOI 15861809; preserve this cross-reference as a metadata identity discrepancy until its relationship is verified.
- The current SurfPro repository README distinguishes the original database description (1,624 structures; 1,395 pCMC; 972 air-water surface-tension-at-CMC) from a later SurfProV2 update notice (1,504 structures; 1,360 pCMC; 932 air-water surface-tension-at-CMC; 700 Gamma-max). However, the same README's detailed property-count table lists 672 Gamma-max, not 700, and 657 pC20. Treat the 700-versus-672 Gamma-max discrepancy as unresolved; do not choose one count without pinning the exact CSV/release and independently counting valid non-missing measurements. The README also distinguishes the literature-curated source CSV from train/test splits and the imputed database.
- The repository README says 977 structures with incomplete measured properties have values imputed by model predictions and uncertainties in `surfpro_imputed.csv`. These are predictions, not experimental measurements.
- The current repository `LICENSE.md` content begins **Attribution-NonCommercial-ShareAlike 4.0 International**. The fetched GitHub blob identifier for that file was `7cdbe0b482f604a06a0988dad8877ae8d9257f7d`. This is a Git blob SHA, not a SHA-256 digest of archived source bytes.
- A separate Zenodo record, [10.5281/zenodo.15750785](https://doi.org/10.5281/zenodo.15750785), is also titled S129/SURFPRO and displays CC BY 4.0. It is a different record/version identifier. Its CC BY 4.0 declaration must **not** be copied onto record 15861809.
- The live Zenodo record page for 15861809 explicitly displays **Creative Commons Attribution 4.0 International (CC BY 4.0)** in its Rights section. This is a positive record-level declaration for the deposited record files and is distinct from the SurfPro GitHub repository's CC BY-NC-SA 4.0 code/repository license signal. Do not transfer the repository license to the Zenodo files or vice versa. CC BY 4.0 generally permits commercial reuse with attribution and other license conditions, but embedded third-party source material may carry separate rights; inspect file-level/source-paper provenance before asserting blanket commercial clearance. A separate record [10.5281/zenodo.15750785](https://doi.org/10.5281/zenodo.15750785) also displays CC BY 4.0 but is not the same DOI as 15861809 or the 15750784 cross-reference above.

### Scientific applicability

- Appropriate limited use: source-attributed pure-component surfactant properties such as CMC/pCMC and surface-tension-derived properties, with the original compound identity, measurement conditions, source DOI and measured-versus-imputed status preserved.
- Not appropriate: using an imputed SurfPro value as a measured property; transferring a pure-component property directly to a commercial blend; or treating SurfPro as evidence of finished-formula cleaning, soil removal, hard-water tolerance, fabric safety, foam persistence or product stability.
- The Zenodo record itself declares CC BY 4.0 for its deposited files; any use must preserve attribution and license conditions. Rights in embedded third-party source material and the separate repository code remain independently scoped and may still require review.

### Disposition

**IDENTITY_MAPPED / MASTER_CSV_PRESENT_IN_REPOSITORY_WITH_RECORDED_SHA256 / DOI_CROSS_REFERENCE_AND_PROPERTY_COUNT_DISCREPANCIES_OPEN / RIGHTS_SCOPE_RECONCILIATION_OPEN.** The repository contains `evidence_vault/datasets/surfpro/S129_SURFPRO.csv` (799,214 bytes); its recorded SHA-256 is `316a136630ab08097454518231b952c78d65773a125627ae38d874b889b8d841`. This report did not independently recompute that digest. Keep the corresponding inventory rows OPEN. Required next evidence: resolve the 15861809-to-15750784 DOI cross-reference; pin exact record/version and file list; independently re-hash the checked-in bytes; review embedded third-party source rights; and preserve measured versus imputed values.

## 2. RheoData repository

### Identity and provenance model

- Candidate repository: [https://github.com/rheopy/rheodata](https://github.com/rheopy/rheodata), described by its README as a repository/library for published rheological data.
- The README describes a dataset structure with a `dataset.yaml` and `data.csv` per dataset. Metadata includes the source paper/DOI, figure, sample, experiment, provenance origin, measurement type, geometry, temperature, protocol and units.
- The README distinguishes native instrument values from values digitised from published figures and describes validation of required metadata, CSV columns, numeric values and sample identifiers.
- GitHub currently displays an MIT license for the repository. This is a repository-level licensing signal for the repository's licensed material/code; it does not establish that every underlying third-party dataset, digitised figure, article table or measurement has been relicensed under MIT. Rights must be checked per dataset and original source.
- The historical labels “RheoData Specification 1.0” and “v0.8.1” are not established by the current README alone. A current repository state cannot silently replace a missing historical release snapshot.

### Scientific applicability

- Appropriate limited use: method-aware rheology reference data when the exact dataset's sample identity, native/digitised provenance, geometry, temperature, protocol, units and source citation are retained.
- Not appropriate: merging incompatible geometries or protocols into a single benchmark without justified harmonisation; treating digitised values as native instrument output; or using rheology datasets as direct evidence of detergent cleaning efficacy or universal viscosity/foam performance.
- Each dataset requires its own applicability and rights decision. A schema-compliant dataset is not automatically a scientifically comparable dataset.

### Disposition

**REPOSITORY_IDENTITY_MAPPED / CODE_LICENSE_SIGNAL_PRESENT / DATASET_RIGHTS_AND_HISTORICAL_VERSION_UNRESOLVED / SOURCE_BYTES_NOT_ARCHIVED.** Keep associated inventory rows OPEN. Required next evidence: exact repository commit/tag; exact dataset paths and source paper links; per-dataset license/permission; archived YAML/CSV bytes and SHA-256; and an applicability record for each dataset selected.

## 3. Allgood and Jones (2026) household-detergent foam/rheology dataset

### Identity, record rights and deposited files

- Zenodo record: [10.5281/zenodo.18961871](https://doi.org/10.5281/zenodo.18961871), **Rheometer methods for characterising and comparing foams: an example using household detergents [dataset]**, version v1, published 2026-07-02. The record identifies Ceri Allgood and Thomas Jones and links the supporting data to their 2026 *Rheologica Acta* paper.
- The Zenodo record explicitly displays **Creative Commons Attribution 4.0 International (CC BY 4.0)** in its Rights section. Preserve attribution and the record/version citation when using files under that declaration.
- The record describes five deposited files (total displayed size 896.4 MB):
  - `Microscope_Images.zip`, 895.5 MB; displayed MD5 `b0ae3ce3c90f074361e4f72c9230a5f6`.
  - `Supplementary_BubbleSizes_v1.xlsx`, 557.7 kB; displayed MD5 `9fcfe68a37d2d92a7999569a07908854`.
  - `Supplementary_FilmThickness_v1.xlsx`, 149.9 kB; displayed MD5 `bc9582baafecd6552f6014216a0844e6`.
  - `Supplementary_RheometerData_v2.xlsx`, 163.0 kB; displayed MD5 `c9b5a9cde073eb7c58933eec37a559a6`.
  - `Supplementary_SolutionFlowCurves.xlsx`, 22.3 kB; displayed MD5 `cd5bfd6e95fc65e412807d53935c2d96`.
- The record description identifies microscope film-width images, bubble outlines, bubble-size measurements, film-thickness measurements, amplitude/frequency sweeps, constant-shear-rate tests, and flow curves for washing-up-liquid solutions and pure water.
- This review did not download the Zenodo files directly. However, four selected tabular workbooks are already present in the repository archive with recorded byte counts and SHA-256 values; those digests were not independently recomputed in this review. The displayed MD5 values remain record metadata, not a substitute for a fresh local re-hash.

### Scientific applicability

- Appropriate limited use: the study's specified foam/rheometer methods and the measurements for its published sample systems, retaining file, sample, geometry, timing, temperature, instrument and protocol context where available.
- Not appropriate: treating the study as a universal detergent benchmark, a direct cleaning/soil-removal test, proof of hard-water performance, or validation of another finished formula. Its household-detergent foam/rheology measurements do not supply eligible matched prediction/measurement pairs for the project's BLK-002 finished-formula validation gate.
- CC BY 4.0 is a positive record-level rights declaration, but source-byte identity and local archival integrity remain outstanding.

### Disposition

**RECORD_IDENTITY_MAPPED / RECORD_LICENSE_DECLARED_CC_BY_4_0 / FOUR_TABULAR_WORKBOOKS_PRESENT_WITH_RECORDED_SHA256 / IMAGE_ARCHIVE_NOT_ESTABLISHED / LIMITED_METHOD_APPLICABILITY.** Four selected workbooks are already present under `evidence_vault/datasets/zenodo_18961871/`, with byte counts and SHA-256 values recorded in `round4_checksum_manifest.csv`; this report did not independently recompute those digests. The 895.5 MB `Microscope_Images.zip` is not established as archived by that manifest. Keep corresponding inventory rows OPEN until workbook bytes are independently re-hashed, the image-archive scope is explicitly resolved, and selected files are mapped to a narrowly defined method-use case.

## Batch 1 decision and next actions

| Source family | Identity | Rights status | Exact bytes + SHA-256 | Scientific use |
|---|---|---|---|---|
| SurfPro / S129 15861809 | Mapped | Zenodo record declares CC BY 4.0; repository NC-SA signal is separate; third-party rights scoped separately | Master CSV present; recorded SHA-256 not re-computed in this report | Pure-component reference only; predictions separate; count/DOI discrepancies and rights scope open |
| RheoData | Current repository mapped | MIT repository signal; underlying dataset rights unresolved | Not archived | Dataset-specific rheology reference only |
| Allgood–Jones 18961871 | Mapped, v1 | Zenodo record declares CC BY 4.0 | Four tabular workbooks present with recorded SHA-256; image archive not established | Specific foam/rheology method and sample data only |

1. Obtain exact Zenodo metadata and file manifests for each pinned record/version; resolve the 15861809 page's 15750784 dataset-DOI cross-reference.
2. Retrieve the exact source bytes selected for SCI-LAB, calculate SHA-256 locally, and store immutable source copies with record DOI, version, filename, size, retrieval date and rights metadata.
3. For SurfPro, preserve the 15861809 CC BY 4.0 record declaration separately from the repository's NC-SA signal and any third-party source rights; resolve the 15750784 DOI cross-reference and the README's 700-versus-672 Gamma-max count discrepancy using pinned source bytes.
4. For RheoData, pin a commit/tag and review rights for each underlying dataset and its original paper/figure.
5. Add evidence-register crosswalks only after the source bytes and rights/applicability decisions are pinned. Until then, preserve OPEN status.

**Conclusion:** This batch improves source identity and applicability control but closes **zero** Phase 4B unresolved references. It creates no supplier TDS/SDS/CoA, no lot assay, no lab measurement, no independent Pass A/Pass B receipt, and no human review. Phase 4B remains OPEN; Phase 5 remains LOCKED.
