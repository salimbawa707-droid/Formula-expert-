# Phase 4B — Software Repository License Review Addendum (2026-12-30)

**Records reviewed:** EVD-005 (RheoData), EVD-008 (CurveClaw)  
**Review type:** AI source inspection; **AI REVIEW — NOT HUMAN REVIEW**.

## 1. EVD-008 — CurveClaw

Inspected repository: https://github.com/RummelF/CurveClaw  
Inspected file: `LICENSE` on the current `main` branch.

The current LICENSE file identifies a **2-clause BSD License**, copyright 2024 STFC, and contains the two standard redistribution conditions: preserve the copyright/license conditions in source redistributions and reproduce them in binary redistribution materials. It also contains the standard warranty/liability disclaimer.

The PhDat Scientific Data article (Rummel et al., 2025, DOI 10.1038/s41597-025-06306-9) separately identifies CurveClaw as BSD 2-clause. This corroborates the repository LICENSE file.

**Correction:** EVD-008's previous `GPL-3.0` label was inaccurate. The record now identifies BSD 2-Clause and points to the exact LICENSE file. Commercial use of the licensed code is permitted subject to preserving the required notice, conditions, and disclaimer. This does not grant rights to third-party datasets, images, dependencies, or other bundled assets; those remain separately reviewable.

The GitHub repository API's machine-readable license field returned `NOASSERTION`; the license determination here is based on the actual repository LICENSE file and the cited publication, not that API classification.

## 2. EVD-005 — RheoData

Inspected repository: https://github.com/rheopy/rheodata  
Inspected file: `LICENSE` on the current default branch `master`.

The current default-branch LICENSE file is the **MIT License**, copyright 2026 Marco Caggioni. The GitHub repository metadata also identifies MIT.

The evidence record previously named version `v0.8.1`. A direct request for a LICENSE file at ref `v0.8.1` returned no matching Git ref, and an alternate `0.8.1` ref also was not found. Therefore, the current default-branch MIT license cannot be back-projected onto the previously recorded historical version or any third-party data files without locating the exact tag/commit and checking file-level terms.

**Correction:** EVD-005 now records the current default-branch MIT notice, keeps `licenseReviewStatus: REVIEW_PENDING`, and marks the historical v0.8.1 reference and third-party data rights unresolved. No commercial reuse clearance is asserted for that historical version or its data.

## 3. Changes applied

- EVD-008: `GPL-3.0` corrected to BSD 2-Clause; evidence link points to `CurveClaw/blob/main/LICENSE`; third-party data/assets remain separate.
- EVD-005: `BSD-3-Clause` corrected to the current default-branch MIT notice; historical v0.8.1 remains unresolved and review pending.
- Both records retain their scientific applicability and inspection states; no dataset was newly downloaded or numerically inspected by this rights review.

## 4. Remaining requirements

1. Pin the exact CurveClaw commit/version used by any future audit, and separately review third-party dependencies/data/assets.
2. Locate the exact RheoData v0.8.1 tag or commit; inspect its LICENSE and data-file rights before changing EVD-005 from REVIEW_PENDING.
3. Do not infer that software repository licenses automatically govern all contributed datasets or third-party materials.

## 5. Integration check against current main

After the SurfPro record correction was merged, current main is `0f59d9062d02fdb518a507dbb5e4cb16a166711a`. The EVD-005 and EVD-008 changes in this PR are separate record blocks from the SurfPro EVD-001/EVD-002 changes. The current-base merge result must still pass all seven Release Quality Gates before this PR is merged.

**Gate statement:** These corrections improve software-license provenance only. They do not close Phase 4B, establish empirical validation, or unlock Phase 5.
