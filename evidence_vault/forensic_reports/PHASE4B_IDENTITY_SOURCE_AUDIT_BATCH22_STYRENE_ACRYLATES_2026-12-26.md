# Phase 4B Identity Source Audit — Batch 22: Styrene/Acrylates Copolymer (MICG-113)

**Audit date:** 2026-12-26  
**Repository scope:** canonical ingredient catalog, master identity candidate group MICG-113, and functional-routing consumers.  
**Disposition:** family-level identity candidate supported; exact commercial identity and grade remain unresolved; explicit routing is fail-closed.

## 1. Candidate and catalog inventory

The master candidate ledger identifies MICG-113 as CAS 9010-92-8 / INCI Styrene/Acrylates Copolymer, with four records:

| Catalog ID | Catalog label | activeDefault | HLB |
|---|---|---:|---|
| `opacifier-emulsion-30` | Styrene/Acrylates Opacifier 30% | 30 | null |
| `opacifier-emulsion-30-tech` | Technical Grade | 30 | null |
| `opacifier-emulsion-30-pure` | High Purity / R&D Grade | 30 | null |
| `opacifier-emulsion-30-sol` | Custom Concentrated Solution | 15 | null |

These are catalog declarations only. No supplier product code, grade TDS/SDS, matching-lot CoA, polymer-solids method or batch assay was verified (0/4 grades; 0/4 matching-lot CoAs). The catalog's 30 and 15 values are not evidence of polymer solids, nonvolatile content or assay.

## 2. Identity evidence and ambiguity

- **CIR literature-backed identity:** the CIR amended acrylates-copolymer assessment defines Styrene/Acrylates Copolymer (CAS 9010-92-8) as a polymer of styrene and a monomer consisting of acrylic acid, methacrylic acid or one of their simple esters. It separately describes Sodium Styrene/Acrylates Copolymer as the sodium salt of such a polymer. The report associates CAS 9010-92-8 with both naming forms. This supports a broad family candidate, not one exact polymer architecture or counterion state. Source: https://www.cir-safety.org/sites/default/files/styren092014final.pdf
- **FDA database cross-reference:** FDA's food-contact inventory identifies CAS 9010-92-8 as Styrene-Methacrylic Acid Copolymer and lists polymer-name synonyms. Its listed CFR references are for specified food-contact uses only; they do not authorize this home-care ingredient or prove equivalence to the catalog product. Source: https://hfpappexternal.fda.gov/scripts/fdcc/index.cfm?id=STYRENEMETHACRYLICACIDCOPOLYMER&set=indirectadditives
- **PubChem:** the record is a reference-collection substance with no discrete CID and a repeat-unit-style formula; that is consistent with a polymer record, not a unique small-molecule structure or universal molecular weight. Source: https://pubchem.ncbi.nlm.nih.gov/compound/Styrene_Acrylates-Copolymer
- **SCCS nano opinion:** the EU SCCS opinion concerns specified nano-entities and reports insufficient data to conclude on the safety of those submitted nano-entities. It is not a safety verdict for this catalog emulsion; do not transfer the nano-specific conclusion to an unidentified non-nano commercial grade. Source: https://health.ec.europa.eu/publications/styreneacrylates-copolymer-nano-and-sodium-styreneacrylates-copolymer-nano_en

**Identity conclusion:** CAS/INCI are plausible at the broad polymer-family level, but public sources show a naming/counterion ambiguity. Exact monomer composition, acid/sodium form, polymer architecture, dispersion carrier, solids and residuals cannot be resolved from CAS plus INCI alone. Do not silently normalize the record to one specific polymer composition.

CIR also reports different commercial styrene/acrylates trade materials with polymer content ranging from about 26% to 41% (for example, named Sunspheres, OPULYN and ACUDYNE products), alongside different carrier, pH and residual-monomer profiles. These are other manufacturers' named grades and are **not** evidence that this catalog's 30%/15% defaults are correct; they demonstrate why the exact product code and matching CoA matter.

## 3. Functional and property disposition

The catalog function describes a milky-white lotion opacifier. Treat it as a polymeric opacifier/film-forming material, not as LAS, SLES, AOS, APG or another primary detergent surfactant. Its mass must not be added to active surfactant matter. The functional-routing layer now assigns all four IDs an explicit **BLOCKED / IDENTITY_UNRESOLVED** route until supplier-grade identity is resolved.

- **Active matter:** blocked. Catalog activeDefault 30/15 is not verified polymer solids or lot assay; it must not be counted as detergent surfactant active matter.
- **HLB:** not assigned; no HLB value should be inferred for this polymeric opacifier.
- **CMC:** no pure-component surfactant CMC is applicable or assigned.
- **Formula applicability:** no automatic laundry detergent or dishwash recommendation, dose, foam, cleaning, hard-water tolerance, fabric-safety or stability claim.

## 4. Exact supplier evidence required to unlock review

1. Manufacturer legal name, product code, exact INCI/CAS declaration and signed composition statement.
2. Monomer identities and ranges; whether the polymer is acid-form, sodium/ammonium salt, or another neutralized form; counterion and neutralization level.
3. Polymer solids/nonvolatile content with stated test method; pH, density and viscosity with measurement conditions.
4. Particle-size distribution and method; emulsion/dispersion carrier and surfactant/protective-colloid package.
5. Residual monomers (including residual styrene and relevant acrylate/methacrylate monomers), residual initiator, preservative identity/content and relevant impurity limits.
6. Matching-lot CoA and current TDS/SDS; storage, freeze-thaw and shelf-life conditions.

## 5. Bench validation plan after identity is resolved

- Verify solids by supplier method and an independent gravimetric nonvolatile test; reconcile results against lot CoA.
- Record pH, density, viscosity, particle size and appearance at controlled temperature.
- Screen compatibility in the intended detergent matrix across pH, electrolyte/hardness, anionic surfactant and preservative conditions; observe coagulation, grit, viscosity drift, color and phase separation.
- Run accelerated/real-time stability, freeze-thaw where relevant, centrifuge screening and packaging compatibility.
- Only if the product brief genuinely requires opacity, compare opacity/haze and sedimentation at controlled dose against a no-opacifier control. Separately test wash performance, rinse residue and fabric appearance before any laundry use claim.

## 6. Evidence and readiness boundary

Evidence classification: CIR definition = **LITERATURE_BACKED**; FDA registry identity synonym = **MANUFACTURER/REGULATORY DATABASE REFERENCE** (not supplier grade proof); PubChem substance record = **REFERENCE DATABASE**; catalog grade/solids declarations = **AI/catalog input pending supplier confirmation**. Supplier-grade verification: 0/4. Matching-lot CoA: 0/4. Bench tests: not performed. Accredited-lab validation: not performed.

This is a source audit and software routing safeguard, not a lab validation or safety assessment. **Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources

- CIR, *Amended Safety Assessment of Acrylates Copolymers as Used in Cosmetics*: https://www.cir-safety.org/sites/default/files/styren092014final.pdf
- U.S. FDA, *Inventory of Food Contact Substances Listed in 21 CFR — Styrene-Methacrylic Acid Copolymer*: https://hfpappexternal.fda.gov/scripts/fdcc/index.cfm?id=STYRENEMETHACRYLICACIDCOPOLYMER&set=indirectadditives
- PubChem, *Styrene/Acrylates Copolymer*: https://pubchem.ncbi.nlm.nih.gov/compound/Styrene_Acrylates-Copolymer
- European Commission SCCS, *Opinion on Styrene/Acrylates Copolymer (nano) and Sodium Styrene/Acrylates Copolymer (nano)*: https://health.ec.europa.eu/publications/styreneacrylates-copolymer-nano-and-sodium-styreneacrylates-copolymer-nano_en
