# PR #105 Reconciliation Audit — Full Master Ingredient Applicability Baseline

- **Repository:** `salimbawa707-droid/Formula-expert-`
- **PR:** `#105` — *Audit full master ingredient database applicability baseline*
- **Branch:** `audit/full-master-ingredient-applicability`
- **PR Head SHA (live verified):** `116edfc41a5e9d821f8a648dcc2a7b42382393e9`
- **PR Base SHA (stale):** `3ef76f9ef6b02c7e6379fe479976f206d4464bf6`
- **Main code baseline SHA (before audit metadata refresh):** `11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3` (`2026-12-30T09:40:11Z`)
- **PR Divergence vs `main`:** 49 commits ahead, 175 commits behind
- **Final GitHub Status:** `closed`, `merged: false`; stale PR branch retained for history. The PR head had **0 check runs** on `116edfc41a5e9d821f8a648dcc2a7b42382393e9`
- **Latest `main` CI (`907de8ca`, run `52723204513`):** Run #2050: all 6 required checks `success`; Android debug APK `skipped` on push to `main`
- **Prior PR #105 Failed Run:** `52679447572` on `eac84452` (`workflow_dispatch`, `failure` — expired calibration fixtures)

---

## 1. Original PR Changes (9 files, +798 / -5)
1. `docs/INGREDIENT_SURFACTANT_EVIDENCE_REVIEW_2026-11-26.md` (added)
2. `package.json` (modified — added baseline & matrix tests to `test:all`)
3. `scripts/audit-full-master-ingredient-baseline.ts` (added)
4. `scripts/test-ingredient-applicability-review-matrix.ts` (added)
5. `src/data/ingredientApplicabilityEvidenceReviews.ts` (added)
6. `src/data/ingredientApplicabilityReviewMatrix.ts` (added)
7. `src/data/universalIngredientLibrary.ts` (modified — overwrote `sas-60` CAS `68037-49-0` -> `97489-15-1` and added a 4th `provenance` block)
8. `src/utils/__tests__/limsEvidenceEngine.regression.test.ts` (modified — `nextCalibrationDate: '2099-06-01'`)
9. `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts` (modified — `lastCalibrationDate: '2026-09-15'`, `nextCalibrationDate: '2099-06-15'`)

---

## 2. Changes Already Present in `main` (`907de8ca`)
All **9 of 9** file paths from PR #105 already exist on `origin/main` (`11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3`):

| File | Status vs `main` (`907de8ca`) |
|---|---|
| `scripts/audit-full-master-ingredient-baseline.ts` | **Identical (0-line diff)** |
| `scripts/test-ingredient-applicability-review-matrix.ts` | **Identical** (now strengthened in local workspace with explicit SAS-60 CAS protection + unique ID checks) |
| `src/data/ingredientApplicabilityReviewMatrix.ts` | **Identical (0-line diff)** |
| `src/utils/__tests__/limsEvidenceEngine.regression.test.ts` | **Identical (0-line diff)** — fixed far-future `2099-06-01` |
| `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts` | **Functionally identical** — fixed far-future `2026-09-15` / `2099-06-15` |
| `package.json` | **`main` is a superset** — already runs both PR #105 scripts plus Phase 4B Batches 1–26, Phase 5B-1/5B-2, ECC, and AI validation tests |
| `docs/INGREDIENT_SURFACTANT_EVIDENCE_REVIEW_2026-11-26.md` | **Reconciled on `main`** — `sas-60` row corrected to state catalog CAS remains `68037-49-0` (source-conflicted vs. `97489-15-1` per Phase 4B Batch 4) |
| `src/data/ingredientApplicabilityEvidenceReviews.ts` | **Reconciled on `main`** — `sas-60` `compatibilityMechanism` corrected to preserve CAS `68037-49-0` and forbid silent replacement with `97489-15-1` |
| `src/data/universalIngredientLibrary.ts` | **Intentionally NOT copied from PR #105** — `main` preserves `sas-60` CAS `68037-49-0` and `provenance` count = 3 |

---

## 3. Unique Changes Not Present in `main`
- **No valid unique functional changes remain unintegrated.**
- The only substantive unmerged delta on PR #105 is the **regressive** `sas-60` CAS overwrite (`68037-49-0` -> `97489-15-1`) and 4th `provenance` entry in `src/data/universalIngredientLibrary.ts`, plus the stale wording in `docs/INGREDIENT_SURFACTANT_EVIDENCE_REVIEW_2026-11-26.md` and `src/data/ingredientApplicabilityEvidenceReviews.ts`.

---

## 4. Conflicts Identified (Old PR #105 vs `main`)
1. **Git conflict — `package.json`:** `test:all` script line diverged across 174 commits.
2. **Git conflict — `src/utils/__tests__/limsEvidenceEngine.regression.test.ts`:** `6285f44` (`2027-02-01`) vs PR #105 (`2099-06-01`); `907de8ca` already adopted `2099-06-01`.
3. **Git conflict — `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts`:** `6285f44` (`2027-02-01`) vs PR #105 (`2099-06-15`); `907de8ca` already adopted `2026-09-15` / `2099-06-15`.
4. **Scientific & test-contract conflict — `src/data/universalIngredientLibrary.ts` (`sas-60`):**
   - Git auto-merges without conflict markers, **but** PR #105 violates `main` commit `2a723b9f` (PR #189, `src/data/ingredientFunctionalRouting.ts`), which explicitly forbids silently replacing CAS `68037-49-0` with `97489-15-1`.
   - When tested against `main`, PR #105's `universalIngredientLibrary.ts` **hard-fails** `scripts/test-master-ingredient-identity-coverage.ts` (`AssertionError: catalog provenance metadata count must be reconciled: 4 !== 3`).

---

## 5. Scientific Risks
- Silently overwriting `sas-60` CAS `68037-49-0` with `97489-15-1` presents a single supplier TDS (WeylClean SAS 60) as catalog-wide resolution of a real KCIA (`68037-49-0`) vs. FDA GSRS (`97489-15-1` for Hostapur SAS 30 / named 30% mixture) registry conflict.
- Merging stale wording in the review doc/array would misstate that the catalog was already normalized.
- All unreviewed ingredient × category pairs must remain `NOT_REVIEWED` with zero fabricated numeric use limits.

---

## 6. Test Coverage & Verification
Verified on `main` (`907de8ca` logic) and strengthened locally:
- `scripts/audit-full-master-ingredient-baseline.ts`: `totalRecords: 430`, `uniqueIds: 430`, `duplicateIds: 0`, zero non-finite/invalid percentages, pH ranges, or densities, `recordsWithExplicitApplicabilityField: 0` (`NOT_ASSESSED`).
- `scripts/test-ingredient-applicability-review-matrix.ts`: verifies `430 × 13 = 5,590` unique pairs, 24 evidence-reviewed pairs, no duplicate reviews, no unverified numeric use ranges, and `NOT_REVIEWED` fail-closed state. **Locally hardened** to also assert unique canonical ingredient IDs, 13 unique category IDs, `sas-60` catalog `casNumber === '68037-49-0'`, and preserved `68037-49-0` vs. `97489-15-1` conflict text.
- `scripts/test-phase4b-identity-source-audit-batch4-sles-sas.ts`: verifies Phase 4B Batch 4 SAS/SLES identity-source guardrails.
- `scripts/test-master-ingredient-identity-coverage.ts`: verifies `catalogProvenanceRecords === 3`.
- **Governance:** Phase 4B remains `ACTIVE` (**OPEN**); Phase 5 remains `LOCKED`.

---

## 7. Required Fixes & Environment Notes
- Do **not** merge PR #105 as-is.
- Commit/push the added `sas-60` CAS protection assertion in `scripts/test-ingredient-applicability-review-matrix.ts` to `main` from an authenticated terminal.
- Close PR #105 on GitHub with a reference to `11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3` (preserving its branch history if desired).
- **Environment limitation:** This sandbox has no GitHub write credentials and no JDK/Gradle/Android SDK, so GitHub pushes, PR closure, and Android debug APK builds cannot execute here.

---

## 8. Final Recommended Merge Strategy
- **Decision:** **`ALREADY INTEGRATED — DUPLICATE MERGE NOT REQUIRED`**
- All valid work from PR #105 is already integrated in `main` (`11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3`) with the `sas-60` conflict resolved conservatively. Merging the old PR branch would be duplicate and regressive.
