# Phase 4B Identity Source Audit — Batch 16: Poloxamer 184 / Pluronic PE 6400

**Audit date:** 2026-12-08  
**Candidate group:** MICG-107; 1 catalog record  
**Disposition:** Poloxamer 184 / EO-PO-EO block-copolymer identity candidate supported; exact received commercial grade and lot remain unverified. A functional-routing gap was identified. Phase 4B remains OPEN; Phase 5 remains LOCKED.

## Executive result

| Candidate group | Catalog records | Identity disposition | Functional class | Missing evidence |
|---|---:|---|---|---|
| MICG-107 — Poloxamer 184 | 1 | CAS 9003-11-6 and INCI Poloxamer 184 support an EO/PO/EO block-copolymer candidate; BASF identifies Pluronic PE 6400 as its product PRD 30044133 | Low-foaming nonionic surfactant | Exact supplier/brand confirmation for received stock, current TDS/SDS, matching-lot CoA, explicit functional-routing support |

**Batch result:** 1 candidate group / 1 catalog record reviewed; 0 received supplier lots verified; 0 matching-lot CoAs verified; 0 grade-specific active assays verified; 0 HLB/CMC approvals; 0 detergent formula or cleaning-performance approvals.

## Catalog record

- ID: `pluronic-pe-6400`
- Name: Pluronic Low-Foam Nonionic EO/PO (PE 6400)
- Category: Nonionic Surfactant
- CAS: 9003-11-6
- INCI: Poloxamer 184
- Catalog function: “Zero-Foam Wetting & Rinse Aid Sheeting Agent”
- Catalog `activeDefault: 100`
- Catalog `hlb: 15.0`
- Description: block copolymer for machine dishwashers

The catalog fields are not supplier-lot evidence. In particular, “zero-foam”, 100% active and HLB 15.0 require independent qualification before they can be used as formula facts.

## Identity and product-family evidence

BASF's product finder identifies Pluronic PE 6400 as product PRD 30044133 and lists CAS 9003-11-6. BASF product-range material describes PE 6400 as a liquid EO-PO-EO block polymer, approximately 40% EO, with an approximate molecular mass of 2,900. FDA's substance record lists Poloxamer 184 and synonyms including Pluronic L64 and Pluracare L64. The USP-NF Poloxamer definition describes poloxamers as synthetic EO/PO block copolymers; INCI reference material associates Poloxamer 184 with the EO/PO block-length family commonly represented as EO13/PO30 (two terminal EO blocks).

These sources support a chemically plausible identity relationship between the catalog's Pluronic PE 6400 / Poloxamer 184 naming. They do not prove the material actually received by the user is manufactured by BASF, is PRD 30044133, or meets the manufacturer's current specification. CAS 9003-11-6 is shared across multiple poloxamer grades; CAS alone cannot distinguish their EO/PO block ratios, molecular weight, physical form or performance.

## Function: low-foaming nonionic surfactant, not zero-foam

BASF and its distributor information characterize Pluronic PE 6400 as a low-foaming nonionic EO/PO block-copolymer surfactant. The catalog phrase “Zero-Foam” is stronger than the evidence and should not be interpreted literally. Low-foam behaviour is relative and depends on dilution, temperature, water hardness, soil load, co-surfactants, mechanical action and test method. It does not guarantee zero foam in a finished dishwash product.

The ingredient class is a nonionic surfactant, not a polymeric thickener or an inert rinse aid. Its wetting, detergency, dispersing and foam-control balance must be assessed in the actual machine-dishwash matrix. No performance score or dosage is approved by this identity audit.

## Functional-routing gap

The current `ingredientFunctionalRouting` decision table does not contain an explicit route for `pluronic-pe-6400`. The routing resolver therefore returns no decision for this ingredient. This is a missing classification rule, **not evidence that the ingredient is not a surfactant**.

Do not grant surfactant active-matter credit through an inferred fallback. A deliberate routing change is required to add an explicit nonionic block-copolymer role and define whether active matter is eligible. That change should be implemented with its own reviewed code diff and regression tests. Until then, formula calculations must treat this ingredient as unresolved for active-matter credit rather than silently counting or misclassifying it.

## Active matter, HLB and CMC disposition

- Catalog `activeDefault: 100` is not a matching-lot assay.
- A manufacturer or distributor statement of nominal 100% active for a named product, if obtained, remains a product specification comparator; it does not replace the COA for the received lot.
- Do not credit 100% active in formula calculations until exact grade identity, supplier specification, lot assay basis and the routing rule are all bound.
- Catalog `hlb: 15.0` is not verified here as the Griffin HLB for the exact PE 6400 grade. Do not substitute an HLB for a different poloxamer grade.
- No pure-component CMC is approved. Commercial EO/PO block copolymer grade distributions and test conditions matter.

## Safety and handling gate

Obtain the current SDS for the exact product code and manufacturing region. Do not transfer an SDS from another poloxamer grade or supplier. Follow the delivered SDS for eye/skin protection, spill handling and storage. The available identity and product-finder pages do not establish the classification of the received lot.

## Required exact-grade and lot evidence

1. Manufacturer legal name, manufacturing site, supplier/distributor, exact product name and product number; confirm whether the delivered material is BASF Pluronic PE 6400 PRD 30044133.
2. Current manufacturer TDS and jurisdiction-appropriate SDS for the exact product code.
3. Grade specification for EO content, PO/EO block architecture, molecular-weight range/distribution, hydroxyl number or other defined identity controls, physical form, cloud point and pH.
4. Matching received-lot CoA with lot number, numeric test results, methods, units, specification limits, dates and traceability.
5. Active-content/solids result and its method/basis, not a catalog default.
6. HLB method and grade-specific value, if HLB is to be used at all; do not infer from a generic poloxamer family value.
7. Separate machine-dishwash validation: low-foam profile across operating temperatures, wetting/rinse behaviour, soil removal, hard-water response, compatibility with builders/chelants/other surfactants, residue and storage stability.

## Source register

- BASF Care 360, Pluronic PE 6400 product finder, PRD 30044133 / CAS 9003-11-6: https://care360.basf.com/global/en/Product-Finder/30044133
- U.S. FDA GSRS, Poloxamer 184 synonyms and Pluronic L64 / Pluracare L64 mappings: https://precision.fda.gov/ginas/app/ui/substances/BIS92ZSF57
- USP-NF, Poloxamer definition and EO/PO block-copolymer identity: https://doi.org/10.31003/USPNF_M66210_05_01
- BASF product range, Pluronic PE 6400 physical form, EO content and molecular mass comparator: https://www.basf.com/dam/jcr%3A18d3e3b1-4779-3ac6-b00b-5048651fdcb3/basf/www/kr/documents/ko/product/Product%20range_Europe.pdf
- BASF product range / application document showing low-foam EO/PO block-polymer role and PE 6400 cloud point: https://atamankimya.com/Assets/Documents/BASF_Crop_Protection_Additives_20260511_184256.pdf
- IMCD product listing, Pluronic PE 6400 by BASF as low-foaming nonionic surfactant: https://www.imcd.fr/product/pluronic-pe-6400/01t6M00000JYROyQAP
- PubChem, Poloxamer 184 reference record: https://pubchem.ncbi.nlm.nih.gov/compound/Poloxamer%20184

## Scientific and data-integrity controls

- CAS 9003-11-6 identifies a broad poloxamer family and does not by itself distinguish Poloxamer 184.
- The BASF PE 6400 product page is a product identity comparator, not proof of the user's received supplier/lot.
- Low-foaming is not zero-foam.
- Catalog activeDefault 100 and HLB 15.0 are not received-lot assay or grade-verified properties.
- This is a surfactant class, but active-matter routing is currently unmapped; no active credit until routing and exact-grade assay are verified.
- No dosage, machine-dishwash performance, HLB/CMC, stability or finished-product approval is granted.
- Phase 4B remains OPEN; Phase 5 remains LOCKED.
