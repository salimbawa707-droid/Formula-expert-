# Phase 4B Identity Source Audit — Batch 5: Cocamide DEA and Amphoteric Acetates

**Date:** 2026-11-29  
**Base:** `main` at `db85e976eef58eac1bbd0fca85da4e80948ef6d4`  
**Branch:** `fix/phase4b-micg087-cas-identity-block`  
**Review route:** AI dual-pass public-source and implementation review; no human approval, supplier qualification or laboratory validation is claimed.  
**Disposition:** Phase 4B remains OPEN; Phase 5 remains LOCKED.

## 1. Scope and outcome

Three candidate groups (MICG-086–088), representing 12 catalog records, were reviewed. One material identity conflict was found and explicitly blocked.

| Group | Records | Result | Gate |
|---|---:|---|---|
| MICG-086 Cocamide DEA | 4 | CAS/name family association supported | Existing nonionic alkanolamide route retained; grade/lot unverified |
| MICG-087 Sodium Cocoamphoacetate | 4 | Catalog CAS/INCI conflict | Hard block identity and dependent property routing |
| MICG-088 Disodium Cocoamphodiacetate | 4 | CAS/name family association supported | Amphoteric family only; commercial grade blocked |

## 2. MICG-086 — Cocamide DEA

ECHA identifies coconut diethanolamide / Cocamide DEA and lists CAS 68603-42-9. PubChem identifies the same coconut fatty-acid diethanolamide family and notes it may not be a discrete single structure. Health Canada's NHPID lists Cocamide DEA under CAS 68603-42-9 and describes surfactant foam-booster and aqueous viscosity-increasing roles.

**Disposition:** Family identity and nonionic alkanolamide role are supported. The catalog's 85% activeDefault is not a supplier assay. HLB and pure-component CMC remain blocked. Exact fatty-chain distribution, residual free DEA/secondary amines, nitrosamine specification and lot assay require the actual supplier's current TDS/SDS/CoA. Avoid assuming that the public topical-product restrictions constitute a home-care regulatory determination.

Sources:
- ECHA: https://echa.europa.eu/substance-information/-/substanceinfo/100.057.404
- PubChem: https://pubchem.ncbi.nlm.nih.gov/compound/68603-42-9
- Health Canada NHPID: https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=3341

## 3. MICG-087 — Sodium Cocoamphoacetate: confirmed catalog CAS/INCI mismatch

The catalog currently assigns:
- CAS: **68604-71-7**
- INCI: **Sodium Cocoamphoacetate**
- Four variants: `sodium-amphoacetate-40`, `-tech`, `-pure`, `-sol`
- `activeDefault`: 40%; catalog HLB: 13.0

The European Commission Cosmetics ingredient inventory (Decision 2006/257/EC) explicitly lists **CAS 68604-71-7** for **Disodium Cocoamphodipropionate**, not Sodium Cocoamphoacetate. Health Canada's NHPID lists Sodium Cocoamphoacetate with CAS identifiers **90387-76-1**, **68334-21-4** and **68608-65-1**. The 2023 CIR amphoacetate assessment independently gives that same set for Sodium Cocoamphoacetate and defines the ingredient as a coconut-derived amphoteric compound. FDA GSRS has a Sodium Cocoamphoacetate UNII record, but its public synonym list does not supply an exact commercial-grade crosswalk.

This is not permission to replace the catalog CAS with one of the alternative identifiers: Sodium Cocoamphoacetate is a variable coconut-derived substance family with multiple reported registry identifiers. The exact CAS for the catalog's intended commercial product must come from the named manufacturer/product code and supporting documents.

**Implementation control added:** all four catalog variants now resolve to `BLOCKED / IDENTITY_UNRESOLVED`; active matter, HLB, pure-component CMC and formula recommendation routing are disabled. The original catalog CAS is preserved for audit; no silent correction was made. The 40% and HLB 13.0 values remain unverified defaults.

Sources:
- European Commission Decision 2006/257/EC: https://eur-lex.europa.eu/eli/dec/2006/257/oj/eng
- Health Canada NHPID: https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=12454
- CIR amphoacetates assessment: https://www.cir-safety.org/sites/default/files/SLR_amphoacetates_032023.pdf
- FDA GSRS: https://precision.fda.gov/uniisearch/srs/unii/W7Q5E87674

## 4. MICG-088 — Disodium Cocoamphodiacetate

ECHA identifies CAS 68650-39-5 and lists Disodium Cocoamphodiacetate as a name for the substance (EC 272-043-5). FDA GSRS independently lists the preferred substance name and CAS 68650-39-5. The EU Cosmetics inventory also lists the INCI name, CAS and EC number together.

**Disposition:** Family-level amphoteric identity is supported. This does not verify the catalog's 38% grade, supplier, carrier, exact product code or delivered-lot assay. HLB and pure-component CMC remain blocked; active-matter use is disabled until grade-specific assay evidence is attached.

Sources:
- ECHA: https://echa.europa.eu/substance-information/-/substanceinfo/100.065.474
- FDA GSRS: https://precision.fda.gov/uniisearch/srs/unii/18L9G3U51M
- European Commission Decision 2006/257/EC: https://eur-lex.europa.eu/eli/dec/2006/257/oj/eng

## 5. Quantified result and boundaries

- Candidate groups screened: **3**
- Catalog variants screened: **12**
- Family-level identities supported: **2**
- Explicit CAS/INCI mismatch blocked: **1**
- Automatic CAS corrections: **0**
- Supplier-grade approvals: **0**
- Lot assays verified: **0**
- New catalog applicability approvals: **0**

This batch does not establish finished-formula performance, safety, regulatory compliance, active-matter assay, HLB, CMC or cleaning efficacy. It does not reduce the 397/430 exact identity SSOT crosswalk gap automatically; that crosswalk is a separate strict CAS+INCI matching gate.

## 6. Reproduction

- Source inventory: `evidence_vault/datasets/master_ingredient_identity_candidate_groups_2026-11-27.csv`
- Batch ledger: `evidence_vault/datasets/phase4b_identity_source_audit_batch5_amphoacetates_2026-11-29.csv`
- Runtime routing: `src/data/ingredientFunctionalRouting.ts`
- Regression: `scripts/test-phase4b-identity-source-audit-batch5-amphoacetates.ts`

**Gate decision:** Phase 4B OPEN; Phase 5 LOCKED.