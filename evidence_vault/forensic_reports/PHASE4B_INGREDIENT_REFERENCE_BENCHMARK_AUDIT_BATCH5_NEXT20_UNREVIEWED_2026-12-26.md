# Phase 4B Ingredient Reference Benchmark Audit — Batch 5 (20 remaining unreviewed candidate groups)

**Date:** 2026-12-26  
**Scope:** Next 20 unreviewed groups from the canonical master identity candidate-group dataset, selected after reconciling the prior Batch 1–4 coverage. Groups: MICG-001, 002, 008, 010, 012, 015, 017, 018, 020, 021, 023, 027, 028, 030, 040, 041, 043, 044, 045, 047.  
**Purpose:** Public-source reference benchmarking and identity/grade triage. This is a desk audit, not supplier-lot verification or lab validation.

## Executive disposition

- 20 unique candidate groups audited.
- 15 groups have at least one public named-grade, supplier, BIS/industry or product benchmark. Five have identity or exact-grade limitations requiring explicit holds; several others have only typical properties, not specification limits.
- No matching-lot supplier CoA was supplied by this audit. All supplier-grade statuses remain **NOT_VERIFIED** and matching-lot CoA statuses remain **NOT_PROVIDED**.
- No ingredient active fraction, CAS, cost, formula default, engine behavior, or release state was modified.
- No claim is made for finished-product cleaning performance, stability, safety, compatibility, legal suitability or laboratory validation.

## Critical findings

1. **Colorants (MICG-001/002):** “Liquitint Blue” and generic “CI Blend” are mixture/product-family descriptions, not unique chemical identities. No CAS or active dye fraction can be assigned without exact CI composition, carrier and lot data.
2. **TAED (MICG-008):** Named detergent grades commonly specify 90–94% by HPLC, moisture <=2% and Fe <=20 mg/kg, but exact limits and particle-size methods are supplier-specific.
3. **Glycol ethers (MICG-010/012/015/044):** Distinguish PGME (CAS 107-98-2), ethylene glycol monobutyl ether (111-76-2), diethylene glycol monobutyl ether (112-34-5) and dipropylene glycol n-butyl ether (29911-28-2). Similar trade names are not interchangeable. Dow product pages explicitly label many values as typical rather than specification.
4. **AMP-95 (MICG-017):** This named product is 2-amino-2-methyl-1-propanol with 5% added water. It is not neat 100% AMP and should not be assumed to have an arbitrary catalog active fraction.
5. **SXS grades (MICG-018):** SXS-40 is a 40% liquid grade; SXS-90 is a powder with >=90% assay. Keep physical forms, water and active fractions separate.
6. **KOH and NaOH (MICG-020/021):** KOH 90% flakes, KOH 45% liquid, NaOH 99% flakes and NaOH 50% membrane solution are distinct grade records. A 50% NaOH membrane spec must not be copied to flakes or diaphragm grade.
7. **MEA (MICG-027):** BIS IS 7910:2003 sets MEA minimum assay 98.0%, whereas supplier 99% grades may specify >=99.0% GC purity. Keep standard minimum and actual product specification separate.
8. **Sodium percarbonate (MICG-030):** Coated vs uncoated matters for wet stability. Active oxygen is not the same as mass purity or “active matter”; use the prescribed peroxide/active-oxygen method.
9. **LABSA (MICG-040):** 96% supplier benchmarks typically specify active matter, free oil, free sulfuric acid, water and acid value separately. Catalog CAS 27176-87-0 differs from YPF's defined C10–C13 DetLAS CAS 85536-14-7; preserve identity scope. LABSA 90% must not inherit 96% values.
10. **CBS-X (MICG-041):** A named CBS-X grade references CAS 27344-41-8, UV absorption 348–350 nm and extinction index 1105–1181. This is a product/standard benchmark, not lot verification.
11. **SCS-40 (MICG-043):** Stepan SCS-40A is a hydrotrope at 40% active. Treat hydrotrope active separately from primary detergent surfactant active.
12. **PXS-40 (MICG-045):** No sufficiently grade-matched primary TDS was verified. Do not copy SXS-40 data to the potassium salt.
13. **Acid Blue 9 (MICG-047):** CI 42090 sources list more than one CAS identifier. Resolve exact salt/form and supplier identity before any CAS correction or dye assay activation.

## Per-group audit

| ID | Ingredient | Public benchmark / disposition |
|---|---|---|
| MICG-001 | Colorant / Liquitint Blue family | IDENTITY_AND_COMPOSITION_HOLD — no single CAS or dye assay without exact CI composition and carrier. |
| MICG-002 | Colorant (CI Blend) | FULL_COMPOSITION_HOLD — mixture identity; require each CI component, ratio, carrier and individual dye assay. |
| MICG-008 | TAED | NAMED_GRADE_BENCHMARK_ONLY — HPLC 90–94%, moisture <=2%, Fe <=20 mg/kg; particle size and bulk density are grade-specific. [H&I sales specification](https://www.hichemicals.com/wp-content/uploads/2024/02/TAED-All-Colours-spec-ID01.2024.pdf) |
| MICG-010 | Methoxyisopropanol / PGME | NAMED_GRADE_BENCHMARK_ONLY — LyondellBasell PM: GC >=99.5%, water <=0.10%, acidity <=0.01%, APHA <=10; Dow typical properties are not specification limits. [LyondellBasell](https://www.lyondellbasell.com/globalassets/lyb/our-solutions/products/documents/chemicals-technical-literature/lyondellbasell-chemicals-technicalliterature-glycol-ether-pm-technical-datasheet-2256.pdf) |
| MICG-012 | Butoxyethanol | IDENTITY_AND_GRADE_BENCHMARK — Dow identifies use in cleaners, but no supplier-lot assay established here; obtain GC purity and impurity profile. [Dow](https://www.dow.com/en-us/pdp.butyl-cellosolve-solvent.85152z.html) |
| MICG-015 | Butoxydiglycol | NAMED_PRODUCT_TYPICAL_ONLY — Dow Butyl CARBITOL CAS 112-34-5, density 0.948 g/cm3 at 25°C, water miscible, flash point 99°C; typical values only. [Dow](https://www.dow.com/en-us/pdp.butyl-carbitol-solvent.85157z.html) |
| MICG-017 | AMP-95 | NAMED_GRADE_BENCHMARK_ONLY — AMP-95 is 2-amino-2-methyl-1-propanol with 5% added water; density 0.942 at 25/25°C, water typical max 5.8%. [ANGUS TDS](https://offer-product.oss-cn-beijing.aliyuncs.com/product/offer/attachment/2926846131/file/subPdf_825956_364357_20240519-172754663.pdf) |
| MICG-018 | SXS | GRADE_SPLIT_REQUIRED — Pilot SXS-40: 40% active; ExSyn SXS-90 powder: >=90% assay. [Pilot](https://www.pilotossa.com/en-us/products/pilot-sxs-40), [ExSyn](https://exsyncorp.com/in-focus-sodium-xylene-sulfonate-90-powder/) |
| MICG-020 | KOH | GRADE_SPLIT_REQUIRED — Albemarle KOH flakes assay >=90%, carbonate <=0.5%, chloride <=50 mg/kg, sulfate <=10 mg/kg. Does not verify liquid 45% catalog grade. [Albemarle](https://www.albemarle.com/sites/default/files/documents/brom_koh_potassiumhydros_90_flake_tds_071719.pdf) |
| MICG-021 | NaOH | GRADE_SPLIT_REQUIRED — GACL flakes >=99.50% dry basis; OxyChem membrane solution 49.5–51.0% with separate impurity limits. [GACL](https://mjcgrp.com/assets/pdf/CSF/caustic_soda_flakes.pdf), [OxyChem](https://www.oxychem.com/siteassets/documents/chlor-alkali/caustic-soda-50-liquid-membrane.pdf) |
| MICG-023 | Ammonia solution 25% | NAMED_GRADE_BENCHMARK_ONLY — Cosmo 25.1% w/w ammonia specification includes trace chloride/sulfate/metals; supplier and test method must match. [Cosmo Chemistry](https://www.cosmochemistryindia.com/products/ammonia-solution) |
| MICG-027 | MEA | STANDARD_AND_NAMED_GRADE_BENCHMARK — BIS IS 7910:2003 assay >=98.0%; manufacturer 99% TDS examples specify GC >=99%, water <=0.5%. [BIS IS 7910](https://law.resource.org/pub/in/bis/S11/is.7910.2003.pdf), [Amines & Plasticizers](https://www.amines.com/monoethanolamine.html) |
| MICG-028 | Sodium bicarbonate | INDUSTRIAL_DETERGENT_BENCHMARK — GHCL detergent-use spec: NaHCO3 >=99%, pH 1% <=8.8, chloride <=0.06%, insolubles <=0.1%. [GHCL](https://www.ghcl.co.in/wp-content/uploads/2019/08/LABS40-SBC-Refined.pdf) |
| MICG-030 | Sodium percarbonate | COATING_AND_STABILITY_GRADE_HOLD — coated benchmark active oxygen >=13.1%, moisture <=1%, wet stability >=90% under stated conditions; do not transfer to uncoated. [TDS](https://linktheworld.com/wp-content/uploads/2024/06/TDS_0803_SPC_Coated_US-EN.pdf) |
| MICG-040 | LABSA | IDENTITY_AND_GRADE_SCOPE_HOLD — LABSA 96 benchmarks: active >=96%, free oil <=2%, free acid <=1.5%, water <=0.5–1%, acid value 175–190 mg KOH/g. Keep CAS and C10–C13 distribution scope distinct; 90% grade remains separate. [YPF](https://quimica.ypf.com/assets/fichas/LAS-e.pdf), [Yeser](https://yeserchem.com/wp-content/uploads/2023/02/TDS-Yeser%C2%AE-LABSA-96.pdf) |
| MICG-041 | CBS-X | NAMED_GRADE_AND_STANDARD_BENCHMARK — CAS 27344-41-8, UV max 348–350 nm, extinction index 1105–1181, moisture <=5%; verify current standard edition and lot. [CBS-X TDS](https://jrrorwxholqklp5m.leadongcdn.com/TDS-22017-CBS-X-RC-V2-aidlrBpqKoqloSRlljlmlmlim.pdf) |
| MICG-043 | SCS-40 | NAMED_GRADE_BENCHMARK_ONLY — Stepan SCS-40A active 40%, solids 41.5%, pH 8 at 1% active, density 1.10 g/mL at 25°C; hydrotrope role. [Stepan bulletin](https://www.stepan.com/content/dam/stepan-dot-com/webdam/website-product-documents/product-bulletins/surfactants/STEPANATESCS40A.pdf) |
| MICG-044 | DPnB | NAMED_PRODUCT_TYPICAL_ONLY — Dow DOWANOL DPnB, CAS 29911-28-2, density 0.907 g/cm3 at 25°C, water solubility 4.5 wt%, flash point 100°C; typical properties only. [Dow](https://www.dow.com/en-us/pdp.dowanol-dpnb-glycol-ether.5789z.html) |
| MICG-045 | PXS-40 | GRADE_SPECIFICATION_NOT_VERIFIED — no matching primary TDS; do not transfer SXS-40 values to potassium xylene sulfonate. |
| MICG-047 | Acid Blue 9 / CI 42090 | IDENTITY_AND_GRADE_HOLD — supplier TDS lists CAS 3844-45-9 / 2650-18-2 and dye content >98%; TCI reports UV max 627–631 nm under specified solution conditions. [Colorants Group](https://www.colorantsgroup.com/acid-blue-9.php), [TCI](https://www.tcichemicals.com/IN/en/p/B0790) |

## Formula-engine routing recommendations

- Do not count SXS/SCS hydrotrope active as primary LAS/SLES/AOS surfactant active unless the engine's active-matter definition explicitly includes and separately reports hydrotrope solids.
- TAED and sodium percarbonate require a separate oxygen-bleach subsystem; active oxygen is not ordinary surfactant active matter.
- Keep solvents, neutralizers, bases, dyes, optical brighteners and builders in distinct functional roles. Do not route by charge label alone.
- Keep all grade variants as separate catalog profiles: KOH flakes/liquid, NaOH flakes/50% solution, SXS-40/SXS-90, LABSA-90/LABSA-96, and coated/uncoated percarbonate.
- Unknown CI blend composition, exact PXS-40 grade, and unverified supplier-lot assays must remain UNKNOWN / NOT_VERIFIED. Public values can be shown as reference-only with source and method context.

## Exact next evidence and tests

1. Collect product-specific current TDS/SDS and matching-lot CoA for each exact supplier code; preserve revision date, lot number, test method, units, basis and chain of custody.
2. For dye/colorant blends, obtain CI identities and ratios, carrier, UV-visible calibration and dye-content assay, heavy metals and light/oxidant stability.
3. For TAED/percarbonate, verify HPLC TAED and active oxygen by validated titration; conduct humidity/heat storage stability and bleach-activation compatibility tests on the finished powder system.
4. For caustics and amines, verify assay by titration/GC as applicable, carbonate, water, chloride, sulfate, metals and density at stated temperature.
5. For solvents, verify GC composition/isomer distribution, water, acidity, density, flash point and VOC/exposure/regulatory suitability.
6. For LABSA, measure active matter, acid value, free sulfuric acid, unsulfonated matter/free oil, water, color and alkyl/phenyl distribution; keep acid value method and active-matter method explicit.
7. For hydrotropes, measure active matter, inorganic sulfate, pH at stated dilution, density/viscosity and cloud/clarity effects in the actual surfactant matrix.

## Source and standard caveats

- BIS IS 7910:2003 is used as a national standard reference for MEA; supplier-specific 99% assay remains separate.
- HG/T 3726-2003 is cited by a named CBS-X supplier; obtain the controlled current standard text before treating it as a normative release requirement.
- ASTM methods appearing in supplier documents are source-specific method references, not a universal method mandate for every grade.
- Supplier web pages and public TDS values are reference benchmarks only; they do not prove the user's delivered material or lot.

All references require source revision/date review before formal specification adoption.
