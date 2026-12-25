# Phase 4B Identity Source Audit — Batch 26: APG 0810 (MICG-117)

**Audit date:** 2026-12-26  
**Candidate group:** MICG-117  
**Catalog records:** `apg-0810`, `apg-0810-tech`, `apg-0810-pure`, `apg-0810-sol`  
**Catalog identity:** APG 0810 / Caprylyl/Capryl Glucoside; CAS 68515-73-1; INCI Caprylyl/Capryl Glucoside  
**Disposition:** Nonionic C8-C10 alkyl polyglucoside family identity supported. Exact supplier grades and matching-lot assays unresolved. Nonionic family classification is retained, but active-matter, HLB and pure-component CMC eligibility are disabled pending evidence.

## 1. Catalog inventory

| ID | Catalog label | activeDefault | HLB |
|---|---|---:|---:|
| `apg-0810` | APG 0810 (Caprylyl/Capryl Glucoside 50%) | 50 | 13.0 |
| `apg-0810-tech` | Technical Grade | 50 | 13.0 |
| `apg-0810-pure` | High Purity / R&D Grade | 50 | 13.0 |
| `apg-0810-sol` | Custom Concentrated Solution | 25 | 13.0 |

Catalog declarations are not manufacturer specifications. Supplier-grade verification: **0/4** (exact commercial grade unresolved); matching-lot CoAs: **0/4**; independent assays: **0/4**.

## 2. Identity and supplier comparison

- Dow identifies TRITON CG-50 as a nonionic alkyl polyglucoside surfactant for household/industrial detergents, cleaners and personal care. Its own product-specific typical properties include 50% actives, CMC 870 ppm at 25°C and cloud point 100°C at 1% aqueous by ASTM D2024. TRITON CG-50 only: these data belong to that named product and must not be transferred to the four catalog IDs. Source: https://www.dow.com/en-us/pdp.triton-cg-50-surfactant.120754z.html
- Rongze APG 0810 lists INCI Caprylyl/Capryl Glucoside, CAS 68515-73-1, solids 50.0–50.2%, pH 11.5–12.5 in 10% aqueous solution, free fatty alcohol below 1%, sulfated ash below 3%, and viscosity 200–600 mPa·s at 20°C. The same supplier lists higher-solids H60/H65/H70 variants with different viscosity ranges, demonstrating that product suffix and grade matter. Source: https://www.rongzecn.com/Surfactant/359.html
- Transfar's APG0810 TDS identifies Caprylyl/Capryl Glucoside, CAS 68515-73-1 and R=C8-C10; it specifies 50.0–51.0% solids, free alcohol ≤1%, sulfated ash ≤3%, and viscosity ≥200 mPa·s at 20°C. Its pH method is 20% in 15% IPA at 25°C, not interchangeable with a 10% aqueous pH result. Source: https://pt.ecotransfar.com/uploads/file/20251223/alkyl-glucoside-apg0810-tds.pdf
- Brenntag's CosVivet APG CCG range identifies Caprylyl/Capryl Glucoside and provides separate CCG50/60/65/70 grades, with solids and viscosity changing by grade. The source notes grade-specific documentation and CoA availability. Source: https://www.brenntag.com/en-de/products/product-ranges/cosvivet/apg-ccgrange/
- BASF Plantacare 818 UP is a C8-C16 Coco-Glucoside product with 51–53% active matter and CAS descriptions covering C8-16, C8-10 and C10-16 registrations. It is an APG-family comparator, not an exact C8-C10 APG 0810 grade. Source: https://media.knowde.com/image/upload/v1680603812/production/Collateral/426982/30528606Plantacare818UP__REV9-0.pdf

**Identity conclusion:** CAS and INCI support the caprylyl/capryl glucoside nonionic APG family. They do not prove a single commercial product grade, narrow C8/C10 chain distribution, degree-of-polymerization distribution, residual fatty alcohol, active matter, pH test method or lot assay for the four catalog variants.

## 3. Quantitative model disposition

- **Surfactant family:** NONIONIC_APG supported.
- **Active matter:** catalog defaults 50/25 are unverified. Public supplier examples commonly state about 50% solids, but solids and active matter are not automatically identical. No quantitative formula active credit until a matching-lot CoA and method definition are attached.
- **HLB:** catalog 13.0 is not supplier-verified. Keep HLB eligibility disabled until exact-grade evidence or a clearly labelled, justified theoretical calculation is provided.
- **CMC:** the commercial APG is an oligomer/chain-length distribution. Do not use a pure single-molecule CMC. Dow's 870 ppm value is for TRITON CG-50 only, at 25°C and its stated basis; it is not transferable to APG0810 catalog records.
- **pH / viscosity / solids:** public APG0810 supplier examples show method and grade dependence. For example, pH 11.5–12.5 may be reported in 10% water or 20% in 15% IPA; these methods cannot be silently merged. Viscosity ranges differ between suppliers and grades.
- **Functional use:** APG is a nonionic surfactant; supplier sources describe detergency, wetting, foaming and compatibility. These generic functions do not establish dose, performance, foam/rinse profile or stability in a particular laundry/dishwash formula.

## 4. Safety and environmental claims

Supplier pages describe APGs as bio-based or readily biodegradable, but these statements are not a substitute for exact-grade biodegradation test reports, aquatic toxicity data, residual impurity controls or finished-mixture assessment. Do not make “100% eco”, non-toxic or universally mild claims from generic APG-family descriptions. Obtain exact supplier SDS, regulatory declarations and relevant OECD biodegradation evidence before substantiated environmental claims.

## 5. Supplier evidence required to unlock quantitative use

1. Manufacturer legal name, exact APG 0810 product code and signed confirmation of INCI/CAS and C8/C10 distribution.
2. Alkyl-chain distribution and average degree-of-polymerization / oligomer distribution.
3. Matching-lot CoA: active matter or solids (clearly defined), water, free fatty alcohol, sulfated ash, color, density, pH and viscosity.
4. Exact methods and sample bases for pH, viscosity, active matter/solids and any cloud-point/CMC data.
5. SDS and regulatory declarations; residual impurities and preservative/solvent details if present.
6. Grade-specific detergent-use guidance and compatibility evidence for the actual anionic/amphoteric blend, builders, chelants, fragrance and preservative.

## 6. Bench validation after grade identity is resolved

- Independently measure solids/active matter using the supplier's defined method; compare matching-lot CoA and retain method details.
- Measure pH using a fixed, documented dilution and water/solvent basis; do not compare unlike supplier methods.
- Measure viscosity at controlled temperature and spindle/shear conditions.
- Characterize phase behaviour and clarity in DI water and the actual electrolyte/builder matrix over intended storage and use temperatures.
- Run controlled detergency, wetting, oil removal, foam profile and rinse tests at equal verified active matter against a named comparator.
- Test formula compatibility and accelerated/real-time stability; record haze, separation, color, odor, pH and viscosity.

## 7. Readiness and limitations

**Evidence status:** family-level nonionic APG identity supported; exact supplier-grade verification **0/4**; matching-lot CoAs **0/4**; independent assays **0/4**; formula compatibility tests not performed; comparative cleaning/foam/rinse tests not performed; finished-product stability not performed; accredited lab validation not performed.

**Readiness level: NOT READY for quantitative grade-specific formula approval.** The routing keeps APG family classification available but disables active-matter, HLB and pure-component CMC use until supplier-grade evidence is attached. This is not a claim of actual lab validation.

**Phase 4B remains OPEN; Phase 5 remains LOCKED.**

## Sources
- Dow TRITON CG-50: https://www.dow.com/en-us/pdp.triton-cg-50-surfactant.120754z.html
- Rongze APG 0810 / H60/H65/H70: https://www.rongzecn.com/Surfactant/359.html
- Transfar APG0810 TDS: https://pt.ecotransfar.com/uploads/file/20251223/alkyl-glucoside-apg0810-tds.pdf
- Brenntag CosVivet APG CCG range: https://www.brenntag.com/en-de/products/product-ranges/cosvivet/apg-ccgrange/
- BASF Plantacare 818 UP technical information: https://media.knowde.com/image/upload/v1680603812/production/Collateral/426982/30528606Plantacare818UP__REV9-0.pdf
