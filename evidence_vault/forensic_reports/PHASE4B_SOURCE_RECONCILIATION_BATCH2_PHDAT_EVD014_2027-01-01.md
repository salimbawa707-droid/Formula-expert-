# Phase 4B Source Reconciliation — Batch 2: PhDat and EVD-014 Asano (2027-01-01)

**Review type:** AI REVIEW — NOT HUMAN REVIEW.  
**Repository baseline:** `main` at `868c62e55caea165629670c0a9e3bf3cefea43fe`.  
**Scope:** Two primary-source archive records with temporary CI artifacts; this is not a supplier-grade or laboratory validation review.  
**Gate:** Phase 4B OPEN; Phase 5B LOCKED.

## 1. PhDat — Figshare item 29071202, version 4

| Field | Repository-recorded evidence |
|---|---|
| Article | Rummel et al., Scientific Data; DOI 10.1038/s41597-025-06306-9 |
| Dataset locator | https://figshare.com/articles/dataset/PhDat/29071202 |
| Publisher statement | The publisher Data Availability statement explicitly says the PhDat dataset is available under CC BY 4.0; attribution is required. |
| Figshare API license field | Empty/null in the recorded reacquisition; the license basis is the publisher statement, not an invented API value. |
| Source file | `PhDat.json`, 112,738,787 bytes |
| MD5 | `cbad98c7b20313586fb4183a4e88e539` |
| SHA-256 | `748a29d08341bd8e868247d609401301495e24b3c1d88ed3b0ec065e2cdb12f3` |
| Temporary archive | Actions artifact 18257118238, workflow run 52791441885; recorded expiry 2027-03-30T16:26:18Z |
| Durable raw-byte archive | **NOT ESTABLISHED** — manifest explicitly records `persistentRawBytesInGit: false`. |

**Disposition:** Bibliographic identity and publisher-stated CC BY 4.0 basis are mapped. Historical file size and digests are recorded as verified in the temporary reacquisition artifact. The present repository does not contain the 112.7 MB raw JSON. Therefore the source is not durably archived, and this review does not claim a fresh re-hash of the artifact bytes.

**Reproducibility control:** `evidence_vault/scripts/acquire_phdat_dataset.py` reacquires the official Figshare metadata and source file, enforces a 150 MB file cap, checks the Figshare-supplied MD5 when present, computes SHA-256, and audits JSON structure. `.github/workflows/phase4b-phdat-reacquisition.yml` uploads the source and audit outputs as a 90-day artifact. The workflow's temporary artifact is not a durable archive and must not be described as one.

**Scientific limits retained:** 143 records (99 complete, 44 incomplete), 1,896,776 temperature/composition point rows and 15,785,160 phase-probability values are recorded in the manifest. The audit records zero confirmed ingredient-identity joins and zero formula-validation-eligible records. This dataset is auxiliary aqueous surfactant phase-behavior evidence only; it does not validate cleaning, soil removal, hard-water chelation, foam half-life, or a finished detergent formula.

## 2. EVD-014 — Asano et al. (2025), J-STAGE publisher PDF

| Field | Repository-recorded evidence |
|---|---|
| Article | *Study of Foam in Dishwashing Detergents: Effect of Nonionic Surfactant Addition on Foam Formation* |
| DOI / publisher | 10.5650/jos.ess24197; https://www.jstage.jst.go.jp/article/jos/74/4/74_ess24197/_article/-char/en |
| Article-level license | CC BY 4.0, stated on the publisher page and displayed in the publisher PDF; attribution required. |
| Publisher PDF | 922,286 bytes; 8 pages |
| MD5 | `82051fb9d437014b63e17460af2a2b49` |
| SHA-256 | `6592d158e15f7c8a97209bf036c52c694bc335db765200a791e6bcaa4634bf16` |
| Temporary archive | Actions artifact 18260835061, workflow run 52796776940; recorded expiry 2027-03-30T16:56:06Z |
| Durable raw-byte archive | **NOT ESTABLISHED** — manifest explicitly records `persistentGitBinaryPin: false`. |

**Disposition:** Article identity, publisher-hosted PDF identity and article-level CC BY 4.0 notice are mapped. The archived PDF is the article, not unpublished raw experimental data. The temporary artifact is not a durable Git archive. This review did not independently download and re-hash the PDF bytes.

**Reproducibility control:** `evidence_vault/scripts/acquire_evd014_asano_article.py` checks the publisher page for title, DOI, page range and CC BY notice; validates the PDF signature, 8-page count, title and DOI; then computes MD5/SHA-256. Its workflow uploads the PDF and manifest as a 90-day artifact. These controls support repeatable acquisition, not permanent preservation.

**Scientific limits retained:** Applicability is limited to the reported aqueous AES/DDAO systems and reported foam-formation observables. It does not establish unpublished raw-data availability, foam half-life, hard-water chelation, laundry performance, or finished-formula validation.

## 3. Cross-source decision and required actions

| Gate | PhDat | EVD-014 Asano |
|---|---|---|
| Primary source identity mapped | YES | YES |
| Rights basis recorded | Publisher Data Availability CC BY 4.0 | Publisher article-page/PDF CC BY 4.0 |
| Historical byte identity recorded | YES; not re-hashed in this review | YES; not re-hashed in this review |
| Raw source durably archived in Git | NO | NO |
| Temporary CI artifact only | YES | YES |
| Unpublished/raw experimental data acquired | Not established | NO |
| Finished-formula validation eligible | NO | NO |

1. Preserve the source manifests and acquisition scripts; do not relabel CI artifacts as permanent archives.
2. Before either source can satisfy a durable-archive requirement, establish a persistent, access-controlled archive location, preserve the exact original bytes and manifest, independently recompute hashes after retrieval, and record the retention/access policy. Do not commit a 112.7 MB binary to Git merely to make the status appear closed.
3. Keep publisher article/dataset license statements distinct from rights in unpublished/raw data and from any third-party content embedded in the sources.
4. Keep scientific applicability restricted to the source's actual system and observables. Do not use either source as a matched finished-formula prediction/measurement pair for BLK-002.
5. Do not close any supplier-grade, matching-lot CoA, independent blind Pass A/Pass B, historical-code, or wet-lab gate based on this batch.

## 4. Batch 2 outcome

**Two records reconciled at source-identity and archive-status level; zero durable-archive gates closed; zero supplier or laboratory gates closed.** No historical checksum was represented as freshly recomputed in this review. No source rights beyond the stated publisher license basis are inferred.

**Phase 4B remains OPEN. Phase 5B remains LOCKED.**
