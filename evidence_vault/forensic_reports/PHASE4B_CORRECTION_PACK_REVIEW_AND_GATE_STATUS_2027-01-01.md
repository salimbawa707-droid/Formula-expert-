# Phase 4B Correction Pack Review & Gate Status — 2027-01-01

**Review type:** AI REVIEW — NOT HUMAN REVIEW.  
**Repository:** `salimbawa707-droid/Formula-expert-`  
**Verified base:** `main` at `30cb32a4cec0d9396c2f67325bfac4c8d154d3f7`.  
**PR #249:** merged at `e5b23a965c3f41a2ec2875c89ef164b7ee3ef666`.  
**PR #248:** merged at `30cb32a4cec0d9396c2f67325bfac4c8d154d3f7`.  
**Phase 4B:** OPEN — NOT CLOSED. **Phase 5B:** LOCKED.

## Review findings

| Area | Review result | Disposition |
|---|---|---|
| PhDat schema manifest | Current repository manifest uses `schemaVersion: 1`; the existing test still expected the legacy `articleId` / `jsonProfiles` shape. | Corrected test to assert schema-v1 fields while retaining legacy-schema assertions. |
| SurfPro `Gamma_max` | Parsed the committed `S129_SURFPRO.csv`: 1,624 data rows, 31 columns, 672 non-empty `Gamma_max` values. | Count is directly verified against repository bytes exposed by GitHub. The old README count of 700 is not supported by this file. |
| Zenodo 18961871 workbooks | Four archived files and their byte counts/checksums are listed in `round4_checksum_manifest.csv`. | Manifest entries cross-checked. This review did not independently re-hash binary workbook bytes; the correction-pack author's fresh local re-hash remains an AI-reported result. |
| SurfPro file digest | `source-register.csv` records MD5 and SHA-256 for `S129_SURFPRO.csv`. | Register entry cross-checked; no claim here that a fresh digest was independently recomputed in this review. |
| Source-license register | PR #249's merged checks include the fail-closed register audit; register currently has 29 rows. | Keep SurfPro's Zenodo CC BY 4.0 declaration and repository CC BY-NC-SA 4.0 signal separate; commercial reuse remains uncleared. |
| Batch 15 Polyquaternium-37 | Both historical CSV variants exist and contain different source sets. | Preserve both; grade remains blocked pending exact-grade TDS/SDS/carrier composition/matching-lot CoA. |
| Supplier reference supplement | Seven rows are included as a discovery/supplemental register, not as verified user-supplier evidence. | Secondary and historical sources are explicitly downgraded; none is a matching-lot CoA. |
| Supplier-grade evidence queue | Current request register contains 86 rows: 55 P0 and 31 P1; all 86 statuses are `NOT_REQUESTED`. | BLOCKED. Public reference documents do not satisfy exact purchased-grade and matching-lot evidence. |
| Historical scope inventory | The 2026-12-31 inventory snapshot recorded 99 unresolved references. PR #249 subsequently reconciled the SurfPro rights row and updated the deterministic unresolved-ledger regression baseline to 98. | Treat 99 as the historical inventory snapshot and 98 as the later ledger baseline; do not describe either as resolved. |
| Full application CI | Local correction-pack claims for Python/Node checks are not treated as authoritative CI results. | Require GitHub Actions on this PR's exact head SHA, including TypeScript, production build, Android APK and evidence gates. |

## Supplier-reference limitations

- Fisher Zeolite SDS is for laboratory chemical product AA45876; it is not proof of detergent-grade zeolite or the user's purchased lot.
- The PQ Corporation sodium-silicate SDS is revision 01/2013. It identifies a 3.22 weight-ratio solution with 37.5% sodium silicate and 62.5% water; the user's purchased grade and current lot remain unverified.
- Ataman's ACTICIDE MBS page is a secondary listing with inconsistent product/specification statements. It is not accepted as a manufacturer specification. ACTICIDE MBS is a BIT/MIT blend, not pure BIT.
- The calcium-chloride PDF is a historical secondary-hosted SDS lead, not authenticated as the user's supplier document.
- The Nipaguard PO 5 reference is a blend containing phenoxyethanol and another component; it is not a pure phenoxyethanol grade document.
- Blue Chem's Aristo 9 public listing does not disclose a single CAS, ingredient breakdown, active-matter assay, SDS, TDS or lot CoA.

## Mandatory blockers — unchanged

1. **BLK-002:** zero eligible real matched finished-formula prediction/measurement wet-lab pairs. Synthetic or AI-generated measurements are prohibited.
2. **Supplier grade/lot evidence:** 86/86 requests remain `NOT_REQUESTED`; matching-lot CoAs must come from the actual supplier/lot.
3. **Unresolved references:** historical inventory and current ledger entries remain open until source identity, exact bytes, archive status, rights and applicability are individually resolved.
4. **Independent AI review:** no complete frozen `PHASE4B_COMPLETE` manifest, separate Pass A receipt and blinded Pass B receipt from a different provider have been established by this pack.
5. **Legacy engine paths and applicability:** reconciliation and proof of all mandatory call paths remain required.
6. **External CI:** all required GitHub checks must pass on the exact PR head SHA.

## Decision

This correction pack improves test compatibility, source accounting and reference provenance. It does **not** close Phase 4B, create supplier-lot evidence, create lab results, constitute human review, or authorize Phase 5B. Keep Phase 4B OPEN and Phase 5B LOCKED.
