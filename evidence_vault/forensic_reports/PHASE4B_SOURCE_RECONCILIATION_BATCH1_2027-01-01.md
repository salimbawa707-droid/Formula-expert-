# Phase 4B — Source Reconciliation Batch 1 (2027-01-01)

**Scope:** first-pass identity, rights, scientific-applicability and archival review for three source families already present in the unresolved-reference inventory: SurfPro/S129, RheoData, and the Allgood–Jones household-detergent foam/rheology dataset.

**Phase state:** Phase 4B remains OPEN; Phase 5 remains LOCKED. This report is a source-reconciliation work product, not a complete manifest, independent AI review receipt, supplier evidence, or laboratory validation.

## Audit rules

1. A DOI or public URL establishes a locator, not possession of the source bytes.
2. A repository-level software license is not automatically a license for every dataset, third-party figure, paper, or record referenced by that repository.
3. A Zenodo record's rights field applies to that record's deposited files as declared by its depositor; do not transfer rights from a similarly named or earlier record.
4. Record-level MD5 values displayed by a repository are useful integrity metadata but are not a substitute for retrieving the exact bytes and calculating SHA-256 locally.
5. Literature measurements, model imputations, and predictions must remain distinct. None of these sources validates the performance of a finished detergent formula.
6. No row is marked resolved in the 99-reference ledger by this report.

## 1. SurfPro / S129 surfactant-property database

### Identity and version separation

- Candidate Zenodo record: [10.5281/zenodo.15861809](https://doi.org/10.5281/zenodo.15861809), titled **S129 | SURFPRO | Surfactant Property (SURFPRO) Database**. The retrieved record metadata identifies it as a dataset, links the related publication DOI [10.1039/D4DD00393D](https://doi.org/10.1039/D4DD00393D), and points to the BigChemistry-RobotLab/SurfPro repository. Record metadata reports creation on 2025-07-11 and modification on 2025-12-04.
- The SurfPro repository README describes the database and its later SurfProV2 update. It states that the updated database contains 1,504 structures, 1,360 pCMC measurements, 932 air-water surface-tension-at-CMC measurements and 700 Gamma-max measurements. The README also distinguishes the literature-curated source CSV from train/test splits and the imputed database.
- The repository README says 977 structures with incomplete measured properties have values imputed by model predictions and uncertainties in `surfpro_imputed.csv`. These are predictions, not experimental measurements.
- The current repository `LICENSE.md` content begins **Attribution-NonCommercial-ShareAlike 4.0 International**. The fetched GitHub blob identifier for that file was `7cdbe0b482f604a06a0988dad8877ae8d9257f7d`. This is a Git blob SHA, not a SHA-256 digest of archived source bytes.
- A separate Zenodo record, [10.5281/zenodo.15750785](https://doi.org/10.5281/zenodo.15750785), is also titled S129/SURFPRO and displays CC BY 4.0. It is a different record/version identifier. Its CC BY 4.0 declaration must **not** be copied onto record 15861809.
- The record-level Rights field for 15861809 could not be independently re-verified from the available record rendering during this pass. An earlier reconciliation note reported a CC BY 4.0 record declaration alongside the repository's CC BY-NC-SA 4.0 license. Treat that as a rights discrepancy requiring direct record metadata and rights-holder clarification, not as commercial permission.

### Scientific applicability

- Appropriate limited use: source-attributed pure-component surfactant properties such as CMC/pCMC and surface-tension-derived properties, with the original compound identity, measurement conditions, source DOI and measured-versus-imputed status preserved.
- Not appropriate: using an imputed SurfPro value as a measured property; transferring a pure-component property directly to a commercial blend; or treating SurfPro as evidence of finished-formula cleaning, soil removal, hard-water tolerance, fabric safety, foam persistence or product stability.
- Commercial reuse is **not cleared** while the applicable dataset-level rights for the exact record/version and any embedded third-party source material remain unresolved.

### Disposition

**IDENTITY_MAPPED / RIGHTS_UNRESOLVED / SOURCE_BYTES_NOT_ARCHIVED.** Keep the corresponding inventory rows OPEN. Required next evidence: exact record-level rights metadata for 15861809; pinned record/version and file list; downloaded original file bytes; locally computed SHA-256 for each retained file; source attribution and third-party rights review; and a field-level mapping that preserves experimental versus imputed values.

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
- The exact deposited file bytes were not downloaded and archived in this pass. The displayed MD5 values are record metadata only; no SHA-256 is claimed here.

### Scientific applicability

- Appropriate limited use: the study's specified foam/rheometer methods and the measurements for its published sample systems, retaining file, sample, geometry, timing, temperature, instrument and protocol context where available.
- Not appropriate: treating the study as a universal detergent benchmark, a direct cleaning/soil-removal test, proof of hard-water performance, or validation of another finished formula. Its household-detergent foam/rheology measurements do not supply eligible matched prediction/measurement pairs for the project's BLK-002 finished-formula validation gate.
- CC BY 4.0 is a positive record-level rights declaration, but source-byte identity and local archival integrity remain outstanding.

### Disposition

**RECORD_IDENTITY_MAPPED / RECORD_LICENSE_DECLARED_CC_BY_4_0 / SOURCE_BYTES_NOT_ARCHIVED / LIMITED_METHOD_APPLICABILITY.** Keep the corresponding inventory rows OPEN until the selected original files are retrieved, SHA-256 hashed, archived with version and attribution metadata, and mapped to a narrowly defined method-use case. If only selected spreadsheets are retained rather than the 895.5 MB image archive, document that subset decision explicitly; do not imply that the full dataset was archived.

## Batch 1 decision and next actions

| Source family | Identity | Rights status | Exact bytes + SHA-256 | Scientific use |
|---|---|---|---|---|
| SurfPro / S129 15861809 | Mapped | Record-level rights unresolved; repository NC-SA signal | Not archived | Pure-component reference only; predictions separate |
| RheoData | Current repository mapped | MIT repository signal; underlying dataset rights unresolved | Not archived | Dataset-specific rheology reference only |
| Allgood–Jones 18961871 | Mapped, v1 | Zenodo record declares CC BY 4.0 | Not archived; only record MD5 values available | Specific foam/rheology method and sample data only |

1. Obtain the exact Zenodo metadata and file manifests for each pinned record/version.
2. Retrieve the exact source bytes selected for SCI-LAB, calculate SHA-256 locally, and store immutable source copies with record DOI, version, filename, size, retrieval date and rights metadata.
3. For SurfPro, resolve the 15861809 record-level license discrepancy with the rights holder; do not substitute the license from record 15750785.
4. For RheoData, pin a commit/tag and review rights for each underlying dataset and its original paper/figure.
5. Add evidence-register crosswalks only after the source bytes and rights/applicability decisions are pinned. Until then, preserve OPEN status.

**Conclusion:** This batch improves source identity and applicability control but closes **zero** Phase 4B unresolved references. It creates no supplier TDS/SDS/CoA, no lot assay, no lab measurement, no independent Pass A/Pass B receipt, and no human review. Phase 4B remains OPEN; Phase 5 remains LOCKED.
