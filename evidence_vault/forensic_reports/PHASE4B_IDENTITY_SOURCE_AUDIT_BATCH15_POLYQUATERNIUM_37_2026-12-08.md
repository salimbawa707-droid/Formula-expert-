# Phase 4B Identity Source Audit — Batch 15: Polyquaternium-37

**Audit date:** 2026-12-08  
**Candidate group:** MICG-106; 1 catalog record  
**Disposition:** chemical identity candidate supported; a historical CAS/INCI mismatch has been corrected in the master candidate ledger. Exact commercial emulsion grade and received lot remain unverified. Phase 4B remains OPEN; Phase 5 remains LOCKED.

## Executive result

| Item | Finding |
|---|---|
| Catalog ID | `cationic-polymer-emulsion` |
| Catalog INCI | Polyquaternium-37 |
| Correct identity candidate CAS | 26161-33-1 |
| Historical candidate-ledger CAS | 9003-05-8 — inconsistent; retained here as audit history |
| Catalog category/function | Polymer & Thickener; cationic fabric-softener viscosity builder |
| Catalog `activeDefault` | 30 — unverified; not a solids or active assay |
| Exact supplier grade / matching-lot CoA | 0 verified |

**Batch result:** 1 candidate group / 1 catalog record reviewed; identity candidate supported; master candidate ledger corrected; supplier evidence request register aligned; 0 exact commercial emulsion grades verified; 0 matching-lot CoAs verified; 0 primary surfactant active-matter approvals; 0 detergent compatibility or finished-formula approvals.

## Identity conflict and correction

The master candidate-group ledger previously listed:

- INCI: Polyquaternium-37
- CAS: 9003-05-8

This pairing is inconsistent. PubChem identifies CAS 9003-05-8 as **polyacrylamide**, not Polyquaternium-37. EPA CompTox identifies Polyquaternium-37 as CAS 26161-33-1 and names it methacryloyloxyethyltrimethylammonium chloride homopolymer. BASF's Cosmedia Triple C technical information independently lists Polyquaternium-37 at CAS 26161-33-1.

The master candidate ledger was corrected to CAS 26161-33-1, and the supplier-grade evidence request register was aligned to the corrected identity candidate. The previous value 9003-05-8 remains documented in this report and the CSV notes for audit traceability; it must not be silently reintroduced as an alternative CAS for Polyquaternium-37.

This is an identity-candidate correction, not a claim that the exact catalog commercial product or delivered lot has been authenticated. The existing catalog record already carries CAS 26161-33-1 and was not changed.

## Commercial emulsion is not the neat polymer

The catalog display name says “Polyquaternium-37 Cationic Polymer Emulsion” and describes a liquid dispersion for fabric-conditioner viscosity building. That does not identify the actual supplier product or its complete composition.

BASF Cosmedia Triple C is one documented commercial example with INCI Polyquaternium-37 (and) Dicaprylyl Carbonate (and) Lauryl Glucoside; its technical information describes a non-aqueous polymer dispersion. BASF Salcare SC95 is a different commercial product, with Polyquaternium-37 (and) Mineral Oil (and) PPG-1 Trideceth-6. A Salcare SC95 technical comparator reports 50% gravimetric solids. These documents demonstrate that the same polymer INCI can be supplied in different carrier/emulsifier systems and that solids are product-specific.

None of those products is proven to be the catalog's product. The comparator's 50% solids must not be copied into this record. Likewise, the catalog `activeDefault: 30` is not a verified 30% polymer content, 30% total solids, or lot assay.

## Functional routing and calculation disposition

- Polyquaternium-37 is a cationic polymer/homopolymer used as a conditioning, antistatic, film-forming and rheology-modifying polymer in documented commercial applications.
- It is not to be counted as a primary anionic, amphoteric or nonionic surfactant.
- No primary surfactant active-matter credit is approved. Polymer content/solids, if established, must remain a separate material-basis field.
- HLB and pure-component CMC are not approved/applicable calculation fields for this polymer.
- The catalog's `activeDefault: 30` remains a catalog default only; no calculation may present it as measured assay or polymer solids.
- No use level, anionic-surfactant compatibility, laundry/dishwash suitability, fabric-conditioning performance, viscosity contribution, storage stability or finished-formula approval is established.

Because this is a cationic polymer and the user's laundry formulations may contain anionic surfactants, compatibility must be established in the exact finished matrix. Do not infer compatibility from a cosmetic or fabric-conditioner comparator, and do not add it to an anionic detergent without controlled screening for complexation, haze/precipitation, viscosity drift and performance.

## Required exact-grade and lot evidence

1. Manufacturer legal name, manufacturing site, supplier/distributor, exact product name and product code.
2. Current manufacturer TDS and jurisdiction-appropriate SDS for that exact commercial emulsion.
3. Full INCI/composition statement: polymer, carrier oil/ester, emulsifier/surfactant, water, preservative and other additives.
4. Polymer concentration and total solids stated separately, with defined method, units, basis and specification limits.
5. pH, viscosity and test conditions, appearance, ionic character, storage, freeze/thaw and shelf-life limits.
6. Matching received-lot CoA with lot number, numeric results, methods, units, limits, dates and traceability to the supplied container.
7. Separate detergent-matrix compatibility tests against the exact anionic/nonionic/amphoteric surfactant blend, builders, chelants, salts, fragrance and preservative; assess haze/precipitation, viscosity, phase stability and wash performance over time.

## Source register

- U.S. EPA CompTox, Polyquaternium-37, CAS 26161-33-1: https://comptox.epa.gov/dashboard/chemical/details/DTXSID201009586
- BASF, Cosmedia Triple C Technical Information; INCI and CAS components, physical form: https://promo.basf.com/campaign/Projetos/CaringForYou/Documentos/Geral/Cosmedia%20Triple%20C.pdf
- European Commission legislation listing Polyquaternium-37 with CAS 26161-33-1: https://www.legislation.gov.uk/eudn/1996/335/pdfs/eudn_19960335_adopted_en.pdf
- ISF CHEM, Polyquaternium-37 identity listing and document availability: https://www.isfchem.com/en/products/polyquaternium-37/
- PubChem, Polyacrylamide CAS 9003-05-8: https://pubchem.ncbi.nlm.nih.gov/compound/9003-05-8
- BASF Salcare SC95 technical information comparator (carrier composition and reported 50% gravimetric solids): https://biakhim.com.ua/index.php?Itemid=1173&id=472_f146604a35e7f1c08f34f0bfd9b5356f&lang=&option=com_k2&task=download&view=item

## Scientific and data-integrity controls

- CAS 9003-05-8 identifies polyacrylamide in PubChem and must not be paired with Polyquaternium-37.
- CAS 26161-33-1 supports the Polyquaternium-37 identity candidate; it does not authenticate the catalog emulsion supplier or lot.
- Commercial carrier/emulsifier systems and solids differ by product; comparator composition and 50% solids are not transferred.
- Catalog `activeDefault: 30` is not an assay or COA.
- No primary surfactant active-matter credit, HLB/CMC value, dosage, compatibility, stability, efficacy or product release approval is granted.
- Phase 4B remains OPEN; Phase 5 remains LOCKED.
