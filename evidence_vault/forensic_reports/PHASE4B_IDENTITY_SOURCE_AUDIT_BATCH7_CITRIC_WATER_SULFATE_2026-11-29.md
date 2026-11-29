# Phase 4B Identity Source Audit — Batch 7
Date: 2026-11-29
Candidate groups: MICG-092 to MICG-094
Catalog variants: 12

## Disposition

### MICG-092 — Citric Acid (CAS 77-92-9)
- FAO/JECFA distinguishes anhydrous citric acid (77-92-9) from citric acid monohydrate (5949-29-1); the monograph provides a dry-basis assay specification.
- This supports the anhydrous chemical identity mapping, not the assay or grade of any catalog supplier lot.
- The custom solution record advertises 50% through catalog metadata only. No supplier TDS, batch CoA, density or measured assay is attached.
- Classification: non-surfactant acidifier/chelating builder. No surfactant routing decision added.

### MICG-093 — Water (CAS 7732-18-5)
- Water chemical identity is supported. Reagent-grade DI water examples show that water quality is defined by measurable conductivity and impurity specifications.
- Such external specifications do not establish quality of the user's process water or any catalog variant.
- The catalog's `dm-water-sol` record describes a concentrated water solution with `activeDefault: 50`. This is semantically inconsistent for a water solvent record and must not be silently treated as a verified 50% active ingredient.
- Classification: solvent/carrier, not surfactant. No surfactant routing decision added.

### MICG-094 — Sodium Sulfate (CAS 7757-82-6)
- PubChem and FAO/JECFA support anhydrous sodium sulfate identity; decahydrate has a different CAS (7727-73-3).
- A JECFA dry-basis specification is a reference specification, not evidence of any supplier lot's assay, moisture or impurities.
- The catalog custom solution's 50% concentration remains unverified.
- Classification: electrolyte/filler/processing aid, not surfactant. No surfactant routing decision added.

## Gate decision
All 12 catalog variants remain unverified for supplier grade and lot assay. None is eligible for surfactant active-matter, HLB or CMC accounting. No new functional routing records were added because these are non-surfactant ingredients; treating them as surfactants would be a category error.

## Required supplier evidence
For each applicable supplied grade: current TDS, SDS, exact product identifier, and lot-matched CoA. For solutions: measured assay and density. For DI water: process specification and conductivity/ionic impurity test results.

## Sources
- FAO/JECFA Citric Acid Monograph: https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/monograph16/additive-135-m16.pdf
- PubChem Citric Acid: https://pubchem.ncbi.nlm.nih.gov/compound/Citric-Acid
- Thermo Fisher DI Water Product Specification: https://assets.thermofisher.com/chem-specs-pdf/retrievePdf?rootSku=036645&sku=036645.M1
- Alliance Chemical DI Water TDS: https://docs.alliancechemical.com/tds/deionized-water
- PubChem Sodium Sulfate: https://pubchem.ncbi.nlm.nih.gov/compound/Sodium-sulfate
- FAO/JECFA Sodium Sulfate Monograph: https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/monograph7/additive-425-m7.pdf
