# Phase 4B Ingredient Reference Benchmark Audit — Batch 4 (Ingredients 61–80)

**Date:** 2026-12-26  
**Scope:** 20 unique candidate groups at positions 61–80 in the canonical supplier-grade provenance register (MICG-094 through MICG-115; IDs are not contiguous).  
**Purpose:** Public-source reference benchmarking, identity/grade triage and safe formula-engine routing recommendations only.

## Executive result

- 20 candidate groups reviewed against the canonical register.
- Public primary/compendial or named-product benchmarks were located for a number of entries; other entries remain held where public evidence does not resolve the exact catalog grade.
- Supplier-grade verification remains **NOT_VERIFIED** for all 20; matching-lot CoA remains **NOT_PROVIDED**. Public TDS, compendial monographs and supplier product pages are comparators, not proof of the user's delivered material.
- No catalog ingredient defaults, active fractions, CAS identities, formula calculations, formula approvals or engine behavior were changed in this documentation-only batch.
- No cleaning performance, compatibility, preservation efficacy, stability, safety, environmental performance or laboratory validation is claimed.

## High-priority identity, grade and application holds

1. **Sodium sulfate (MICG-094):** Industrial detergent grade and ACS/reagent grade specifications differ. DCM Shriram's Indian industrial benchmark reports purity >=99%, moisture <=0.5%, insolubles <=0.02%, Fe <=5 ppm and pH 9.5–10.5 for a 10% solution; ACS benchmarks use different impurity limits and 5% solution pH methods. Do not merge these specifications.
2. **STPP (MICG-095):** A named detergent-grade benchmark specifies >=94% Na5P3O10 and >=57% P2O5 with Phase I content 10–40%. Phase composition, assay basis and phosphate-market restrictions are separate gates.
3. **Carnauba wax emulsion (MICG-098):** DEUREX C 0301 W is a nonionic water-based emulsion with 29–31% wax solids, 98% particle size below 1 µm and pH 4–7. It is documented for polish/coating/care uses, not established for laundry/dishwash. Do not count wax solids as surfactant active.
4. **Sodium lignosulfonate (MICG-099):** Commercial grades vary by sodium/calcium form, lignosulfonate content, molecular distribution, sugar, ash and electrolyte content. A named grade reports >=95% dry matter but only >=55% lignosulfonate on dry basis. Treat as an anionic dispersant/polymer until detergent performance and compatibility are tested.
5. **Chloroxylenol / PCMX (MICG-102):** USP assay identity is >=98.5%, but that does not establish legal use level, biocidal claim eligibility or preservation efficacy in a finished detergent.
6. **Enzymes (MICG-103, 104, 114, 115):** Enzyme mass percentage is not enzyme activity. Activity must be reported in named units with substrate, pH, temperature, time and method. A granulate or another supplier's liquid product cannot establish catalog liquid-grade potency.
7. **Polyquaternium-37 (MICG-106):** PQ-37 is cationic. Named products have different carriers and solids (9–11% solids liquid vs inverse dispersion with mineral oil and nonionic emulsifier). Cationic polymer compatibility with anionic LAS/SLES/AOS is a major hold.
8. **Poloxamer 184 (MICG-107):** BASF Pluracare L64 is a named Poloxamer 184 comparator with cloud point 59–61°C, pH 5–7.5, water <=0.3% and MW 2,610–3,190 g/mol. Do not copy to other poloxamers.
9. **HPMC (MICG-110):** Catalog ID implies nominal 100,000 viscosity grade, while located JRS Type 2910 examples are low-viscosity 3–50 mPa·s at 2%. This is a grade mismatch, not evidence for the catalog grade.
10. **Styrene/Acrylates Copolymer (MICG-113):** CAS 9010-92-8 is identified by FDA/PubChem as styrene-methacrylic acid copolymer. That does not resolve whether catalog INCI “Styrene/Acrylates Copolymer” is the same polymer or prove nominal 30% solids.

## Evidence interpretation and engine policy

- Public compendial identity/assay can support a reference-level profile when identity scope matches. It does not verify the user's supplier, product code, commercial grade or lot.
- Named supplier TDS values are grade-specific. Do not transfer them to similarly named catalog records without a documented identity and grade match.
- **Active matter:** Do not conflate dry matter, total solids, polymer solids, surfactant active, total protein, enzyme activity units, wax solids or silicon content.
- **Functional routing:** CMC, HPMC, carbomer, PVP and PEG-120 Methyl Glucose Dioleate are polymers/thickeners or rheology modifiers, not primary surfactant active matter. Sodium lignosulfonate is a dispersant/polymer and must not automatically count as primary surfactant active. Panthenol and carnauba wax are not surfactants. PCMX is a biocidal active with separate regulatory/efficacy requirements.
- **Compatibility:** Cationic PQ-37 can be incompatible with anionic detergent surfactants. Carbomer/CMC/HPMC and other polymers require matrix-specific electrolyte, hardness and pH testing. Enzyme activity requires a separate assay and stability programme.
- Keep supplier-grade and lot verification states **NOT_VERIFIED / NOT_PROVIDED**. Public reference values may be shown as provenance-labelled benchmarks, but must not silently become verified production defaults.

## Per-ingredient audit

| ID | Ingredient | Public reference result / decision |
|---|---|---|
| MICG-094 | Sodium Sulfate | GRADE_SCOPE_HOLD — DCM Shriram Indian industrial anhydrous benchmark: purity >=99.0%, moisture <=0.5%, insolubles <=0.02%, Fe <=5 ppm, chloride traces, pH 10% solution 9.5–10.5. ACS/reagent specifications differ. [DCM Shriram](https://dcmsil.com/industrial-fibers/) |
| MICG-095 | Sodium Triphosphate | BENCHMARK_ONLY — STPP Group detergent-grade benchmark to GB/T 9983-2004: Na5P3O10 >=94%, P2O5 >=57%, Fe <=0.008%, insolubles <=0.10%, pH 10 g/L 9.2–10.0, Phase I 10–40%. [STPP Group](https://stppgroup.com/products/detergent-chemicals/sodium-tripolyphosphate/) |
| MICG-098 | Copernicia Cerifera Cera | APPLICATION_AND_GRADE_HOLD — DEUREX C 0301 W: nonionic water-based wax emulsion, solids 29–31%, 98% particles <1 µm, pH 4–7; documented for polish/coatings/care, not laundry/dishwash. [DEUREX TDS](https://www.deurex.com/files/19734D9809D/DEUREX-C-0301-W_TDS_EN_Carnauba-wax_emulsion.pdf) |
| MICG-099 | Sodium Lignosulfonate | GRADE_AND_FUNCTION_HOLD — GAC-NaLS-1 TDS: dry matter >=95%, lignosulfonate >=55% dry basis, pH 7–9.5, insolubles <=1.5%, reducing sugar <=7%, sulfate <=2%. Not primary surfactant active by default. [GAC-NaLS-1 TDS](https://www.lignincorp.com/wp-content/uploads/2026/11/Sodium-Lignosulfonate-Grade-One-TDS-GAC-NaLS-1.pdf) |
| MICG-100 | Panthenol | STANDARD_IDENTITY_BENCHMARK — USP Dexpanthenol: 98.0–102.0% on anhydrous basis. Distinguish D-panthenol from racemic panthenol; no detergent cleaning contribution. [USP](https://doi.usp.org/USPNF/USPNF_M23710_02_01.html) |
| MICG-101 | PEG-120 Methyl Glucose Dioleate | NAMED_GRADE_BENCHMARK_ONLY — Surfachem's Glucamate DOE-120 syrup is 70% active and intended as a personal-care cleansing thickener; do not copy to flakes or another grade. [Surfachem](https://surfachem.com/products/glucamate-doe-120-syrup-%28rspo-mb%29) |
| MICG-102 | Chloroxylenol | REGULATORY_AND_APPLICATION_HOLD — USP Chloroxylenol monograph: NLT 98.5% assay. This is not detergent-preservative authorization or finished-formula efficacy. [USP](https://doi.usp.org/USPNF/USPNF_M16420_02_01.html) |
| MICG-103 | Alpha-Amylase | ENZYME_ACTIVITY_UNVERIFIED — Novonesis Achieve Alpha 100 L is a named liquid automatic-dishwash amylase for starch soils and short/cool cycles below 45°C; public page does not disclose a transferable activity unit. [Novonesis](https://www.novonesis.com/en/node/770) |
| MICG-104 | Triacylglycerol Lipase | NAMED_PRODUCT_COMPARATOR — S&T detergent lipase comparator reports 100 KLU/g, pH 6.5–12 and 15–70°C; activity unit is tied to olive-oil hydrolysis under its method. Not a catalog-grade assay. [S&T](https://www.scientificandtechnical.com/products/detergent-lipase-enzyme) |
| MICG-105 | Carbomer | STANDARD_GRADE_BENCHMARK — USP Carbomer 940: crosslinked acrylic-acid polymer; COOH 56–68% dried basis; neutralized 0.5% aqueous dispersion viscosity 40,000–60,000 mPa·s. Matrix electrolytes/hardness may change viscosity. [USP](https://doi.usp.org/USPNF/USPNF_M13013_05_01.html) |
| MICG-106 | Polyquaternium-37 | CATIONIC_COMPATIBILITY_HOLD — DER K3700PF named PQ-37 liquid: cationic, 9–11% solids, pH 3–4.5; COSMEDIA CTH(M) is a different oil-based inverse dispersion. Do not assume anionic detergent compatibility. [DERYPOL](https://www.derypol.com/wp-content/documentation/INFORMACIONES-TECNICAS-TDS/DER-K3700PF_TDS_Cosmetics_EN-v1_0.pdf) |
| MICG-107 | Poloxamer 184 | NAMED_GRADE_BENCHMARK_ONLY — BASF Pluracare L64: cloud point 59–61°C, pH 5–7.5, water <=0.3%, MW 2,610–3,190 g/mol. Product-specific values only. [BASF TDS](https://biakhim.com.ua/index.php?Itemid=1173&id=799_3267c6d4619a75228b4a03b0ce5a465a&lang=&option=com_k2&task=download&view=item) |
| MICG-108 | PVP | NAMED_GRADE_BENCHMARK_ONLY — BASF Luviskol K30 powder: K 27–33, solids 95–100%, pH 3–7, residual vinylpyrrolidone <=100 ppm. Not surfactant active matter. [BASF TDS](https://promo.basf.com/campaign/Projetos/CaringForYou/Documentos/Geral/Luviskol%C2%AE%20K30%20Powder.pdf) |
| MICG-109 | Cellulose Gum | NAMED_GRADE_BENCHMARK_ONLY — Nouryon Cekol 150: Na-CMC >=99.5% dry basis, DS 0.75–0.85, viscosity 150–300 mPa·s at 2%, 25°C under Brookfield LV 2/60 rpm. Do not transfer to other grades. [Nouryon TDS](https://www.nouryon.com/globalassets/inriver/resources/pds-cekol-150-cellulose-gum-en.pdf) |
| MICG-110 | Hydroxypropyl Methylcellulose | GRADE_MISMATCH_HOLD — JRS Type 2910 examples are 3–50 mPa·s at 2%; this does not substantiate catalog hpmc-100k. Require matching high-viscosity grade TDS/CoA. [JRS HPMC brochure](https://www.jrsj.jp/pharma-wAssets/docs/brochures/br-vivapharm-hpmc.pdf) |
| MICG-111 | Polysorbate 20 | COMPENDIAL_REFERENCE_ONLY — EMA/Ph. Eur. summary: HLB 16.7, CMC ~60 µg/mL at 25°C, acid value <=2, hydroxyl 96–108, saponification 40–50. Reference descriptors, not detergent cleaning proof. [EMA](https://www.ema.europa.eu/en/documents/scientific-guideline/information-package-leaflet-regarding-polysorbates-used-excipients-medicinal-products-human-use_en.pdf) |
| MICG-112 | Polysorbate 80 | COMPENDIAL_REFERENCE_ONLY — EMA/Ph. Eur. summary: HLB 15.0, CMC ~14 µg/mL at 25°C, acid <=2, hydroxyl 65–80, saponification 45–55, oleic acid >58%; NF comparator adds water/peroxide/dioxane limits. [EMA](https://www.ema.europa.eu/en/documents/scientific-guideline/information-package-leaflet-regarding-polysorbates-used-excipients-medicinal-products-human-use_en.pdf) |
| MICG-113 | Styrene/Acrylates Copolymer | IDENTITY_SCOPE_HOLD — FDA/PubChem map CAS 9010-92-8 to styrene-methacrylic acid copolymer; this does not prove equivalence to catalog INCI Styrene/Acrylates Copolymer or 30% emulsion solids. [FDA](https://hfpappexternal.fda.gov/scripts/Fdcc/index.cfm?id=STYRENEMETHACRYLICACIDCOPOLYMER&set=IndirectAdditives) |
| MICG-114 | Cellulase | ENZYME_ACTIVITY_AND_FORM_HOLD — Novonesis Celluclean Evity 4500 T is a granular laundry cellulase for low-temperature washing; it cannot verify catalog liquid grade or activity. Supplier warns about enzyme dust/aerosol sensitization. [Novonesis](https://www.novonesis.com/en/biosolutions/household-care/laundry/whiteness-and-brightness/celluclean-evity-4500-t) |
| MICG-115 | Subtilisin | ENZYME_ACTIVITY_AND_GRADE_HOLD — Novonesis Progress Power 100 L is a named liquid protease for laundry soap bars and described as high-pH robust; public page does not provide transferable activity assay for catalog grade. [Novonesis](https://www.novonesis.com/en/biosolutions/household-care/laundry/stain-removal/protein-stains/progress-power-100-l) |

## Exact next actions

1. Obtain exact manufacturer, supplier, trade name/product code, physical form and grade for each catalog entry.
2. Obtain current product-specific TDS/SDS and matching received-lot CoA; capture numeric results, specification limits, units, test methods, assay basis and traceability.
3. Resolve identity/grade holds before engine routing: industrial vs reagent sodium sulfate; STPP phase composition; carnauba wax emulsion carrier/ionic character; sodium lignosulfonate salt and assay basis; D-panthenol stereochemistry; PEG-120 MGD physical form; PCMX regulatory use; enzyme activity units; PQ-37 cationic compatibility; HPMC 100k grade; Styrene/Acrylates polymer identity.
4. Keep unknown active fractions and enzyme activities UNKNOWN. Public comparators may be displayed as clearly labelled references, not verified production values.
5. After exact material evidence is accepted, conduct separate formula tests: hard-water/electrolyte compatibility, viscosity/dilution behavior, enzyme activity retention, storage stability, cleaning/stain removal and fabric/dish material compatibility as applicable.

## Source register

- Sodium sulfate: DCM Shriram industrial specification; Lab Alley ACS specification comparator.
- STPP: STPP Group detergent-grade technical specification.
- Carnauba wax emulsion: DEUREX C 0301 W TDS.
- Sodium lignosulfonate: Green Agrochem GAC-NaLS-1 TDS; JF Chemtech MN-3 TDS comparator.
- Dexpanthenol and chloroxylenol: USP-NF monographs.
- PEG-120 Methyl Glucose Dioleate: Lubrizol Glucamate DOE-120 / Surfachem named syrup grade.
- Enzymes: Novonesis Achieve Alpha 100 L, S&T detergent lipase, Novonesis Celluclean Evity 4500 T and Progress Power 100 L.
- Carbomer 940: USP-NF monograph.
- Polyquaternium-37: DERYPOL DER K3700PF TDS; COSMEDIA CTH(M) product data.
- Poloxamer 184: BASF Pluracare L64 product specification.
- PVP K30: BASF Luviskol K30 TDS.
- Cellulose Gum: Nouryon Cekol 150 TDS; USP/FCC identity description.
- HPMC: JRS VIVAPHARM HPMC brochure.
- Polysorbates 20 and 80: EMA/Ph. Eur. scientific guideline; NF supplier specification comparator.
- Styrene/methacrylic acid copolymer: FDA food-contact inventory and PubChem reference record.

All sources above are public benchmarks only. They do not replace the user's own supplier and matching-lot documentation.
