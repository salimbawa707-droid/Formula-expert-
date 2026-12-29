# Phase 4B Identity Source Audit — Batch 19: MICG-110 HPMC / Hypromellose

**Date:** 2026-12-26  
**Candidate group:** MICG-110  
**Catalog variants:** `hpmc-100k`, `hpmc-100k-tech`, `hpmc-100k-pure`, `hpmc-100k-sol` (4 records)  
**Catalog identity:** CAS 9004-65-3; INCI Hydroxypropyl Methylcellulose  
**Disposition:** Public sources support the HPMC / hypromellose substance-family identity. **0 exact supplier grades verified and 0 matching-lot CoAs verified.** The catalog's 100,000-cps descriptor and 50% solution default remain unverified catalog assertions, not supplier or lot evidence.

## 1. Identity finding

USP–NF and the European Pharmacopoeia discussion/sign-off material identify hypromellose as a methyl and hydroxypropyl mixed ether of cellulose, CAS RN 9004-65-3. The public identity evidence supports the HPMC chemical-family candidate for the four catalog records. It does not establish that the four catalog variants are distinct commercially sourced grades, nor does it establish manufacturer, product code, substitution type, substitution levels, molecular-weight distribution, viscosity, purity, carrier system or received-lot composition.

HPMC is a nonionic cellulose ether. It must not be conflated with hydroxyethyl cellulose, methylcellulose, sodium carboxymethyl cellulose (CMC), or an HPMC-containing blend solely because these materials are cellulosic polymers.

## 2. Substitution and viscosity are material grade attributes

The USP/EP hypromellose compendial text distinguishes substitution types 1828, 2208, 2906 and 2910 by methoxy and hydroxypropoxy content. The EP discussion material explicitly requires labeling with substitution type and nominal viscosity. JRS Pharma's manufacturer product page illustrates that commercial HPMC grades include multiple substitution/viscosity combinations (for example, E-type 2910 products with different nominal 2% solution viscosities, and K-type 2208 products). These examples demonstrate grade diversity; they do **not** identify the user's catalog grade.

A catalog name containing “100,000 cps” is not sufficient evidence of a measured viscosity. A usable viscosity specification must state at least the concentration, solvent, temperature, instrument/method, spindle or geometry, rotational speed/shear condition, conditioning and acceptance range. Values obtained under different methods or concentrations must not be treated as directly comparable. “cps” and “mPa·s” are dimensionally equivalent units, but that unit equivalence does not make unlike test methods equivalent.

For each purchased grade, request: exact manufacturer and product code; substitution type; methoxy and hydroxypropoxy assay and methods; nominal viscosity plus complete test conditions and range; moisture/loss on drying; pH of specified solution; ash/residue; particle size; appearance; relevant impurities; storage/shelf-life conditions; current SDS; current grade-specific TDS/specification; and a CoA matching the received lot with numeric results, limits, methods, units and traceability.

## 3. Catalog record disposition

| Catalog ID | Catalog variant | Catalog activeDefault | Audit treatment |
|---|---|---:|---|
| `hpmc-100k` | Base powder record | 100 | Unverified default; not assay or guaranteed polymer solids |
| `hpmc-100k-tech` | Technical-grade label | 100 | “Technical” label does not prove grade specification or purity |
| `hpmc-100k-pure` | High-purity/R&D label | 100 | “High purity” label is not an assay or compendial compliance claim |
| `hpmc-100k-sol` | Custom solution label | 50 | 50% is not verified HPMC solids; carrier, water, preservatives and actual solids are unknown |

The four records share one catalog CAS/INCI identity candidate. Do not infer that technical, high-purity and solution variants are supplier-verified products or that their properties are interchangeable. No source found in this audit is a TDS/SDS or CoA for the exact catalog product or a received lot.

## 4. Functional classification and model guard

HPMC is a nonionic, water-soluble cellulose ether used as a thickening, viscosity-modifying, film-forming or stabilizing polymer depending on grade and application. In the detergent ingredient model, retain it as **Polymer & Thickener**. It is not a primary detergent surfactant.

- Do not count HPMC mass or polymer solids as primary surfactant active matter.
- Do not assign surfactant HLB or pure-component surfactant CMC.
- Do not derive polymer solids from catalog `activeDefault`.
- Do not assume that the nominal “100,000 cps” grade is correct without a grade-specific method and CoA.
- Do not infer detergent compatibility, electrolyte tolerance, clarity, hydration/dispersibility, viscosity build, stability, dosage, cleaning efficacy or finished-formula approval from identity references.
- The polymer's nonionic character does not establish compatibility with every anionic/amphoteric surfactant blend or every salt/builder system; bench compatibility remains necessary.

## 5. Evidence classification

| Finding | Evidence class | Scope / limitation |
|---|---|---|
| HPMC / hypromellose substance-family identity and CAS 9004-65-3 | STANDARD_METHOD / compendial identity reference | USP/EP identity; not exact supplier grade |
| Substitution types and methoxy/hydroxypropoxy ranges | STANDARD_METHOD / compendial specification | General compendial grade classes; not a catalog-lot assay |
| Commercial HPMC grades have differing substitution and viscosity profiles | MANUFACTURER_DOCUMENTED comparator | JRS Pharma product family; comparator only |
| Merck product data show a specified HPMC grade with its own viscosity and substitution description | MANUFACTURER_DOCUMENTED comparator | Not the user's supplier or lot |
| Four catalog IDs, 100/50 activeDefault values and “100,000 cps” wording | CATALOG_ONLY / UNVERIFIED | Application data only; not independent evidence |
| Exact supplier grade, SDS/TDS, lot assay and actual solution solids | NOT_VERIFIED | No matching documentation attached or verified in this repository audit |

## 6. Required next evidence and tests

1. Obtain the supplier invoice/label and exact manufacturer, product name/code, grade and batch/lot for each of the four catalog variants actually offered.
2. Obtain current grade-specific SDS and TDS/specification. Confirm substitution type and methoxy/hydroxypropoxy ranges.
3. Obtain a CoA for the received lot. Require numeric viscosity with method and full conditions, moisture, pH (specified solution), ash/residue and applicable purity/impurity results.
4. For `hpmc-100k-sol`, require complete formulation disclosure or a verified HPMC-solids assay plus carrier/preservative composition. Do not accept the catalog 50% default as evidence.
5. Independently verify viscosity using the supplier's stated method; record concentration, water quality, temperature, instrument geometry/spindle, speed/shear, hydration/conditioning time and replicate results.
6. Bench-screen hydration/dispersibility, lumping, solution clarity, pH, viscosity profile, electrolyte response, surfactant compatibility and accelerated/real-time stability in the intended detergent base. These are formulation tests, not identity proof.
7. Update each catalog grade only after exact-grade evidence is linked; bind each lot result to its source document and received-lot identifier.

## 7. Phase 4B status

**Batch 19 supports a chemical identity candidate only.** It does not close supplier-grade provenance, matching-lot CoA, physical-property validation or finished-formula validation. The repository's absence of attached documents is not proof that no documents exist outside the repository.

**Supplier grades verified: 0/4. Matching-lot CoAs verified: 0/4. Formula approvals: 0.**  
**Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources

1. USP–NF Hypromellose monograph (CAS 9004-65-3; definition and substitution types): https://www.drugfuture.com/pharmacopoeia/usp32/pub/data/v32270/usp32nf27s0_m39215.html
2. European Pharmacopoeia discussion/sign-off document, Hypromellose (substitution types and labeling by nominal viscosity): https://www.edqm.eu/documents/52006/1660510/E21%2B-%2BOfficial%2Bdocument%2B-%2BEuropean%2BPharmacopoeia%2BPharmacopoeial%2Bdiscussion%2Bgroup%2BSign-off%2Bdocument%2BCode%2BE21%2BHypromellose.pdf/208b80c9-0024-ee64-3de7-7b34713e3816?download=true&t=1681922052015&version=3.0
3. JRS Pharma, VIVAPHARM HPMC product family (manufacturer grade/substitution/viscosity examples): https://www.jrspharma.com/pharma_en/products/coatings/vivapharm-hpmc.php
4. Merck/Sigma-Aldrich HPMC product data (manufacturer comparator, CAS and product-specific viscosity/substitution information): https://www.merckmillipore.com/SG/en/product/sial/h3785
5. European Commission Regulation (EU) No 231/2012, E464 hydroxypropyl methyl cellulose specifications: https://eur-lex.europa.eu/eli/reg/2012/231/oj
