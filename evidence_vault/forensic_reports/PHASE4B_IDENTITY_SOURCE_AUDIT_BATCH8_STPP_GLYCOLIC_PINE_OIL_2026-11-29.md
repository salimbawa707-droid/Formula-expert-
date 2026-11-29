# Phase 4B Identity Source Audit — Batch 8: STPP, Glycolic Acid and Pine Oil

**Date:** 2026-11-29  
**Branch:** `fix/phase4b-micg087-cas-identity-block`  
**Batch:** MICG-095–097; 3 candidate groups; 6 catalog records  
**Review route:** AI source/implementation review. No supplier qualification, lot-CoA verification, laboratory testing, regulatory approval or human approval is claimed.  
**Disposition:** Phase 4B remains OPEN; Phase 5 remains LOCKED.

## 1. Executive result

| Group | Catalog records | Identity result | Critical unresolved item | Routing |
|---|---:|---|---|---|
| MICG-095 Sodium Triphosphate | 4 | Chemical identity supported | Hydration state, commercial grade and lot assay | Non-surfactant builder; no surfactant route |
| MICG-096 Glycolic Acid | 1 | Chemical identity supported | Catalog 70% assay, density and lot | Non-surfactant acid/descaler; no surfactant route |
| MICG-097 Pinus Palustris Oil | 1 | UVCB/family identity supported | Variable mixture composition and catalog 85% claim | Non-surfactant solvent blend; no surfactant route |

**No supplier lot grade or lot assay is verified in this batch.** None of the six records is eligible for surfactant active-matter, HLB or pure-component CMC calculations.

## 2. MICG-095 — Sodium Triphosphate / STPP

Catalog records:
- `stpp-94`
- `stpp-94-tech`
- `stpp-94-pure`
- `stpp-94-sol`

CAS 7758-29-4 is supported for pentasodium triphosphate / sodium tripolyphosphate. PubChem lists formula Na5P3O10 and molecular mass 367.86 g/mol for the anhydrous form. The FAO/JECFA monograph is especially important because it describes the material as Na5O10P3·xH2O, with x=0 or 6, and gives different assay requirements for anhydrous and hexahydrate material. Therefore the CAS/name alone is not enough to assume a single hydration state or a single mass-basis assay.

The catalog's “94%” designation is consistent with a commercial STPP grade convention, and a supplier-published detergent-grade profile is present in the repository's normal-commercial reference table. That profile is explicitly marked supplier-grade UNVERIFIED and lot CoA UNVERIFIED; it is not proof of the exact material represented by each of the four catalog records.

**Important crosswalk defect to preserve:** `EVID-STPP-94-SPEC` in `scientificEvidenceRegistry.ts` points to `ingredientId: 'stpp-granular-94'`, whereas the catalog identity group uses `stpp-94` and its three variants. Its 180 mg CaCO3/g commercial-product capacity must not be silently inherited by `stpp-94`. Resolve the ID/provenance crosswalk before that capacity is used by a production calculator.

STPP is a phosphate builder/sequestrant. It is incompatible with any finished product marketed as “phosphate-free”; this is a formulation policy/applicability issue, not an identity question.

Sources:
- FAO/JECFA Pentasodium Triphosphate monograph: https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/Monograph1/Additive-308.pdf
- PubChem Sodium Tripolyphosphate: https://pubchem.ncbi.nlm.nih.gov/compound/7758-29-4
- STPP Group published detergent-grade specification: https://stppgroup.com/products/detergent-chemicals/sodium-tripolyphosphate/

## 3. MICG-096 — Glycolic Acid

Catalog record:
- `glycolic-acid-70` — “Glycolic Acid 70% Liquid”; `activeDefault: 70`

PubChem and ECHA support glycolic acid identity, CAS 79-14-1, formula C2H4O3 and molecular mass 76.05 g/mol. PubChem reports commercial aqueous solutions commonly available at 70% and also references other concentrations. This supports commercial plausibility, not the assay of the catalog item.

Do not treat `activeDefault: 70` as a measured assay. Without a matching supplier TDS/SDS and lot CoA, the following remain unverified: mass fraction, assay basis, density and temperature, impurities, and actual lot concentration. Because concentrated glycolic acid is corrosive, quantitative acid-equivalent dosing, density conversions and pH/neutralization predictions must remain blocked until the exact supplied grade is documented and the relevant engine's acid model is validated.

This is an acid/descaler ingredient, not a detergent surfactant. It must not enter surfactant active-matter, HLB or CMC calculations.

Sources:
- PubChem Glycolic Acid: https://pubchem.ncbi.nlm.nih.gov/compound/Glycolic-Acid
- ECHA Glycollic acid infocard: https://echa.europa.eu/substance-information/-/substanceinfo/100.001.073

## 4. MICG-097 — Pinus Palustris Oil

Catalog record:
- `pine-oil-85` — “Natural Pine Oil (85%)”; `activeDefault: 85`

EPA's substance registry describes pine oil under CAS 8002-09-3 as a complex combination of terpene materials, primarily cyclic terpene alcohols, with composition varying by production method and turpentine source. It is not a single pure chemical with one fixed molecular structure. A manufacturer TDS associates CAS 8002-09-3 with a steam-distilled Pinus palustris leaf oil and gives a product-specific constituent profile and physical-property ranges. That TDS does not establish that the catalog's “85%” is an assay or that this is the same commercial product.

BIS IS 4707 Part 2:2025 includes Pinus palustris oil/extract under a cosmetic ingredient entry and lists a peroxide-value control. That is not evidence of a home-care supplier grade, an 85% active matter value, or disinfectant efficacy. A pine-oil identity record alone cannot substantiate germ-kill claims; efficacy requires an appropriate finished-product test and applicable regulatory substantiation.

**Disposition:** Keep this as a variable natural mixture/UVCB-type solvent blend. Block any model treating it as a pure molecule or assigning a universal HLB/CMC. Do not use 85% as verified active matter or infer antimicrobial efficacy.

Sources:
- US EPA Substance Registry Services — Oils, pine: https://cdxapps.epa.gov/oms-substance-registry-services/substance-details/157099
- Chem Best Industries Pine Oil TDS: https://www.chemeagle.com.tw/proimages/pdf/chem/M200-891869_PINE_OIL_TDS.pdf
- BIS IS 4707 (Part 2):2025: https://www.services.bis.gov.in/tmp/PCD5517644_19062025_1.pdf

## 5. Implementation boundaries and next gates

1. Keep all six catalog records outside detergent surfactant classification and surfactant totals.
2. Do not promote catalog defaults (94%, 70%, 85%) into verified assays.
3. Resolve the STPP evidence registry ID mismatch before any sequestration-capacity consumer can use that record.
4. Require exact-product TDS/SDS and lot-matched CoA for STPP hydration/assay, glycolic acid assay/density, and pine oil composition/quality.
5. Keep STPP excluded from phosphate-free product pathways.
6. Keep glycolic acid dosing and pH/neutralization predictions blocked pending verified assay/density and validated acid model.
7. Keep pine-oil efficacy claims blocked pending finished-formula efficacy evidence.

**Batch 8 outcome:** 3 groups / 6 catalog records audited; 0 supplier lots verified; 0 catalog assay defaults promoted; 0 surfactant routes added. Phase 4B remains OPEN. Phase 5 remains LOCKED.
