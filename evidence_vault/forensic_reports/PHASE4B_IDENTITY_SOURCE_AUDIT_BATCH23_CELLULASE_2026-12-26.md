# Phase 4B Identity Source Audit — Batch 23: Cellulase (MICG-114)

**Audit date:** 2026-12-26  
**Candidate group:** MICG-114  
**Catalog records:** `cellulase-liquid`, `cellulase-liquid-tech`, `cellulase-liquid-pure`, `cellulase-liquid-sol`  
**Catalog identity:** CAS 9012-54-8; INCI Cellulase; category Enzymes  
**Disposition:** CAS/EC enzyme-activity family supported; exact supplier preparation, source organism, protein/isoenzyme composition and activity basis unresolved. Explicit functional routing is fail-closed.

## 1. Catalog inventory

| Catalog ID | Catalog label | activeDefault | HLB |
|---|---|---:|---|
| `cellulase-liquid` | Cellulase Liquid (Carezyme) | 100 | null |
| `cellulase-liquid-tech` | Technical Grade | 100 | null |
| `cellulase-liquid-pure` | High Purity / R&D Grade | 100 | null |
| `cellulase-liquid-sol` | Custom Concentrated Solution | 50 | null |

These values are catalog defaults only. They are not cellulase activity units, enzyme-protein assay, total solids or matching-lot potency. The product label “Carezyme” is not verified by a manufacturer declaration, exact product code, supplier TDS/SDS or lot CoA. Supplier-grade verification: 0/4; matching-lot CoAs: 0/4.

## 2. Identity scope: CAS identifies an activity family, not one universal protein

- **OIV International Oenological Codex:** identifies cellulase as EC 3.2.1.4 / CAS 9012-54-8 and describes cellulase activity as endo-(1→4)-β-D-glucanase hydrolysis. It states that these activities are generally present among other activities in enzyme complexes and lists several possible fermentation organisms, including *Aspergillus niger*, *Trichoderma longibrachiatum* (*T. reesei*), *Penicillium*, *Talaromyces* and *Rhizopus*. This is a family-level enzyme activity definition, not proof of a particular commercial preparation. Source: https://www.oiv.int/de/node/1718/download/pdf
- **ECHA:** identifies the substance family as Cellulase, CAS 9012-54-8, EC 232-734-4. Registry identity does not identify a catalog supplier grade or activity. Source: https://echa.europa.eu/substance-information/-/substanceinfo/100.029.746
- **TGA compositional guideline:** defines cellulase as endo-1,4-(1,3:1,4)-β-D-glucan 4-glucanohydrolase, CAS 9012-54-8 / EC 3.2.1.4, and notes preparations may be aqueous solutions or dried material. Its listed-medicine guideline uses FCC activity testing and an acceptance band of 85–115% of declared CU activity. This is an example of activity-based specification, not an approval or grade claim for a home-care detergent enzyme. Source: https://www.tga.gov.au/resources/resources/compositional-guidelines/cellulase
- **Commercial-grade variability:** Sigma/Merck lists a *Trichoderma reesei* ATCC 26921 cellulase powder at ≥1 unit/mg solid and separately lists *Aspergillus niger* cellulase examples at ≥0.3 unit/mg or about 0.8 U/mg. These are different named products and assay contexts, not interchangeable activity standards or evidence for the catalog's “Carezyme” variants. Sources: https://www.merckmillipore.com/IN/en/product/SIGMA/C8546 and https://www.sigmaaldrich.com/US/en/product/sigma/c1184

**Identity conclusion:** CAS/INCI support a cellulase enzyme-family candidate, but do not determine source organism, amino-acid sequence/isoenzyme profile, endo/exo activity balance, accessory enzyme activities, fermentation-derived constituents, stabilizer/preservative system, liquid carrier or activity potency. A liquid enzyme preparation is not necessarily 100% enzyme protein or 100% total solids.

## 3. Activity is the controlling specification—not catalog percentage

Cellulase is a biocatalyst. For formulation and cost-in-use, dose must be tied to declared activity per mass or volume, with the exact assay method and substrate. Do not convert or compare CU, EBU, CMCU, ECU or supplier-specific units unless the methods, substrate, pH, temperature, reaction time and calibration basis are demonstrated equivalent.

The OIV activity method uses carboxymethyl cellulose substrate, acetate buffer at pH 4.2 and a controlled reaction at 40°C; reducing sugars are quantified. It explicitly notes the enzyme/substrate must be in the linear kinetic region to avoid underestimating activity. Source: https://www.oiv.int/de/node/1718/download/pdf

A detergent-enzyme supplier's public comparator page lists its own neutral cellulase powder at 150,000 EBU/g, pH range 4.0–8.0, and source organism *Trichoderma longibrachiatum*. This demonstrates that detergent grades are described by activity, source and application window; it does not verify the user's catalog entries or prove that this EBU method is equivalent to CU/CMCU. Source: https://www.enzymebio.net/detergent-enzymes-detzyme.html

## 4. Functional and property disposition

The catalog describes cellulase as a fabric-care / anti-pilling enzyme. The broad role is biologically plausible: cellulases hydrolyse cellulose and may modify surface microfibrils on cotton. However, the magnitude and direction of fabric effects depend on enzyme type, activity, dose, pH, temperature, time, fabric construction and wash mechanics. No such benefit is established for these four catalog variants.

- **Functional routing:** all four IDs receive explicit `BLOCKED / IDENTITY_UNRESOLVED` status until exact supplier identity and activity specification are documented. This is an identity/evidence safeguard, not a finding that all cellulases are unsuitable for detergent.
- **Active matter:** not a primary surfactant. Never add enzyme mass or protein mass to LAS/SLES/AOS/APG/CAPB surfactant active matter.
- **HLB / CMC:** HLB and pure-component surfactant CMC are not applicable to the cellulase enzyme preparation.
- **Formula compatibility:** no alkaline pH tolerance, surfactant/builder/electrolyte compatibility, protease resistance, preservative/fragrance tolerance, storage half-life or finished-formula approval is established.

Published detergent-compatibility work tests residual enzyme activity after exposure to specific surfactants/detergents and defined conditions; results vary by enzyme preparation and test system. Therefore generic “detergent stable” or “protease compatible” claims must not be inferred from EC/CAS identity. Example study: https://pmc.ncbi.nlm.nih.gov/articles/PMC10235266/

## 5. Safety boundary

Enzyme preparations require the exact supplier SDS and occupational handling instructions. A Sigma/Merck cellulase comparator carries H334 (may cause allergy or asthma symptoms or breathing difficulties if inhaled) and is classified Respiratory Sensitizer 1; that classification belongs to the cited comparator product and must not be silently copied as the exact classification of an unidentified grade. Nevertheless, avoid generating enzyme dust, aerosol or mist, use closed/low-aerosol transfer where practical, and use PPE/ventilation based on the actual supplier SDS and risk assessment. Source: https://www.merckmillipore.com/IN/en/product/SIGMA/C8546

## 6. Supplier evidence required before unlocking

1. Manufacturer legal name, exact product code and signed confirmation of the claimed trade name (including whether “Carezyme” is authentic for this product).
2. Source production organism/strain, recombinant status if applicable, enzyme identity/sequence or accepted enzyme activity designation, and declared activity profile (endoglucanase, exoglucanase, β-glucosidase and relevant accessory activities).
3. Exact activity unit, complete assay method, substrate, buffer/pH, temperature, incubation time, calibration standard, sample basis (as supplied, dry solids or protein) and lot CoA result.
4. Total solids/nonvolatile content, enzyme protein where declared, water/carrier, stabilizers, salts, preservatives, density, pH and viscosity with methods/conditions.
5. Matching-lot CoA and current TDS/SDS, storage temperature, shelf life, freeze/thaw limits and recommended handling.
6. Detergent-use application data: pH/temperature window, recommended dose in activity units per wash or per kg product, compatibility with the actual LAS/SLES/AOS/APG/CAPB blend, builders, chelants, preservatives and protease system.

## 7. Bench validation plan after supplier identity is resolved

- Verify activity against the supplier's declared assay method with an independent reference/standard and duplicate/triplicate measurements; do not substitute a different unit method without a validated bridge.
- Measure residual cellulase activity after exposure to the exact detergent base at target and stress pH, temperature, hardness, builder/chelant, surfactant, preservative and fragrance conditions. Include no-enzyme and enzyme-only controls.
- Test protease compatibility using the actual protease grade and dose, time-course sampling and residual cellulase/protease activity assays.
- Run dose-response wash tests with matched fabric swatches and a no-cellulase control; quantify pilling/fuzz, color/brightness, tensile strength or mass loss as relevant. Over-treatment can damage cellulosic fibers; set acceptance limits before testing.
- Run accelerated and real-time storage stability, including activity retention, pH, odor, color, viscosity, microbial quality and packaging compatibility.

## 8. Evidence and readiness boundary

Evidence classes: OIV / TGA / ECHA = **STANDARD/REGULATORY REFERENCE** for enzyme-family identity and method context; Sigma/Merck and Enzyme Bioscience pages = **SUPPLIER PRODUCT COMPARATORS** for named grades only; detergent compatibility literature = **LITERATURE_BACKED** for the need to test residual activity under exact conditions. Supplier-grade verification: 0/4. Matching-lot CoA: 0/4. Independent activity assay: not performed. Formula compatibility and fabric testing: not performed. Accredited laboratory validation: not performed.

This audit does not establish actual product safety, performance, dosage or formula readiness. **Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources

- OIV International Oenological Codex, COEI-1-ACTCEL, cellulase activity determination: https://www.oiv.int/de/node/1718/download/pdf
- TGA, Cellulase compositional guideline: https://www.tga.gov.au/resources/resources/compositional-guidelines/cellulase
- ECHA, Cellulase substance information: https://echa.europa.eu/substance-information/-/substanceinfo/100.029.746
- Sigma-Aldrich / Merck, Cellulase from *Trichoderma reesei* ATCC 26921: https://www.merckmillipore.com/IN/en/product/SIGMA/C8546
- Sigma-Aldrich, Cellulase from *Aspergillus niger*: https://www.sigmaaldrich.com/US/en/product/sigma/c1184
- Enzyme Bioscience, DetZyme-CL detergent cellulase comparator: https://www.enzymebio.net/detergent-enzymes-detzyme.html
- Peer-reviewed detergent-enzyme compatibility study: https://pmc.ncbi.nlm.nih.gov/articles/PMC10235266/

**Phase 4B remains OPEN; Phase 5 remains LOCKED.**
