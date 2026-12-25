# Phase 4B Identity Source Audit — Batch 25: Nonoxynol-10 (MICG-116)

**Audit date:** 2026-12-26  
**Candidate group:** MICG-116  
**Catalog records:** `np-10`, `np-10-tech`, `np-10-pure`, `np-10-sol`  
**Catalog identity:** Nonylphenol Ethoxylate 10EO (NP-10); CAS 9016-45-9; INCI Nonoxynol-10  
**Disposition:** Nonionic nonylphenol-ethoxylate family is supported; the exact EO distribution, isomer/branching profile, supplier grade, commercial composition and matching-lot assay are unresolved. Explicit functional routing is fail-closed.

## 1. Catalog inventory

| Catalog ID | Catalog label | activeDefault | HLB |
|---|---|---:|---:|
| `np-10` | Nonylphenol Ethoxylate 10EO (NP-10) | 100 | 13.3 |
| `np-10-tech` | NP-10 Technical Grade | 100 | 13.3 |
| `np-10-pure` | NP-10 High Purity / R&D Grade | 100 | 13.3 |
| `np-10-sol` | NP-10 Custom Concentrated Solution | 50 | 13.3 |

These are catalog declarations only. They do not establish supplier assay, active matter, total solids, nonvolatile content, EO distribution or matching-lot potency. Supplier-grade verification: **0/4**; matching-lot CoAs: **0/4**; independent assays: **0/4**.

## 2. Identity and CAS scope

- The Cosmetic Ingredient Review (CIR) report defines Nonoxynol-10 as an ethoxylated alkyl phenol with an average value of about 10 ethylene-oxide units; its listed CAS identifiers include 9016-45-9 as a generic identifier alongside other generic and isomer/branch-specific CAS numbers. Source: https://www.cir-safety.org/sites/default/files/nonoxy092015tent.pdf
- ECHA identifies CAS 9016-45-9 as nonylphenol, ethoxylated (EC 500-024-6), within the wider nonylphenol ethoxylate (NPE) substance group. The group includes other CAS identities for branched and isononylphenol ethoxylates. This demonstrates that CAS alone does not encode a unique average EO number or exact isomer distribution. Source: https://echa.europa.eu/en/substances-restricted-under-reach/-/dislist/details/0b0236e180a8d772
- A commercial supplier comparator, Spectrum Tergitol NP-10, lists CAS 127087-87-0 rather than the catalog CAS 9016-45-9. It is a related NPE grade, not an interchangeable exact-grade identity reference. Source: https://www.spectrumchemical.com/pdfdetails/pdf/index/productSku/T1273/
- A public Indian supplier page for “Nonyl phenol ethoxylate 10” lists CAS 9016-45-9, but its displayed “NPE-3 / triethoxylated” synonym conflicts with the Nonoxynol-10 INCI and its 10EO product title. Its stated values (99.5% active, cloud point 56–60°C, pH 6–8 and hydroxyl value 85–90 mg KOH/g) must therefore be treated as supplier-page claims with an unresolved nomenclature inconsistency, not as verified NP-10 specifications. Source: https://www.matangiindustries.com/products/nonyl-phenol-ethoxylate-10/

**Identity conclusion:** The catalog description is consistent with a nonionic NPE surfactant family. It does not prove that all four catalog variants are the same commercial product, that the material has a narrow 10EO distribution, or that the technical/pure/solution labels correspond to actual supplier grades. Require the manufacturer name, exact product code, full chemical description, average EO value and distribution, alkyl-chain/isomer profile, composition and matching-lot CoA.

## 3. Function and property-model disposition

- **Surfactant class:** Nonionic NPE family identity is supported at family level.
- **Functional routing:** all four catalog IDs are explicitly `BLOCKED / IDENTITY_UNRESOLVED` for quantitative model use until exact supplier-grade identity and assay are documented. This is an evidence gate, not a claim that NPEs are not surfactants.
- **Active matter:** catalog defaults 100/50 are unverified. Do not count them as verified surfactant active matter.
- **HLB:** catalog HLB 13.3 is not supplier-verified. A Griffin-style calculation from an assumed average 10EO composition may be used only as an explicitly labelled theoretical screening estimate; it is not a measured grade value and does not capture commercial EO/isomer distributions.
- **CMC:** do not assign a pure-component CMC to an unidentified commercial ethoxylate distribution or use a literature value as a lot-specific value.
- **Performance:** no verified cloud point, wetting, emulsification, detergency, foam, rinsing, hard-water response, electrolyte tolerance, low-temperature clarity, dose-response or finished-formula compatibility is established for these catalog records.

## 4. Environmental and regulatory boundary

- US EPA states that NPEs are nonionic surfactants used in consumer and industrial products; it identifies high aquatic toxicity and explains that NPEs degrade in the environment to nonylphenol, which is more persistent and extremely toxic to aquatic organisms. Source: https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/risk-management-nonylphenol-and-nonylphenol-ethoxylates
- EPA's alternatives-assessment partnership identifies eight safer alternatives to NPEs and describes concerns about NPEs and their degradates in aquatic environments. Source: https://www.epa.gov/saferchoice/partnership-evaluate-alternatives-nonylphenol-ethoxylates
- EU REACH Annex XVII Entry 46 restricts NPEs at or above 0.1% by weight in mixtures for domestic cleaning and several other listed uses, subject to the regulation's stated exceptions. This is an EU-market restriction; it is not a statement of Indian law. Source: https://echa.europa.eu/documents/10162/e5842a1e-e9f9-6096-2829-72f71c00eaab
- EU REACH Entry 46a separately restricts NPE in washable textile articles at or above 0.01% by weight of the article. This article-level rule should not be misrepresented as a detergent concentration limit. Source: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32016R0026

**Product decision:** NPE-10 should not be presented as an eco-friendly, readily biodegradable, low-aquatic-toxicity or environmentally benign ingredient on the evidence reviewed. For a phosphate-free or lower-impact household detergent, the preferred engineering decision is to evaluate an NPE-free nonionic alternative and substantiate it with supplier documentation and comparative performance/environmental evidence. Check current destination-market rules before export.

## 5. Supplier evidence required before unlocking

1. Manufacturer legal name, exact product code and signed confirmation that the material is Nonoxynol-10 / NPE-10.
2. Average EO number and distribution, alkyl-chain distribution, linear/branched isomer profile and exact CAS/EC cross-reference.
3. Full composition: active matter, water, nonvolatile content, free nonylphenol, residual ethylene oxide, 1,4-dioxane where relevant, salts, solvents and other additives.
4. Current grade-specific TDS and SDS; matching-lot CoA with assay methods, hydroxyl value, water, color, pH, cloud point and density.
5. Exact test methods and conditions for cloud point, pH, active matter and viscosity; do not compare supplier values without method equivalence.
6. Applicable regulatory statements for the intended product category and destination market, including NPE restrictions.
7. Detergent-use data for the actual formulation: dose, temperature/pH window, builder/electrolyte tolerance, surfactant compatibility, rinsing and storage stability.

## 6. Bench validation plan after identity is resolved

- Verify supplier assay and key identity markers on a matching lot; where needed, use suitable chromatographic/analytical methods to characterize EO distribution and free nonylphenol rather than relying on CAS alone.
- Measure cloud point and phase behaviour in deionized water and the actual electrolyte/builder matrix across intended storage and wash temperatures.
- Run controlled wetting, detergency, oil-emulsification and rinse tests against an NPE-free comparator at equal verified active matter.
- Test compatibility with the actual anionic/amphoteric/nonionic surfactant blend, chelants, builders, fragrance and preservative.
- Assess finished-product stability (phase separation, haze, color, odor, viscosity and pH) under real-time and justified accelerated conditions.
- Do not claim environmental superiority from biodegradation assumptions; use relevant OECD biodegradation and aquatic-toxicity testing or reliable supplier evidence for the exact grade and applicable mixture.

## 7. Evidence readiness and limitations

**Evidence status:** family-level nonionic NPE identity supported; exact catalog supplier grades verified **0/4**; matching-lot CoAs **0/4**; independent assays **0/4**; finished-formula compatibility tests not performed; comparative cleaning tests not performed; environmental fate/toxicity tests on these catalog grades not performed; accredited laboratory validation not performed.

**Readiness level: NOT READY for quantitative grade-specific formula approval.** The public sources establish family identity and material/environmental context only. They do not validate the catalog's 100/50 active defaults, HLB 13.3, cloud point, CMC, dose, cleaning performance or safety of any finished formula.

**Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources

- CIR, Safety Assessment of Nonoxynols: https://www.cir-safety.org/sites/default/files/nonoxy092015tent.pdf
- ECHA, REACH restricted NPE group and member CAS identifiers: https://echa.europa.eu/en/substances-restricted-under-reach/-/dislist/details/0b0236e180a8d772
- US EPA, Risk Management for Nonylphenol and NPEs: https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/risk-management-nonylphenol-and-nonylphenol-ethoxylates
- US EPA, Partnership to Evaluate Alternatives to NPEs: https://www.epa.gov/saferchoice/partnership-evaluate-alternatives-nonylphenol-ethoxylates
- ECHA, REACH Annex XVII Entry 46: https://echa.europa.eu/documents/10162/e5842a1e-e9f9-6096-2829-72f71c00eaab
- EUR-Lex, Commission Regulation (EU) 2016/26, Entry 46a: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32016R0026
- Spectrum Chemical, Tergitol NP-10 comparator: https://www.spectrumchemical.com/pdfdetails/pdf/index/productSku/T1273/
- Matangi Industries, Nonyl Phenol Ethoxylate 10 supplier page (nomenclature inconsistency noted): https://www.matangiindustries.com/products/nonyl-phenol-ethoxylate-10/
