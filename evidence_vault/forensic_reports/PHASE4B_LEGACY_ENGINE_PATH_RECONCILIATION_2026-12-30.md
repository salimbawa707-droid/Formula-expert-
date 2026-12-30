# Phase 4B — Legacy Engine Path Reconciliation (2026-12-30)

**Status:** PARTIAL / UNRESOLVED — this report does not close Phase 4B.  
**Review type:** AI-assisted repository/source inspection; **AI REVIEW — NOT HUMAN REVIEW**.  
**Phase 5:** remains LOCKED.

## Purpose and scope

The Phase 4B scope inventory contains historical references under `src/core/` and `src/types/` that are absent from the checked-out repository tree. This report distinguishes:

1. current canonical source paths explicitly named by the vault's ENG-001…ENG-006 registry;
2. strong symbol-level correspondences that may help locate a current implementation;
3. functional lookalikes that are **not** accepted as historical replacements; and
4. unresolved legacy references for which no safe one-to-one mapping is established.

This is not a claim that the historical files never existed, and it is not proof of a Git rename. A current file with a similar name or responsibility is not, by itself, a replacement.

## Evidence inspected

- Current main commit inspected: `e46fc0be2bc372c0d26cb1b7f14d46d6e5cd10a3`.
- Current vault registry: `src/domain/vault/initialData.ts`, including the `engines` records ENG-001 through ENG-006 and their declared `sourceFile`, `entryPoint`, and dependency fields.
- Current repository tree at that commit: recursive tree response was not truncated.
- Current source files directly inspected: `src/domain/ph/pHEngineV2.ts`, `src/utils/calculators.ts`, `src/utils/viscosityEngine.ts`, `src/utils/chelatorEngine.ts`, `src/utils/foamKineticsEngine.ts`, `src/utils/costingEngine.ts`, `src/utils/ingredientIntelligenceEngine.ts`, `src/engines/surfactant/cmcPredictor.ts`, and `src/utils/powderEngine/powderBuilderChelationAlkalinity.ts`.
- CI-generated 93-candidate export/callsite graph artifact from run `52776493422`, PR head `a9b99685c9a4ee1850bb44c4726c57ef93bf51a4`. The graph metadata states 93 candidates, 495 source files, 604 dependency edges, and zero unresolved candidate-like imports. The companion invocation graph reports 2,410 direct invocations (489 production, 1,921 test), 87 candidates with production invocations, 2 with test-only invocations, and 4 with no resolved invocation. The graph's own `generatedAt` is 2026-11-27; it is supporting evidence, not a substitute for current-tree verification.
- Phase 4B inventory artifact generated `2026-12-30T15:05:14.466Z`, with sourceCommit field `ebf49b55a09d69747202f0e90c292d23e861527e`: 463 pinned items and 86 unresolved reference entries at that artifact snapshot. Its unresolved entries include duplicate references across domains; raw entry counts are not unique-file counts.

## Current canonical engine source paths

These are the source paths explicitly declared in the current vault engine registry. They identify the current registered implementation location; they do **not** establish that a similarly named legacy file was renamed into that location.

| Engine | Current registry source path | Registered entry point / limitation |
|---|---|---|
| ENG-001 | `src/domain/ph/pHEngineV2.ts` | `PHEngineV2.calculatePH(...)`; source exports `PHEngineV2`. |
| ENG-002 | `src/utils/calculators.ts` | Ideal Clint mixed-CMC utilities; the registry explicitly says Rubingh beta and mixed-micelle composition are not implemented by this utility. |
| ENG-003 | `src/utils/viscosityEngine.ts` | Semi-empirical viscosity/formulation screening; not a lab-validated full flow-curve model. |
| ENG-004 | `src/utils/chelatorEngine.ts` | Database-backed chelator capacity and hardness arithmetic; not a multi-ligand thermodynamic equilibrium solver. |
| ENG-005 | `src/utils/foamKineticsEngine.ts` | Measured-series descriptive analysis only; no formulation-to-foam predictor. |
| ENG-006 | `src/utils/costingEngine.ts` | Formula cost calculation; user-supplied pricing only, preserving missing/unknown pricing as incomplete. |

## Legacy path disposition

| Historical reference | Current-tree finding | Disposition |
|---|---|---|
| `src/core/phEngineV2.ts` | ENG-001 registry points to `src/domain/ph/pHEngineV2.ts`; current file exports the exact `PHEngineV2` symbol. | **Strong current-source correspondence.** Historical rename/lineage remains unproven; retain the legacy reference as unresolved until commit-level provenance is established. |
| `src/core/costingIntegrityEngine.ts` | ENG-006 registry points to `src/utils/costingEngine.ts`. | **Functional/current-register correspondence only.** No one-to-one historical rename is established. |
| `src/core/surfactantMicellizationEngine.ts` | ENG-002 is registered at `src/utils/calculators.ts` and documents ideal Clint mixing only. `src/engines/surfactant/cmcPredictor.ts` is explicitly a fail-closed adapter with no bundled or invoked model. | **Not a confirmed replacement.** Do not claim Rubingh or a complete micellization engine exists on this basis. |
| `src/core/builderChelationEngine.ts` | Current code includes `src/utils/chelatorEngine.ts` and the powder-specific `src/utils/powderEngine/powderBuilderChelationAlkalinity.ts`. | **No one-to-one mapping.** Chelator capacity and powder builder/alkalinity logic are separate scopes. |
| `src/core/chemicalDictionary.ts` | Ingredient/chemical semantics and intelligence are distributed across current domain/data modules; no exact file/symbol identity was established. | UNRESOLVED — no canonical replacement assigned. |
| `src/core/thermodynamics.ts` | pH/equilibrium functionality is split across current `src/domain/ph/` modules; no exact legacy symbol or rename proof was established. | UNRESOLVED — no canonical replacement assigned. |
| `src/core/surfactantConstants.ts` | Surfactant/CMC reference data and calculations exist in more than one current module; no exact constant-set lineage was established. | UNRESOLVED — no canonical replacement assigned. |
| `src/core/polymerPhysics.ts` | Current viscosity engine contains polymer-rheology logic, but no separate matching legacy module or symbol lineage was established. | UNRESOLVED — do not equate the whole viscosity engine with this dependency. |
| `src/core/stabilityConstants.ts` | Current chelator capacity data exist, but no matching stability-constant table or source lineage was established. | UNRESOLVED — do not treat capacity factors as equilibrium stability constants. |
| `src/core/rawMaterialCatalog.ts` | No exact current file or catalog lineage was established. | UNRESOLVED — no canonical replacement assigned. |
| `src/core/ingredientRegistry.ts` | `src/utils/ingredientIntelligenceEngine.ts` and ingredient-domain data are related by topic, but not proven to be a direct registry replacement. | UNRESOLVED — no one-to-one mapping. |
| `src/types/pricing.ts` | Current pricing/cost types are present in the costing implementation and shared application types; no exact type-file lineage was established. | UNRESOLVED — no canonical replacement assigned. |
| `src/core/` | The legacy directory itself is absent from the current tree. | UNRESOLVED directory reference; do not silently remap its contents. |

## Important scientific and provenance safeguards

- ENG-002's ideal Clint calculation must not be represented as Rubingh regular-solution theory or as a validated mixed-micelle predictor.
- The fail-closed CMC adapter is not evidence that a predictive model is implemented.
- ENG-004's capacity arithmetic must not be represented as thermodynamic multi-ligand equilibrium.
- ENG-005 is a measured-series analysis utility, not a formula-to-foam predictor.
- Similar filenames, related functionality, or imports in the candidate graph do not prove historical file identity.
- No historical file bytes, rename commit, or full old-to-new symbol mapping are asserted in this report.

## Required next evidence

1. Recover authoritative Git history or archived source bytes for each legacy path, if available.
2. Compare old exports, signatures, equations, and callsites against current modules before accepting any mapping.
3. Pin the source bytes and provenance of any recovered archive; record hash, origin, retrieval time, and rights.
4. Keep unresolved paths visible until evidence supports a precise disposition.
5. Continue the separate source/license review for external references and canonical-source mapping for descriptive citations.

**Gate statement:** This reconciliation is partial. It does not satisfy the complete Phase 4B manifest, dual-pass review, provenance, accounting, or closure requirements. Phase 4B remains OPEN and Phase 5 remains LOCKED.
