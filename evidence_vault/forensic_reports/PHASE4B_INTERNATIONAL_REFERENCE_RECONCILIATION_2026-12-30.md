# Phase 4B International Reference Reconciliation — 2026-12-30

**Baseline inventory:** 473 pinned scope items and 83 unresolved entries, generated against commit `7c3fd8e98956b354070c973f21929756c708984b`. The 83 entries represent 76 distinct reference strings; repeated entries occur because one source is cited by multiple evidence/audit records.

## Purpose and decision rule

This addendum maps missing or descriptive citations to international primary sources where the identity can be verified. It does **not** treat a citation as proof of reuse rights, downloaded bytes, data integrity, scientific applicability, or historical code equivalence.

- DOI/publisher/official repository records are preferred over secondary summaries.
- Dataset, article, software, and underlying third-party data licenses are separate.
- Missing internal audit reports and source-code files cannot be recreated by citing a paper. Current code paths below are candidates only unless explicitly stated otherwise.
- No price is “confirmed” without a supplier quote, invoice, contract extract, or licensed index record containing grade, region, date, currency, Incoterm and validity.
- Phase 4B remains OPEN; Phase 5 remains LOCKED.

## 1. Scientific and bibliographic references (25 source-reference entries)

| Existing record / description | International primary reference | Disposition |
|---|---|---|
| SurfPro paper, Hödl et al. (2025) | https://doi.org/10.1039/D4DD00393D | Article identity verified. Pure-component surfactant-property evidence only; not finished-formula validation. |
| SurfPro dataset / Zenodo 15861809 | https://zenodo.org/records/15861809 | Dataset identity verified and linked to the paper. Repository LICENSE.md says CC BY-NC-SA 4.0 while Zenodo page displays CC BY 4.0; commercial reuse NOT CLEARED pending rights-holder clarification. |
| Quarantined DOI/PMC mismatch (EVD-004) | https://pubmed.ncbi.nlm.nih.gov/38852350/ | DOI 10.1016/j.jcis.2024.06.012 identifies “Si-doped carbonized polymer dot as robust hydrophilic coating using for high efficiency antifogging”, not detergent chelation. PMC11222379 is a different record. Prior chelation claims remain withdrawn. |
| RheoData Specification 1.0 | https://github.com/rheopy/rheodata | Current repository README documents provenance-aware rheology datasets and schema. “Specification 1.0” and historical v0.8.1 snapshot are not independently established. Current main LICENSE is MIT; historical-tag/data rights remain pending. |
| Allgood & Jones household-detergent foam/rheology dataset | https://doi.org/10.5281/zenodo.18961871 | Dataset identity mapped. Use for descriptive foam/rheology methods only; it does not supply matched formula-specific predictions and observations. |
| PhDat / Rummel et al. paper and Figshare item | https://doi.org/10.1038/s41597-025-06306-9 ; https://api.figshare.com/v2/articles/29071202 | Article and data locator mapped. Exact v4 source reacquired from Figshare and verified (112,738,787 bytes; MD5 cbad98c7b20313586fb4183a4e88e539; SHA-256 748a29d08341bd8e868247d609401301495e24b3c1d88ed3b0ec065e2cdb12f3) in CI run 52791441885. Publisher Data Availability statement explicitly says CC BY 4.0; Figshare API license fields were null. Raw source is currently in 90-day artifact 18257118238, not durably archived in Git. |
| CurveClaw | https://github.com/RummelF/CurveClaw/blob/main/LICENSE | BSD 2-Clause applies to CurveClaw code. It does not automatically license third-party datasets/assets. |
| NIST Chemistry WebBook / SRD 69 | https://webbook.nist.gov/chemistry/ ; https://www.nist.gov/open/license | Source identity verified. NIST states SRD compilations may be copyright-protected under 15 USC 290e. Citation is not blanket permission to redistribute data. |
| PubChem PUG-REST | https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest ; https://www.ncbi.nlm.nih.gov/home/about/policies/ | API identity verified. NCBI places no general restriction on molecular data it hosts, but submitter/contributor rights may remain; review provenance per record. |
| OpenAlex metadata graph | https://help.openalex.org/data/licenses/ | OpenAlex's own metadata/database is CC0. Linked publications and each hosted full-text copy retain separate rights. |
| Kosior et al. foam dataset | https://doi.org/10.3390/min14111110 ; https://doi.org/10.18150/MKCDUM | Article and RepOD dataset identity mapped. RepOD file-level CC BY 4.0 is recorded; applicability is limited to the published PGA/LAE and PLL/rhamnolipid systems. |
| Izawa, James & Yethiraj (2026) saline foam paper | https://doi.org/10.1098/rsos.251765 ; https://api.figshare.com/v2/articles/31314542 | Article identity verified. Figshare item license could not be independently retrieved in this check; keep item-level rights pending. |
| Asano et al. (2025), dishwashing foam | https://doi.org/10.5650/jos.ess24197 ; https://www.jstage.jst.go.jp/article/jos/74/4/74_ess24197/_article | Publisher article page and PDF explicitly identify CC BY 4.0. Publisher PDF archived as CI artifact; MD5/SHA-256 and 8-page identity verified. Persistent Git binary pinning and unpublished raw data remain outstanding. |
| Bozetine et al. (2008), APG dishwashing | https://doi.org/10.1007/s11743-008-1089-z | Publisher bibliographic identity verified. No commercial reuse license established. |
| Blagojević et al. (2016), anionic/amphoteric/nonionic dishwashing | https://doi.org/10.1007/s11743-015-1784-5 | Publisher bibliographic identity verified. A ResearchGate copy is not a reuse license. |
| REACH Annex XVII Entry 46/46a | https://echa.europa.eu/en/substances-restricted-under-reach/-/dislist/details/0b0236e180a8d772 ; https://eur-lex.europa.eu/eli/reg/2016/26/oj | Official regulatory sources mapped. Keep Entry 46 and 46a scope and thresholds distinct; do not generalize the article-weight threshold into a detergent-mixture threshold. |
| Unilever patent family EP3622047 / WO2018206202 | https://patents.google.com/patent/EP3622047B1/en ; https://patents.google.com/patent/WO2018206202A1/en | Patent disclosure located. This is not a freedom-to-operate opinion or a grant of commercial rights. |
| Malihi et al. (2011), LAS/alcohol ethoxylate interactions | https://doi.org/10.3139/113.110145 | DOI and publisher identity mapped. Copyright/reuse permission not established. |
| Teerasathittham (2018) thesis | https://doi.org/10.14457/CU.the.2018.161 | Thai DOI registry confirms title, author, university and abstract. Repository availability does not itself establish commercial reuse rights. |
| BASF Pluronic PE 6400 | https://care360.basf.com/global/en/Product-Finder/30044133 | BASF confirms PRD 30044133 and CAS 9003-11-6. Current grade documents require authorized document-center access; older product-range PDF is not a substitute for current TDS/COA. |
| Croda Croduret 40 | https://www.crodahomecare.com/en-gb/product-finder/product/198-croduret_1_40 | Current Croda Home Care page identifies PEG-40 Hydrogenated Castor Oil and lists home-care applications/functions. It does not establish dosage or laundry/dishwash performance. |
| Balicki / RepOD 10.18150/IMF2OE | https://doi.org/10.18150/IMF2OE | Dataset identity mapped. The related Molecules DOI 10.3390/molecules31101617 requires record-to-paper relationship re-check; do not use it as proof of dataset provenance by itself. |
| PSDI CMC collection / NIST NSRDS 36 | https://resources.psdi.ac.uk/data/a7c82670-d2e2-46c6-920a-74294289aa34 ; https://doi.org/10.6028/NBS.NSRDS.36 | PSDI page explicitly declares CC BY 4.0 for its collection and identifies NIST NSRDS 36 as source. Original NIST source rights remain distinct; retain the source attribution and quarantine unresolved compound mappings. |
| P2SURF binary CMC model | https://doi.org/10.1186/s13321-025-01112-2 ; https://github.com/sandialabs/P2SURF | Paper and current SandiaLabs repository mapped; repository displays MIT for code. Dataset/third-party records need their own rights and provenance review. |
| Buck et al. IUPAC pH recommendations (2002) | https://doi.org/10.1351/pac200274112169 ; https://publications.iupac.org/pac/publication_policy.html | Primary source mapped. IUPAC policy permits reproduction of Recommendations/Technical Reports with full reference, © symbol, IUPAC name and year. Keep extracted values scoped to reference buffers, not detergent matrices. |

## 2. Rights and license URLs (24 entries)

| Source | Current disposition |
|---|---|
| SurfPro GitHub LICENSE.md | CC BY-NC-SA 4.0 notice conflicts with Zenodo record's CC BY 4.0 display; commercial reuse blocked pending rights-holder clarification. |
| SurfPro Zenodo + GitHub license pair | Same rights conflict; do not select the more permissive notice without clarification. |
| RheoData current LICENSE | Current master README/LICENSE states MIT; historical v0.8.1 snapshot and third-party data files remain unverified. |
| Zenodo 18961871 | Dataset locator mapped; archive exact version-level license metadata before redistribution. |
| Figshare 29071202 | Publisher Data Availability statement explicitly identifies PhDat as CC BY 4.0 (attribution required); Figshare API license fields were null. Exact v4 source and publisher-license evidence are recorded in artifact 18257118238; durable archival remains pending. |
| CurveClaw LICENSE | BSD 2-Clause for code only; not third-party data/assets. |
| NIST SRD policy | SRD compilation may be copyright-protected; use citation, seek permission for redistribution. |
| NCBI policies | Molecular database source-contributor rights may persist record by record. |
| OpenAlex licenses | OpenAlex metadata CC0; linked work licenses remain separate. |
| RepOD MKCDUM | CC BY 4.0 recorded at dataset/file level; attribution required. |
| Figshare 31314542 | Item-level license not independently retrieved; keep pending. |
| J-STAGE Asano article | Article-level CC BY 4.0 verified on publisher page and PDF; 922,286-byte publisher PDF archived as CI artifact with MD5/SHA-256. The CI artifact expires after 90 days; persistent repository pinning and unpublished raw data remain pending. |
| Springer Bozetine article | Publisher article identity verified; no open commercial reuse license confirmed. |
| ResearchGate Blagojević copy | Hosting copy does not grant rights; use publisher DOI for identity. |
| ECHA restricted-substances page | Official regulatory factual source; cite, do not assume unrestricted reuse of page assets. |
| EP3622047B1 patent page | Patent disclosure only; no freedom-to-operate conclusion. |
| De Gruyter Malihi issue/archive | Bibliographic identity verified; copyright/reuse permission not established. |
| NRCT thesis download | DOI metadata verified; thesis commercial reuse license pending. |
| BASF European product-range PDF | Manufacturer document; copyright/version and current grade TDS remain pending. |
| Croda Beauty product page | Use current Croda Home Care page for product facts; no separate content-reuse grant established. |
| RepOD IMF2OE | Dataset identity located; archive exact item/file license metadata before reuse. |
| PSDI CMC collection | PSDI page declares CC BY 4.0 for its collection; underlying NIST source rights remain distinct. |
| P2SURF repository | MIT repository/code license; do not infer all data records have identical rights. |
| IUPAC pH PDF | Reproduction conditions in IUPAC policy must be followed exactly; retain ©/IUPAC/year/full citation. |

## 3. Six supplier-pricing references

| Existing note | Disposition |
|---|---|
| ICIS Chemical Pricing Bulletin Q3 2026 contract bulk rate | No licensed bulletin extract, quote ID, grade, region, Incoterm or validity attached. Price set to NULL. |
| Direct supplier quote FOB Rotterdam Q2 2026 | No supplier identity, quote number, grade/specification, issue date or validity attached. Price set to NULL. |
| Verified chemical distributor price index | No index/provider/edition/underlying record attached. Price set to NULL. |
| Specialty bio-derived ingredient: no spot quote | Preserve NULL. |
| Proprietary enzyme formulation: NDA pricing not ingested | Preserve NULL. |
| Commodity bulk delivery pricing index 2026 | No index/provider/edition/grade/region attached. Price set to NULL. |

The four unsupported numeric values previously marked CONFIRMED (LABSA, SLES, sodium citrate and STPP) are downgraded to `UNKNOWN_NULL`. This prevents unsupported historical numbers from being presented as verified prices.

## 4. Missing historical paths and reports (27 entries; 20 distinct paths)

These are repository-history gaps, not literature gaps. External references below support scientific context only and do not recreate missing source bytes.

| Missing path | Current disposition / candidate |
|---|---|
| `src/core/chemicalDictionary.ts` | Missing historical file. Current candidates: `src/data/chemicals.ts`, `src/domain/ph/chemicalSpeciesRegistry.ts`; no historical equivalence proven. PubChem PUG-REST is a reference source, not replacement code. |
| `src/core/thermodynamics.ts` | Missing historical file. Current candidates: `src/domain/ph/activityModel.ts`, `src/domain/ph/equilibriumSystem.ts`; no historical equivalence proven. IUPAC/NIST references support theory only. |
| `src/core/surfactantConstants.ts` | Missing historical file; no one-to-one current replacement verified. SurfPro/P2SURF/PSDI provide external CMC context, not code. |
| `src/core/polymerPhysics.ts` | Missing historical file. `src/utils/viscosityEngine.ts` is a current candidate, not a proven equivalent. RheoData/Zenodo support context only. |
| `src/core/stabilityConstants.ts` | Missing historical file; no specific stability-constant dataset or replacement table verified. Do not infer constants from general NIST/PubChem portals. |
| `src/core/rawMaterialCatalog.ts` | Missing historical file. Current candidates: `src/data/rawMaterialCategories.ts`, `src/data/universalIngredientLibrary.ts`; no historical equivalence proven. |
| `src/core/costingIntegrityEngine.ts` (two audit references) | Missing historical file. `src/utils/costingEngine.ts` is functionally related but historical rename/one-to-one equivalence is unproven. |
| `src/types/pricing.ts` | Missing historical file. Current schema candidate is `PricingIntegrityRecord` in `src/domain/vault/types.ts`; historical equivalence unproven. |
| `src/core/ingredientRegistry.ts` | Missing historical file. Current candidates: `src/domain/ingredients/ingredientIdentitySSOT.ts`, `src/data/universalIngredientLibrary.ts`; no proven rename. |
| `src/core/phEngineV2.ts` (two audit references) | Missing historical path. Current `src/domain/ph/pHEngineV2.ts` has symbol-level correspondence; historical rename/byte equivalence is not proven. |
| `src/core/surfactantMicellizationEngine.ts` (two audit references) | Missing historical path. `src/utils/calculators.ts` implements ideal Clint mixing only; it is not a Rubingh/RST equivalent. |
| `src/core/builderChelationEngine.ts` (two audit references) | Missing historical path. `src/utils/chelatorEngine.ts` provides capacity arithmetic, not a full multi-ligand equilibrium solver. |
| `src/core` | Historical directory is absent; cannot be replaced by an external citation. |
| `docs/scientific_evidence_inventory_v1.md` | Historical document bytes absent. Current candidates: `src/domain/vault/initialData.ts` and `evidence_vault/datasets/scientific_engine_inventory.csv`; not the original document. |
| `reports/audit_phase1_pricing_integrity.md` | Historical report unavailable; a current addendum may be written from surviving records but must not be backdated or labelled as the original. |
| `reports/audit_phase2_ingredient_identity.md` | Historical report unavailable; current identity records can support a new addendum only. |
| `reports/audit_phase3_core_remediation.md` | Historical report unavailable; current code/tests/addenda can document current state only. |
| `reports/audit_phase4_initial_evidence.md` | Historical report unavailable; current evidence register supersedes operationally but is not the original report. |
| `reports/audit_phase4b_recon_blockers.md` | Historical report unavailable; current count reconciliation and Phase 4B addenda are current replacement evidence, not the original. |
| `reports/reconciliation_engines_2026.md` | Historical report unavailable; current `evidence_vault/forensic_reports/ENGINE_COUNT_RECONCILIATION_2026-10-25.md` is the current reconciliation artifact, not a byte-equivalent replacement. |

## 5. Raw PhDat artifact

The historical CI artifact references (runs 40337560146 and 40368547323) are not present in the current repository tree. The exact v4 source was reacquired from the official Figshare download URL and verified from artifact 18257118238 (workflow run 52791441885; artifact ZIP SHA-256 31d3e5a1c0a4feef3d06f4db6dc9e626fedc17ad07c3840fe89fb400ec2d1c6c). The embedded `PhDat.json` is 112,738,787 bytes; recomputed MD5 `cbad98c7b20313586fb4183a4e88e539` and SHA-256 `748a29d08341bd8e868247d609401301495e24b3c1d88ed3b0ec065e2cdb12f3` match the source manifest and historical audit checksum. The ZIP contains 12 files, including the source manifest and initial-ingestion, label-provenance, identity/applicability and per-record compatibility-readiness audits. Reproduced audit counts: 143 records (99 complete, 44 incomplete), 1,896,776 point rows, 15,785,160 phase-probability values; 4 duplicate-SMILES groups affecting 10 records; zero confirmed ingredient identity joins and zero formula-validation-eligible records. Publisher Data Availability statement explicitly says the dataset is CC BY 4.0; the Figshare API license object is empty. The source remains in a 90-day CI artifact, not durably committed; preserve an archival copy before Phase 4B closure. Numeric integrity does not certify digitization accuracy or scientific suitability.

## 6. What this addendum resolves—and what it does not

**Resolved at citation-identity level:** the international bibliographic identity for the listed papers, datasets, standards, repositories and regulatory sources has been mapped where verified. The DOI/PMC mismatch is formally quarantined.

**Not cleared:** SurfPro rights conflict; NIST SRD redistribution rights; PubChem contributor-specific rights; historical RheoData tag; Figshare 31314542 item license; J-STAGE/other publisher reuse permissions; manufacturer document reuse/current TDS; patent freedom-to-operate; PhDat raw-byte reacquisition; supplier price evidence; missing historical source-code/audit artifacts; engine equivalence; empirical numerical inspection; and the required independent blind AI Pass A and Pass B.

**Gate decision:** This is a reference reconciliation addendum only. Phase 4B remains OPEN and Phase 5 remains LOCKED until the complete frozen manifest, source bytes, rights/provenance, dataset inspections, discrepancy ledger, two independent AI review passes and all release gates satisfy the closure contract.


## 6. EVD-014 publisher source archive addendum (2026-12-30)

- Publisher: J-STAGE / Japan Oil Chemists' Society.
- Article: Asano et al., *Study of Foam in Dishwashing Detergents: Effect of Nonionic Surfactant Addition on Foam Formation*, J. Oleo Sci. 74(4), 377–384 (2025), DOI 10.5650/jos.ess24197.
- The article page states CC BY 4.0; the PDF's first page also displays the Creative Commons Attribution notice. This is article-level license evidence, not a license to unpublished/raw data.
- Official publisher PDF: 922,286 bytes; 8 pages; MD5 `82051fb9d437014b63e17460af2a2b49`; SHA-256 `6592d158e15f7c8a97209bf036c52c694bc335db765200a791e6bcaa4634bf16`.
- Acquisition workflow: `Phase 4B EVD-014 Publisher Source Archive`; source PDF and manifest uploaded as CI artifact. Artifact retention is 90 days; it is not a permanent Git binary pin.
- Applicability remains mechanistic and limited to aqueous AES/DDAO systems and the reported dynamic-surface-tension/micellar-mobility observables. No finished-formula validation or foam half-life claim.
- Raw unpublished experimental data were not acquired. Phase 4B remains OPEN; Phase 5 remains LOCKED.

## 7. EVD-014 publisher PDF byte-provenance reconciliation (2026-12-30)

- Publisher source: J-STAGE / Japan Oil Chemists' Society, Asano et al. (2025), DOI 10.5650/jos.ess24197.
- Article-level reuse notice: CC BY 4.0, attribution required; this does not license unpublished/raw experimental data.
- Official publisher PDF: 922,286 bytes; MD5 `82051fb9d437014b63e17460af2a2b49`; SHA-256 `6592d158e15f7c8a97209bf036c52c694bc335db765200a791e6bcaa4634bf16`.
- Verified temporary artifact: `18260835061`, workflow run `52796776940`; artifact ZIP SHA-256 `4c8b5f4a6d28457d14361b805fb10a0bb54f7749b5cc6c8f6ff975b563933e00`; expires 2027-03-30.
- The source register now records the verified bytes and explicitly labels the storage as temporary CI artifact, not durable Git archival. Durable archival remains a closure requirement.
- Scientific applicability is bounded to the reported aqueous AES/DDAO system, mixed CMC, dynamic surface tension and micellar mobility. It does not validate foam half-life, foam-height/time decay, laundry performance, hard-water chelation or finished formulas. Raw unpublished experimental data were not acquired.
- Phase 4B remains OPEN; Phase 5 remains LOCKED.
