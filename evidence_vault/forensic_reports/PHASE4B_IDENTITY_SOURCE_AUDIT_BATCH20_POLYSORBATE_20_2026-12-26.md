# Phase 4B Identity Source Audit — Batch 20: MICG-111 Polysorbate 20

**Date:** 2026-12-26  
**Candidate group:** MICG-111  
**Catalog variants:** `polysorbate-20`, `polysorbate-20-tech`, `polysorbate-20-pure`, `polysorbate-20-sol` (4 records)  
**Catalog identity:** CAS 9005-64-5; INCI Polysorbate 20  
**Disposition:** Public compendial sources support the Polysorbate 20 substance-family identity. No exact supplier grade or matching-lot CoA is verified for any catalog variant.

## 1. Identity finding

The current USP–NF definition identifies Polysorbate 20 as laurate ester(s) of sorbitol and its anhydrides, ethoxylated with approximately 20 moles of ethylene oxide per mole of sorbitol/sorbitol anhydrides. The FCC definition likewise describes a mixture of laurate partial esters and ethoxylated sorbitol/sorbitol-anhydride species. The fatty-acid source may be vegetable, animal or synthetic.

This is a distribution of related ester/ethoxylate species, not one chemically pure molecular species with a unique fixed molecular formula. CAS 9005-64-5 is appropriate as a substance-family identifier, but it does not prove the feedstock source, fatty-acid distribution, ethoxylation distribution, residuals or commercial grade.

## 2. Functional classification

Polysorbate 20 is a hydrophilic nonionic surfactant/emulsifier and solubilizer. Its common formulation roles include fragrance/essential-oil solubilization, wetting and oil-in-water emulsification. Its high hydrophilicity makes it a plausible fragrance-solubilization aid, but this identity audit does not establish a detergent dosage, cleaning contribution, foam profile or compatibility in any specific laundry formula.

It should not be treated as an anionic detergent active such as LAS or SLES. Do not infer that a high catalog HLB means high laundry soil-removal performance.

## 3. Catalog defaults and scientific cautions

The four catalog entries currently use `activeDefault: 100` and `hlb: 16.7`.

- **Active default:** 100 is a catalog default, not a supplier assay, guaranteed 100% active matter, or lot-specific result. The product is a complex nonionic surfactant mixture; no exact-grade assay method or supplier CoA has been bound to these records.
- **HLB:** 16.7 is a commonly declared nominal value on supplier literature. HLB is an empirical formulation descriptor for this commercial mixture, not a universal immutable molecular constant. Preserve it only as a typical/catalog reference with provenance and uncertainty; do not use it as evidence of grade identity.
- **CMC:** Do not assign one universal pure-component CMC to the catalog entry. Any reported value must be tied to a specific material, method, temperature, water composition and measurement technique. Mixed ethoxylate/ester distributions and test conditions matter.
- **Molecular formula / molecular weight:** Avoid a single exact molecular formula or molecular weight for the commercial mixture. Generic supplier database records or simplified representations do not override the compendial mixture definition.

## 4. Grade variability and evidence requirements

Supplier specifications illustrate useful quality-control attributes, but they are not interchangeable and do not verify the four catalog records. Examples reviewed include:
- Adani Wilmar ADWIL ET PS20: acid value, pH of 5% solution, saponification value, hydroxyl value, Karl Fischer water, iodine value, free ethylene oxide and 1,4-dioxane limits.
- Thermo Fisher catalog specification: water, saponification value, acid value, hydroxyl value, dioxane and refractive index.
- USP/FCC compendial definitions and requirements, including fatty-acid composition/oxyethylene characteristics where applicable.

For each actual supplier grade, capture manufacturer, exact product code, grade designation, revision/date, intended application, feedstock origin if claimed, fatty-acid profile, oxyethylene content/distribution where declared, acid value, saponification value, hydroxyl value, water by Karl Fischer, peroxide value, free ethylene oxide, 1,4-dioxane, residual solvents/heavy metals where grade-relevant, test methods, limits and lot-specific CoA. A supplier comparator or public example CoA is not evidence for the user's delivered lot.

## 5. Functional routing status

The canonical catalog classifies the four entries as `Nonionic Surfactant`, with a fragrance/oil solubilizer function, catalog active default 100 and HLB 16.7. The current explicit functional-routing table does not contain a dedicated Polysorbate 20 decision. The identity audit therefore does not silently add or infer a production routing rule. A separate routing change would need a reviewed role definition and regression coverage, including the distinction between nonionic solubilizer/emulsifier function and primary laundry soil-removal surfactant contribution.

## 6. Formula-use boundaries

No formula approval, cleaning score, grease-removal claim, foam claim, hard-water performance claim, recommended dosage, preservation benefit or long-term stability claim is established here. Before use in a specific detergent:
1. Verify exact supplier grade and lot documents.
2. Screen fragrance/oil solubilization at intended fragrance load and product pH.
3. Check clarity/turbidity and phase separation over temperature cycling.
4. Check compatibility with the actual anionic/amphoteric surfactant blend, electrolyte, builder and preservative.
5. Measure foam and cleaning contribution separately from the primary surfactant system.
6. Confirm accelerated and real-time stability before release.

## 7. Sources reviewed

1. USP–NF 2026, Polysorbate 20 definition: https://doi.usp.org/USPNF/USPNF_M66800_05_01.html
2. USP Food Chemicals Codex, Polysorbate 20 description: https://doi.usp.org/USPFCC/FCC_F100480_03_01.html
3. Adani Wilmar, ADWIL ET PS20 technical data sheet: https://5.imimg.com/data5/SELLER/Doc/2025/5/509043801/UU/UB/XH/4778889/polysorbate-20-tween-20-adwil-et-ps-20.pdf
4. Thermo Fisher, Polysorbate 20 product specification: https://assets.thermofisher.com/chem-specs-pdf/retrievePdf?countryCode=cn&erp_type=CN_E1_LCD&rootSku=23336&sku=233360010
5. Bloomchemag, Polysorbate 20 product specification: https://www.bloomchemag.com/assets/images/bloom/Emulsifiers/SPECS_Polysorbate-20.pdf
6. Matangi Industries, Polysorbate 20 product page: https://www.matangiindustries.com/products/polysorbate-20-6/

**Source-quality note:** Supplier documents are grade-specific comparators only. At least one reviewed supplier PDF contains a conflicting synonym line referring to monooleate while naming Polysorbate 20; do not copy such inconsistent wording into canonical identity. USP/FCC definitions control the substance-family description.

## 8. Audit disposition

| Measure | Result |
|---|---:|
| Candidate groups audited | 1 |
| Catalog records covered | 4 |
| Chemical identity candidate supported | 1 |
| Exact supplier grades verified | 0 |
| Matching-lot CoAs verified | 0 |
| Supplier/lot active assay verified | 0 |
| Formula approvals granted | 0 |

**Phase 4B remains OPEN; Phase 5 remains LOCKED.** This batch supports substance-family identity and scientific cautions only; it is not supplier-grade verification, lot release or finished-formula validation.
