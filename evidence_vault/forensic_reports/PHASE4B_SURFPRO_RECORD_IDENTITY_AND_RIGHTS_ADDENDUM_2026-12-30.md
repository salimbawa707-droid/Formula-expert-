# Phase 4B — SurfPro Record Identity & Rights Conflict Addendum (2026-12-30)

**Evidence record:** EVD-002  
**Status:** SOURCE IDENTITY CORRECTED; RIGHTS REVIEW PENDING  
**Reuse decision:** COMMERCIAL REUSE NOT CLEARED  
**Review type:** AI source inspection; **AI REVIEW — NOT HUMAN REVIEW**.

## 1. Why this addendum was required

The existing EVD-002 record described Zenodo record 15861809 as a 2024 BigChemistry-RobotLab consortium dataset, stated that the Zenodo rights field was blank, and assigned the upstream repository's CC BY-NC-SA 4.0 notice directly to the dataset.

A fresh inspection of the live Zenodo landing page shows different record metadata and an explicit license. The linked GitHub repository's LICENSE.md still contains a different license notice. The two notices must not be silently collapsed into one assumed license.

## 2. Current Zenodo record observations

Inspected record: https://zenodo.org/records/15861809

The landing page currently identifies:

- Title: **S129 | SURFPRO | Surfactant Property (SURFPRO) Database**
- Version: **NORMAN-SLE-S129 0.1.1**
- Published: **2025-07-11**
- Listed creators: Stefan L. Hödl, Luc Hermans, Pim F. J. Dankloff, Aigars Piruska, Wilhelm T. S. Huck, and William E. Robinson.
- File: `S129_SURFPRO.csv`, displayed as approximately 799.2 kB.
- Published file MD5: `e5bcd1bbab2fc56717a3cd6a0cf1c152`.
- Rights section: **Creative Commons Attribution 4.0 International (CC BY 4.0)**.
- The landing page also indicates that a newer version is available; that newer version has not been acquired or audited in this addendum.

The record description states that SURFPRO is a curated database of surfactant properties compiled from 223 literature sources. It is not one uniform automated microplate experiment. Record-level conditions and citations must be retained.

Related publication displayed by the record: Hödl et al. (2025), *Digital Discovery* 4(5), 1176–1187, DOI 10.1039/D4DD00393D. The page range was cross-checked against the Big Chemistry consortium publications list and the Robinson Group publications list; an earlier historical audit's 393–406 page range is incorrect and is superseded by this citation.

## 3. Conflicting upstream repository license

The linked repository is https://github.com/BigChemistry-RobotLab/SurfPro.

The current repository `LICENSE.md` begins with **Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**.

This conflicts with the CC BY 4.0 license displayed on the Zenodo record. The repository license may govern repository contents while the Zenodo record license may govern its deposited files, but this scope/authority distinction cannot be assumed without clarification from the rights holder. In particular, do not infer that the repository's license automatically overrides the explicit Zenodo record rights field, or that the Zenodo notice necessarily licenses every code/repository component.

**Decision:** set EVD-002 to `REVIEW_PENDING`, retain both rights evidence URLs, and block commercial reuse until written rights-holder clarification identifies the license governing the exact dataset files and the separate repository contents.

## 4. File identity and hash status

The checked-in EVD-002 master CSV is recorded as 799,214 bytes with SHA-256:

`316a136630ab08097454518231b952c78d65773a125627ae38d874b889b8d841`

The historical independent artifact audit records the same file size and SHA-256, and records MD5 `e5bcd1bbab2fc56717a3cd6a0cf1c152), matching the MD5 currently displayed by Zenodo for `S129_SURFPRO.csv`.

This supports file-byte identity with the inspected record version's published checksum. It does **not** resolve the license conflict, prove rights-holder authority, or establish that the newer version has the same bytes.

## 5. Corrections applied to EVD-002

The current vault record now:

- uses the title, listed creators, publication date, and related publication shown on the Zenodo record;
- identifies the pinned version as `NORMAN-SLE-S129 0.1.1` and records that a newer version notice remains unaudited;
- records both the Zenodo CC BY 4.0 notice and upstream GitHub CC BY-NC-SA 4.0 notice;
- sets `licenseReviewStatus: REVIEW_PENDING` rather than asserting a single governing license;
- states explicitly that commercial reuse is not cleared pending written rights-holder clarification;
- describes the database as literature-curated with record-specific conditions rather than as a uniform microplate experiment; and
- narrows supported claims to pure-component CMC/pCMC and surface-tension reference values, not mixed-formula prediction validation.

## 5A. Related repository record EVD-001 corrected

The linked SurfPro repository README identifies the project as **“SurfPro: a curated database and predictive model of experimental properties of surfactants”** and cites Hödl et al. (2025), *Digital Discovery* 4(5), 1176–1187, DOI 10.1039/D4DD00393D. It describes a literature-curated database with 1,624 structures in the publication-era dataset, a separate SurfProV2 update with 1,504 structures, train/test splits, and a distinct imputed dataset.

EVD-001 has therefore been corrected to remove unsupported claims about an automated high-throughput robotic screening paper, dynamic surface elasticity, binary anionic/nonionic synergy, and a uniform pH 7 microplate protocol. It now describes the repository as a reference database plus QSPR prediction pipeline, retains measured-versus-imputed distinctions, and records the repository's CC BY-NC-SA 4.0 notice.

The repository README states that the original publication-era version is available under the `SurfPro_release` tag. The current repository main branch and its updated SurfProV2 data must not be silently substituted for that publication-era version. Exact release/commit and data files remain to be pinned and independently inspected. EVD-001 remains `NOT_DOWNLOADED` / `UNINSPECTED`; no fresh repository dataset inspection is claimed.

## 6. Scientific applicability boundary

SURFPRO's pure-component records may provide reference inputs for ENG-002. They do not provide matched binary-mixture formula observations or Rubingh interaction beta. The dataset therefore does not validate a mixed-formula CMC predictor or establish finished-detergent performance accuracy.

The existing ENG-002 limitations and Phase 4B blockers remain in force.

## 7. Required next actions

1. Obtain written rights-holder clarification for the dataset file license and repository/code license separately.
2. Reacquire and audit the newer Zenodo version before changing the pinned source version.
3. Preserve record-level citation, temperature, and measurement-condition fields when using individual data rows.
4. Keep commercial reuse and mixed-formula validation blocked until their respective evidence requirements are met.

## 8. Source-register reconciliation (2027-01-01)

The canonical `evidence_vault/datasets/source-register.csv` row `SRC-SURFPRO-15861809` must preserve the two distinct rights signals: the Zenodo record page declares CC BY 4.0 for the deposited CSV, while the linked GitHub repository `LICENSE.md` declares CC BY-NC-SA 4.0 for repository contents. The earlier source-register wording that the Zenodo rights field was blank is superseded by the inspected record page and must not be reused. The row now records the CSV byte identity (MD5 and SHA-256) while keeping commercial ingestion blocked pending written rights-holder clarification of the exact dataset-file scope and separate repository contents. A matching hash proves byte identity only; it does not resolve rights authority or grant permission.

**Gate statement:** This addendum corrects record metadata and prevents an unsupported license conclusion. It does not close Phase 4B, create a commercial-use permission, or unlock Phase 5.
