# Phase 4B Identity Source Audit — Batch 24: Subtilisin (MICG-115)

**Audit date:** 2026-12-26  
**Candidate group:** MICG-115  
**CAS:** 9014-01-1  
**Catalog INCI:** Subtilisin  
**Catalog records:** `protease-liquid`, `protease-liquid-tech`, `protease-liquid-pure`, `protease-liquid-sol`  
**Disposition:** subtilisin family identity supported; exact commercial enzyme, production strain, enzyme variant, preparation and activity basis unresolved. All four routes are explicitly fail-closed.

## 1. Catalog inventory and unresolved claims

| Catalog ID | Catalog label | activeDefault | HLB |
|---|---|---:|---|
| `protease-liquid` | Protease Liquid (Savinase / Alcalase) | 100 | null |
| `protease-liquid-tech` | Technical Grade | 100 | null |
| `protease-liquid-pure` | High Purity / R&D Grade | 100 | null |
| `protease-liquid-sol` | Custom Concentrated Solution | 50 | null |

The defaults are catalog metadata only. They are not enzyme activity units, enzyme-protein assay, total solids, concentration of active enzyme, or matching-lot potency. The custom solution's 50% value is not verified as 50% enzyme solids or 50% activity-bearing material. Supplier-grade verification: **0/4**; matching-lot CoAs: **0/4**.

The catalog label combines “Savinase / Alcalase”. This is not adequate evidence that these names represent the same commercial grade or formulation. A family-level EC/CAS association does not establish manufacturer, strain, sequence/variant, fermentation process, enzyme blend, carrier, stabilizer, preservative or activity specification.

## 2. Identity scope: EC 3.4.21.62 is an enzyme family/activity designation

- **IUBMB enzyme nomenclature / BRENDA:** subtilisin is EC 3.4.21.62, a serine endopeptidase and type example of peptidase family S8. It hydrolyses proteins with broad specificity for peptide bonds. The nomenclature describes multiple subtilisin variants and notes similar enzymes are produced by various *Bacillus subtilis* strains and other *Bacillus* species. Source: https://www.brenda-enzymes.org/enzyme.php?ecno=3.4.21.62
- **FDA GRAS Notice 714 supporting document:** reproduces IUBMB accepted name, synonyms and reaction for subtilisin; this supports enzyme nomenclature, not the identity or regulatory status of the catalog detergent raw material. Source: https://www.fda.gov/media/107462/download
- **Supplier comparator — Sigma/Merck P8038:** a named *Bacillus licheniformis* proteinase product with CAS 9014-01-1 and EC 3.4.21.62 lists specific activity 7–14 units/mg solid and is supplied as lyophilized powder. These details apply to P8038 only. Source: https://www.merckmillipore.com/IN/en/product/sigma/p8038
- **Supplier comparator — Sigma P5459 product information:** identifies a *Bacillus licheniformis* protease / Subtilisin A, describes casein as substrate, defines its unit at pH 7.5 and 37°C, gives ≥7 units/mg protein, and states the product is supplied as 50% glycerol solution. This is a distinct product and assay basis; it is not proof that the catalog solution variant has this composition or activity. Source: https://www.sigmaaldrich.cn/deepweb/assets/sigmaaldrich/product/documents/122/381/p5459pis.pdf

**Identity conclusion:** CAS 9014-01-1 and EC 3.4.21.62 support a subtilisin-family identity candidate. They do not identify the catalog's exact commercial product, organism/strain, amino-acid sequence or enzyme variant, purity, blend of proteolytic activities, liquid carrier or activity potency. Do not infer Savinase/Alcalase equivalence from the shared family-level designation.

## 3. Activity units and assay comparability

Protease dose must be based on a declared activity unit and its complete assay method, not on catalog percentage or enzyme mass alone. A unit is method-defined: substrate (e.g. casein), pH, temperature, reaction time, calibration standard, endpoint and sample basis all matter.

The cited P8038 comparator lists 7–14 units/mg solid. The separate P5459 sheet reports ≥7 units/mg protein using a casein assay with its own unit definition. The bases differ (solid versus protein), and the assay details are product-specific. Do not compare, combine or convert these values to proprietary detergent-protease units, Kunitz units, Anson units or other supplier units without a validated method bridge.

Required activity specification must state:

1. exact unit name and definition;
2. substrate and substrate concentration;
3. buffer composition and assay pH;
4. reaction temperature and time;
5. endpoint/detection method and calibration standard;
6. whether result is per gram of supplied product, dry solids or enzyme protein;
7. lot-specific CoA result, uncertainty and acceptance limits.

## 4. Functional and formulation disposition

- **Role:** proteolytic stain-removal enzyme; catalyses peptide-bond hydrolysis. It is not a surfactant.
- **Surfactant active matter:** enzyme mass and enzyme protein must never be included in LAS/SLES/AOS/APG/CAPB active matter totals.
- **HLB / CMC:** HLB and pure-component surfactant CMC are not applicable to subtilisin enzyme preparations.
- **Routing:** all four catalog IDs receive explicit `BLOCKED / IDENTITY_UNRESOLVED` routing. This prevents unsupported quantitative use; it does not claim that every subtilisin is unsuitable for detergent.
- **Compatibility:** no exact-grade alkaline pH stability, temperature window, surfactant/builder/chelant compatibility, oxidant compatibility, preservative/fragrance tolerance, protease-enzyme blend compatibility or finished detergent shelf life is established for these catalog variants.
- **Performance:** protein-soil hydrolysis is mechanistically relevant to protein stains, but no dose-response, wash-condition benefit, fabric/color safety or stain-removal claim is established for these catalog records.

The supplier P5459 comparator reports its own activity conditions around pH 8–10 and 45–50°C general use; these conditions must not be transferred to an unidentified detergent-grade Savinase/Alcalase liquid. Product-specific enzyme stability and performance require exact supplier documentation and finished-formula testing.

## 5. Occupational safety boundary

NIOSH lists inhalation, ingestion, skin and eye contact as exposure routes for subtilisins and identifies respiratory sensitization / enzyme asthma symptoms. OSHA also identifies commercial proteolytic enzymes as used in laundry detergents. This is a meaningful hazard signal for enzyme handling, not a substitute for the exact supplier SDS or a grade-specific classification. Avoid enzyme dust, aerosol and mist; use closed/low-aerosol transfer, suitable ventilation and PPE based on the actual SDS and site risk assessment. Sources: https://www.cdc.gov/niosh/npg/npgd0572.html and https://www.osha.gov/chemicaldata/257

## 6. Supplier evidence required before unlocking

1. Manufacturer legal name, exact trade name/product code and written confirmation whether the material is Savinase, Alcalase or another subtilisin preparation.
2. Production organism and strain; recombinant/non-recombinant status; enzyme variant/sequence or supplier-defined identity; any additional protease activities.
3. Exact activity unit, full assay method and method reference, sample basis, declared activity range and matching-lot CoA.
4. As-supplied composition: enzyme protein, total solids, water/carrier, glycerol/salts/stabilizers/preservatives, density, pH and viscosity, each with method.
5. Current supplier TDS/SDS, storage temperature, shelf life, freeze/thaw limits and handling instructions.
6. Detergent-use application data: recommended activity dose, pH/temperature window, tolerance to surfactants/builders/chelants, oxidants and preservatives, plus compatibility with the actual enzyme blend (including amylase/lipase/cellulase if used).

## 7. Bench validation plan after identity is resolved

- Confirm supplier-declared activity using the exact method and reference standard; use duplicate/triplicate preparations and a documented uncertainty/acceptance criterion.
- Run a residual-activity matrix in the actual detergent base at target and stress pH, temperature, hardness, builder/chelant, surfactant, fragrance and preservative conditions. Include enzyme-free and enzyme-only controls.
- Test compatibility with the actual cellulase/amylase/lipase blend and any oxidizing ingredients; monitor each enzyme activity separately.
- Conduct protein-stain dose-response wash tests using standardized protein soils and matched fabric swatches. Measure stain removal, color change, tensile/fiber effects and residue/rinse performance against an enzyme-free control.
- Run accelerated and real-time stability: residual activity, pH, odor, color, viscosity, microbial quality, package compatibility and freeze/thaw where relevant.
- Complete enzyme dust/aerosol handling risk assessment and verify supplier SDS controls before scale-up.

## 8. Evidence and readiness boundary

Evidence classes: IUBMB/BRENDA and FDA nomenclature material support **enzyme-family identity and reaction**; Sigma/Merck product pages and product sheet are **named-grade supplier comparators only**; NIOSH/OSHA support **occupational hazard context**. They do not verify the user's supplier product or lot. Supplier-grade verification: 0/4. Matching-lot CoAs: 0/4. Independent activity assay: not performed. Detergent compatibility, fabric testing and storage stability: not performed. Formula approvals: 0.

This is an AI-assisted source/identity audit, not laboratory validation, safety certification or finished-formula approval. **Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources

- BRENDA / IUBMB EC 3.4.21.62, Subtilisin: https://www.brenda-enzymes.org/enzyme.php?ecno=3.4.21.62
- FDA GRAS Notice 714 supporting document, IUBMB enzyme nomenclature extract: https://www.fda.gov/media/107462/download
- Sigma/Merck P8038, Proteinase from *Bacillus licheniformis*: https://www.merckmillipore.com/IN/en/product/sigma/p8038
- Sigma P5459 product information sheet: https://www.sigmaaldrich.cn/deepweb/assets/sigmaaldrich/product/documents/122/381/p5459pis.pdf
- CDC/NIOSH Pocket Guide, Subtilisins: https://www.cdc.gov/niosh/npg/npgd0572.html
- OSHA Chemical Data, Subtilisins: https://www.osha.gov/chemicaldata/257

**Phase 4B remains OPEN; Phase 5 remains LOCKED.**
