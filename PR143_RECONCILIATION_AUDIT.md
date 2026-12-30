# PR #143 Reconciliation Audit — Phase 5B-2 Bounded Neutralization Interval Foundation

- **Repository:** `salimbawa707-droid/Formula-expert-`
- **PR:** `#143` — *Phase 5B-2: bounded neutralization interval foundation*
- **Branch:** `phase5b2/neutralization-interval-v2`
- **PR Head SHA (live verified):** `889e9713093db8b0e6edd7c987060007b0f1d88c`
- **PR Base SHA (stale):** `ca06ea0424adb76e6b4cac79b2bd6fa18a61ca71`
- **Main code baseline SHA (before audit metadata refresh):** `11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3` (`2026-12-30T09:40:11Z`)
- **PR Divergence vs `main`:** 52 commits ahead, 60 commits behind
- **Final GitHub Status:** `closed`, `merged: false`; stale PR branch retained for history. The PR head had **0 check runs** on `889e9713093db8b0e6edd7c987060007b0f1d88c`
- **Latest `main` CI (`907de8ca`, run `52723204513`):** Run #2050: all 6 required checks `success`; Android debug APK `skipped` on push to `main`
- **Prior PR #143 Failed Run:** `52679447473` on `1835ca58` (`workflow_dispatch`, `failure` — expired calibration fixtures)
- **Historical Passed PR #143 Run:** `719bf85c` (7/7 success, historical only — not current head)

---

## 1. Original PR Changes (20 files, +1,248 / -14)
- **Core neutralization (superseded older prototype):**
  - `src/domain/ph/neutralizationIntervalCalculations.ts` (212 lines)
  - `src/domain/ph/neutralizationProfileIntervalAdapter.ts` (199 lines)
  - `scripts/test-phase5b2-neutralization-interval.ts` (60 lines)
  - `scripts/test-phase5b2-neutralization-profile-adapter.ts` (57 lines)
  - `docs/PHASE5B2_PH_NEUTRALIZATION_INTERVAL_AUDIT.md` (153 lines)
- **Additive diagnostics, scenario evaluator, mass-basis guard, orchestrator wiring & tests:**
  - `src/domain/ph/phDiagnostics.ts` (13 lines)
  - `src/domain/ph/phScenarioEvaluation.ts` (273 lines)
  - `src/domain/ph/pHEngineV2.ts` (modified)
  - `src/domain/ph/types.ts` (modified)
  - `src/domain/ph/stoichiometricNeutralizationEngine.ts` (modified)
  - `src/utils/orchestrator/scientificExecutionDAG.ts` (modified)
  - `src/utils/orchestrator/formulaScientificOrchestrator.ts` (modified)
  - `src/utils/orchestrator/types.ts` (modified)
  - `scripts/test-phase5b2-neutralization-engine-integration.ts` (25 lines)
  - `scripts/test-phase5b2-ph-scenario-engine.ts` (146 lines)
  - `src/utils/__tests__/pHEngineV2.regression.test.ts` (modified)
  - `src/utils/__tests__/formulaScientificOrchestrator.regression.test.ts` (modified)
  - `src/utils/__tests__/limsEvidenceEngine.regression.test.ts` (modified)
  - `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts` (modified)
  - `package.json` (modified)

---

## 2. Changes Already Present in `main` (`907de8ca`)
**17 of 20** file paths from PR #143 exist on `origin/main` (`11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3`):

| File | Status vs `main` (`907de8ca`) |
|---|---|
| `src/domain/ph/phDiagnostics.ts` | **Identical (0-line diff)** |
| `src/domain/ph/phScenarioEvaluation.ts` | **Identical (0-line diff)** |
| `scripts/test-phase5b2-ph-scenario-engine.ts` | **Identical (0-line diff)** |
| `src/domain/ph/pHEngineV2.ts` | **Identical (0-line diff)** — single-mass-basis guard + `solverPHUnrounded` |
| `src/domain/ph/types.ts` | **Functionally identical** (minor JSDoc wording only) |
| `src/utils/orchestrator/types.ts` | **Identical (0-line diff)** |
| `src/utils/orchestrator/formulaScientificOrchestrator.ts` | **Identical (0-line diff)** |
| `src/utils/__tests__/limsEvidenceEngine.regression.test.ts` | **Identical (0-line diff)** — `2099-06-01` |
| `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts` | **Functionally identical** — `2026-09-15` / `2099-06-15` |
| `src/domain/ph/neutralizationIntervalCalculations.ts` | **`main` is strictly superior (1,353 lines from `ff803e9`)** vs PR #143's 212-line version |
| `src/domain/ph/neutralizationProfileIntervalAdapter.ts` | **`main` is strictly superior (622 lines from `ff803e9`)** vs PR #143's 199-line version |
| `src/domain/ph/stoichiometricNeutralizationEngine.ts` | **Upgraded on `main`** — wires `evaluateFormulationBoundedNeutralization` additively on all 4 return paths |
| `src/utils/orchestrator/scientificExecutionDAG.ts` | **Upgraded on `main`** — passes caller-supplied `state.rawInput.ingredients` (avoids false dual-basis errors from `NORMALIZATION`) and uses `mergePHWarnings` |
| `scripts/test-phase5b2-neutralization-engine-integration.ts` | **Upgraded on `main`** — tests real `BoundedNeutralizationReport` (`FULLY_NEUTRALIZED`, `acidEquivalentsEq`/`baseEquivalentsEq`, commercial LABSA blocked, conflicting basis `INVALID_INPUT`, `releaseEligible === false`) |
| `src/utils/__tests__/formulaScientificOrchestrator.regression.test.ts` | **Upgraded on `main`** — asserts `neutralizationIntervalAssessment`, `BLOCKED_COMMERCIAL_LABSA`, `releaseEligible === false`, and `PH_UNRECOGNIZED_INGREDIENTS_PRESENT` warning survival |
| `src/utils/__tests__/pHEngineV2.regression.test.ts` | **Integrated on `main`** — tests `rawKg`+`rawPercent` and `rawKg`+`weightKg` rejection |
| `package.json` | **`main` is a superset** — includes `test:phase5b2`, engine integration test, and scenario engine test |

---

## 3. Unique Changes Not Present in `main` (3 superseded files)
1. `docs/PHASE5B2_PH_NEUTRALIZATION_INTERVAL_AUDIT.md` — historical design note written for the older PR #143 prototype.
2. `scripts/test-phase5b2-neutralization-interval.ts` — imports superseded `calculatePrimaryNeutralizationInterval` API.
3. `scripts/test-phase5b2-neutralization-profile-adapter.ts` — imports superseded `adaptFormulaToPrimaryNeutralizationInterval` API (and asserts `[Citric Acid (1 kg) + NaOH (0.1 kg)]` is `READY_FOR_ARITHMETIC` / `BASE_EXCESS`, which `main`'s stricter `FULL_FORMULA` accounting rejects as `BLOCKED_EXCLUDED_CHEMISTRY`).

None of these 3 files should be merged into `main`.

---

## 4. Conflicts Identified (Old PR #143 vs `main`)
1. **`add/add` — `src/domain/ph/neutralizationIntervalCalculations.ts`:** `main` (1,353 lines, `ff803e9`) vs PR #143 (212 lines, incompatible exports).
2. **`add/add` — `src/domain/ph/neutralizationProfileIntervalAdapter.ts`:** `main` (622 lines, `ff803e9`) vs PR #143 (199 lines, incompatible exports).
3. **Content — `package.json`:** `test:all` script divergence.
4. **Content — `src/utils/__tests__/limsEvidenceEngine.regression.test.ts`:** resolved on `main` (`2099-06-01`).
5. **Content — `src/utils/__tests__/p0RemediationScientificVsLabValidation.regression.test.ts`:** resolved on `main` (`2026-09-15` / `2099-06-15`).

---

## 5. Scientific Risks (Why Old PR #143 Must NOT Overwrite `main`)
1. **Synthetic provenance fabrication:** PR #143's adapter constructs synthetic `` `registry:${id}:${sourceType}:${source}` `` evidence refs. `main`'s remediated adapter explicitly rejects `registry:` / `synthetic:` / `generated:` references (`isSyntheticEvidenceReference`).
2. **Loose mass-basis resolution:** PR #143's adapter uses `raw.rawKg ?? raw.weightKg` without rejecting conflicting simultaneous mass bases. `main` enforces `resolveStrictIngredientMassKg` and rejects conflicts in both the adapter and `PHEngineV2`.
3. **Excluded-chemistry mislabeling:** PR #143's adapter classifies `[Citric Acid + NaOH]` as `READY_FOR_ARITHMETIC` / `BASE_EXCESS` despite citric acid being excluded weak-acid chemistry. `main` enforces `accountingMode: 'FULL_FORMULA'` and flags `BLOCKED_EXCLUDED_CHEMISTRY` with an isolated `scopedSubsystem`.
4. **Commercial LABSA protection:** `main` isolates commercial LABSA in `excludedChemistry` with `category: 'BLOCKED_COMMERCIAL_LABSA'` and `COMMERCIAL_LABSA_PURE_MW_BLOCKED` unless a validated acid-value or titration-capacity model with traceable evidence is supplied.

---

## 6. Test Coverage & Verification
Verified across `main`'s Phase 5B-2 suites (`src/utils/__tests__/phase5b2BoundedNeutralization.regression.test.ts`, `scripts/test-phase5b2-neutralization-engine-integration.ts`, `scripts/test-phase5b2-ph-scenario-engine.ts`, `src/utils/__tests__/pHEngineV2.regression.test.ts`, `src/utils/__tests__/formulaScientificOrchestrator.regression.test.ts`):
- Single-mass-basis validation & conflicting `rawKg`/`weightKg`/`rawPercent` rejection
- Synthetic `registry:<id>` rejection and distinct provenance classes (`LOT_COA`, `SUPPLIER_TDS`, `SUPPLIER_DECLARATION`, `AI_REVIEWED_UNVERIFIED`, `LABORATORY_MEASUREMENT`)
- Commercial LABSA blocked from pure MW=326.49 assumption; COA-backed acid-value capacity model validated; pure C12 reference allowed explicitly
- Positive-domain interval propagation (`EW = MW / z`), crossed/non-positive/correlated rejection, overlapping `AMBIGUOUS_REACTION_SYSTEM` coverage, near-zero denominator guard
- Excluded chemistry (`WEAK_ACID`, `POLYPROTIC_SYSTEM`, `UNKNOWN_OR_UNIDENTIFIED_CHEMISTRY`) blocks whole-formula classification
- Caller-supplied complete scenarios, 3-seed `[3, 7, 11]` invariance (`0.0001` pH tolerance), `modelValidity !== 'OUT_OF_RANGE'`, `SAMPLED_SCENARIO_ENVELOPE_NOT_GUARANTEED_BOUND`, `solverPHUnrounded`, `mergePHWarnings`, legacy nominal output preserved, `PHEngineV2` equilibrium authority preserved, `releaseEligible === false`
- **Governance:** Phase 4B remains `ACTIVE` (**OPEN**); Phase 5 remains `LOCKED`.

---

## 7. Required Fixes & Environment Notes
- Do **not** merge PR #143 as-is.
- Close PR #143 on GitHub referencing `ff803e93d0d1e95ae16a78b2b795d1f72d9f0adc` and `11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3` (preserving branch history if desired).
- **Environment limitation:** No GitHub write credentials (`GITHUB_TOKEN`, `gh`, SSH) and no JDK/Gradle/Android SDK exist in this sandbox, so GitHub PR closure and Android debug APK build/WebView instrumentation must run in an authenticated environment or GitHub Actions.

---

## 8. Final Recommended Merge Strategy
- **Decision:** **`ALREADY INTEGRATED — DUPLICATE MERGE NOT REQUIRED`**
- All valid, non-regressive capabilities of PR #143 are already integrated into `main` (`11e49e0cf77f7d85c8d4af7fe1fe5c70067615f3`) on top of the superior remediated 1,353/622-line bounded neutralization engine. Merging the old PR branch would be duplicate and scientifically regressive.
