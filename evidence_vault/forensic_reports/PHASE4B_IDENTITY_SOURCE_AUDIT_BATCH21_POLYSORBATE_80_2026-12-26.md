# Phase 4B Identity Source Audit — Batch 21: MICG-112 Polysorbate 80

**Date:** 2026-12-26  
**Candidate group:** MICG-112  
**Catalog variants:** `polysorbate-80`, `polysorbate-80-tech`, `polysorbate-80-pure`, `polysorbate-80-sol` (4 records)  
**Catalog identity:** CAS 9005-65-6; INCI Polysorbate 80  
**Disposition:** USP–NF, FCC and JECFA sources support the Polysorbate 80 substance-family identity. Exact supplier grades and matching-lot CoAs are not verified for any of the four catalog variants.

## 1. Identity finding

USP–NF defines Polysorbate 80 as a mixture of partial esters of fatty acids, mainly oleic acid, with sorbitol and its anhydrides ethoxylated with approximately 20 moles of ethylene oxide per mole of sorbitol and sorbitol anhydrides. FCC describes the material as oleate partial esters of sorbitol and sorbitol anhydrides condensed with approximately 20 moles of ethylene oxide. JECFA likewise identifies a mixture of partial esters rather than one isolated molecular species.

CAS 9005-65-6 and INCI Polysorbate 80 are supported at the substance-family level. These identifiers do not establish the exact fatty-acid distribution, feedstock origin, ethoxylation distribution, impurity profile, manufacturing process or commercial grade.

## 2. Functional classification

Polysorbate 80 is a nonionic surfactant, emulsifier, dispersing agent and solubilizer. Its oleate-rich hydrophobic portion makes it useful for emulsifying oily materials. It is not interchangeable with anionic laundry detergents such as LAS or SLES and must not be assumed to provide equivalent primary soil-removal performance.

The presence of a nonionic surfactant classification does not establish a particular laundry dosage, grease-removal score, foam contribution, hard-water performance or fabric-care outcome.

## 3. Catalog defaults and limitations

The four catalog records currently declare:
- Powder/undiluted variants `polysorbate-80`, `polysorbate-80-tech`, `polysorbate-80-pure`: `activeDefault: 100`
- Custom solution variant `polysorbate-80-sol`: `activeDefault: 50`
- All four variants: catalog `hlb: 15.0`

These values are catalog defaults only:
- The 100 defaults do not prove 100% active matter, purity or a supplier assay.
- The 50 default does not prove 50% Polysorbate 80 solids or composition of the custom solution. Carrier, water, preservatives and other ingredients are unknown.
- HLB 15.0 is a nominal formulation descriptor, not proof of grade identity or a guaranteed batch-specific value.
- Do not assign one universal pure-component CMC to the commercial mixture. Any CMC claim requires a defined material, method, temperature, water composition and measurement technique.
- Avoid treating the commercial material as a single pure molecule with one exact molecular formula or molecular weight. Nominal/empirical representations in some references do not erase its mixture nature.

## 4. Grade quality attributes and required evidence

The JECFA monograph describes an oxyethylene-group assay range for its specified food-additive material. This is not automatically a release specification for industrial detergent-grade Polysorbate 80. USP/FCC and supplier documents may use different compendial or grade-specific tests and limits.

For each actual supplier grade, request current exact-grade TDS and SDS plus a CoA matching the delivered lot. Capture manufacturer, product code, grade, revision, intended application, fatty-acid composition/profile, oxyethylene content, acid value, saponification value, hydroxyl value, water, peroxide value, iodine value where specified, residual free ethylene oxide and 1,4-dioxane where specified, test methods, numerical results, limits and assay basis. For the solution variant, require complete composition and measured Polysorbate 80 content/solids with method.

A public compendial monograph, supplier comparator or generic example CoA does not verify the user's supplier grade or delivered lot.

## 5. Functional-routing status

The canonical catalog classifies all four entries as `Nonionic Surfactant` and assigns an emulsifier-for-oily-formulations function. The current explicit functional-routing table does not contain a dedicated Polysorbate 80 decision. This audit does not silently add a production routing rule. A separate routing change requires review of the precise role semantics and regression coverage, especially the difference between nonionic emulsification/solubilization and primary laundry cleaning-active contribution.

## 6. Formula-use boundaries and validation

No formula approval, dosage recommendation, active-matter claim, HLB validation, cleaning score, foam claim, hard-water performance claim, compatibility claim, preservation benefit or stability claim is established by this identity audit.

Before using a selected grade in a detergent:
1. Verify exact supplier-grade identity and lot documents.
2. Measure actual material content/solids for any supplied solution.
3. Screen oil/fragrance emulsification at the intended load and product pH.
4. Check clarity, turbidity, separation and temperature-cycle stability.
5. Check compatibility with the actual LAS/SLES/AOS/CAPB blend, builders, electrolyte and preservative.
6. Evaluate cleaning and foam contribution separately from the primary detergent surfactants.
7. Complete accelerated and real-time stability before finished-product release.

## 7. Sources reviewed

1. USP–NF, Polysorbate 80 definition: https://doi.usp.org/USPNF/USPNF_M66830_04_01.html
2. USP Food Chemicals Codex, Polysorbate 80 description: https://doi.usp.org/USPFCC/FCC_F100483_03_01.html
3. FAO/JECFA, Polyoxyethylene (20) Sorbitan Monooleate monograph: https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/Monograph1/Additive-321.pdf
4. European Medicines Agency, polysorbates physicochemical properties and CAS identities: https://www.ema.europa.eu/en/documents/scientific-guideline/information-package-leaflet-regarding-polysorbates-used-excipients-medicinal-products-human-use_en.pdf
5. FDA Substances Added to Food database, Polysorbate 80 identity and technical effects: https://www.hfpappexternal.fda.gov/scripts/fdcc/index.cfm?id=POLYSORBATE80&set=FoodSubstances
6. Merck/Sigma-Aldrich USP Polysorbate 80 Reference Standard product information: https://www.merckmillipore.com/IN/en/product/usp/1547969

**Source-quality note:** USP/FCC/JECFA support the substance-family identity and specified compendial characteristics. EMA describes polysorbates as mixtures and distinguishes Polysorbate 80 from Polysorbate 20. None of these sources verifies the user's supplier, exact industrial grade or received lot.

## 8. Audit disposition

| Measure | Result |
|---|---:|
| Candidate groups audited | 1 |
| Catalog records covered | 4 |
| Chemical identity candidate supported | 1 |
| Exact supplier grades verified | 0 |
| Matching-lot CoAs verified | 0 |
| Supplier/lot active assays verified | 0 |
| Explicit functional routes added | 0 |
| Formula approvals granted | 0 |

**Phase 4B remains OPEN; Phase 5 remains LOCKED.** This batch is a substance-family identity and catalog-default audit, not supplier-grade verification, lot release or finished-formula validation.
