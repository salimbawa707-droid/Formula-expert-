# Phase 4B Identity Source Audit — Batch 18: MICG-109 CMC / Cellulose Gum

**Date:** 2026-12-08  
**Candidate group:** MICG-109  
**Catalog variants:** `cmc-technical`, `cmc-technical-tech`, `cmc-technical-pure`, `cmc-technical-sol` (4 records)  
**Catalog identity:** CAS 9004-32-4; INCI Cellulose Gum  
**Disposition:** Chemical identity candidate supported; 0 supplier grades verified and 0 matching-lot CoAs verified; exact supplier-grade and received-lot evidence remain blocked.

## 1. Identity finding

The four catalog entries consistently identify CAS 9004-32-4 and INCI Cellulose Gum. Public references support the chemical family as sodium carboxymethyl cellulose (Na-CMC / cellulose gum). This supports an identity candidate at the substance-family level only. It does not establish manufacturer, commercial grade, degree of substitution (DS), molecular-weight distribution, viscosity class, purity, carrier system or received-lot composition.

## 2. Grade distinctions are material

CMC is not a single interchangeable viscosity grade. Published specifications demonstrate substantial grade variation:

- Detergent-grade technical CMC examples may have lower purity and lower DS, with viscosity measured at a stated concentration and test method. One detergent technical bulletin gives DS 0.45–0.60 and describes laundry anti-redeposition use.
- Other technical detergent product listings show DS around 0.65–0.85 and viscosity ranges such as 200–800 cP at 2%; this is a comparator, not the user's grade.
- High-purity sodium CMC specifications may state dry-basis assay, DS, moisture, pH, salt/ash limits and viscosity at 1% or 2% at 25°C. Values measured at different concentrations, spindle, speed or temperature must not be compared as if equivalent.

The grade identity request must therefore capture: exact manufacturer and product code; DS and method; viscosity range with concentration, temperature, spindle and speed; assay basis; moisture/loss on drying; NaCl/ash/sodium glycolate limits where applicable; particle size; pH; and lot-specific CoA.

## 3. Functional classification and model guard

CMC is a water-soluble anionic cellulose polymer used as a soil anti-redeposition/dispersing polymer and, depending on grade and formulation, as a rheology modifier. It is **not a primary detergent surfactant**. The four catalog records are explicitly routed as `POLYMERIC_DISPERSANT` with an anionic charge class, but:

- `activeMatterEligible = false`
- `hlbEligible = false`
- `pureComponentCmcEligible = false`

Do not count CMC polymer mass as surfactant active matter. Do not assign HLB or a pure-component surfactant CMC. Polymer solids are a separate composition/assay field, not surfactant active matter.

## 4. Catalog defaults and unresolved evidence

- Powder variants currently have `activeDefault: 100`; this is not a received-lot assay or guaranteed 100% polymer solids.
- The custom solution variant has `activeDefault: 50`; this does not establish 50% solids. Its water/carrier content, preservatives, salts and actual CMC solids remain unknown.
- No exact supplier/manufacturer grade TDS/SDS or matching received-lot CoA is verified for any of the four records.
- Public comparator TDS/specifications and example CoAs are not the user's supplier-grade or received-lot evidence.
- No dosage, detergent compatibility, clarity, viscosity, stability, anti-redeposition score, cleaning efficacy or finished-formula approval is inferred.

## 5. Required evidence to close grade/lot gate

For each catalog variant, obtain a current exact-grade TDS and SDS and a CoA matching the delivered lot. The documents must bind the same manufacturer, product code, grade and lot. The CoA must state numerical results, methods, units, specification limits and assay basis. For CMC, explicitly capture DS, viscosity with full test conditions, moisture, purity/assay basis, pH, NaCl/ash and any relevant residuals. For the solution variant, obtain full composition and measured polymer solids.

## 6. Sources reviewed

1. PubChem cellulose gum / sodium carboxymethyl cellulose identity: https://pubchem.ncbi.nlm.nih.gov/compound/Cellulose-gum
2. FAO/JECFA Sodium Carboxymethyl Cellulose monograph: https://www.fao.org/3/i2351e/i2351e.pdf
3. Environex technical bulletin describing typical detergent-grade CMC and laundry anti-redeposition function: https://www.environex.net.au/wp-content/uploads/2016/04/CMC.pdf
4. Hunan Sentai CMC detergent-grade product technical description: https://www.sodiumcmc.com/Liquid-Detergent-Thickener-for-Detergents-pd559428348.html
5. Macklin sodium CMC specification, showing DS and method-defined viscosity limits: https://api.macklin.cn/api/specification/download?item_code=S787399&lang=cn
6. ASES example CMC COA: https://ases.in/cdn/shop/files/Carboxy_Methyl_Cellulose_Sodium_CMC_-COA.pdf?v=6016136813784475047

These sources support identity/function and illustrate grade variability. They do not verify the user's exact supplier, product code or received lot.

## 7. Audit disposition

| Measure | Result |
|---|---:|
| Candidate groups audited | 1 |
| Catalog records covered | 4 |
| Chemical identity candidate supported | 1 |
| Exact supplier grades verified | 0 |
| Matching-lot CoAs verified | 0 |
| Primary surfactant active-matter eligible | 0 |
| HLB / pure-component CMC eligible | 0 |
| Formula approvals granted | 0 |

**Phase 4B remains OPEN; Phase 5 remains LOCKED.** This batch is an identity and functional-routing audit, not a supplier-document verification or formula validation.
