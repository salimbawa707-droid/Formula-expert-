# Pušić et al. (2006) — First Numeric Table Extraction

**Status:** CSV COMMITTED; all 144 source-extracted readings are present at `evidence_vault/datasets/pusic_2006_tables_5_8_r460.csv`. The source CSV and AI visual comparison ledger pass `validate_pusic_ai_evidence.py` with **144/144 exact source-value matches**. The project-authorized review route is AI source-only dual-pass review (`AI_SOURCE_REVIEWED`), documented in the second-pass transcript and visual re-audit correction report. No human review is claimed or required for this AI route. The legacy CSV field `transcription_status=SOURCE_EXTRACTED_PENDING_SECOND_REVIEW` is retained for schema compatibility; it does not represent a pending Phase 4B human-review requirement. The separate AI transcript and visual re-audit record the completed source-only check. This remains transcription-agreement evidence only, not laboratory validation.

## Source identity and reuse

- Citation: Pušić, T.; Šostar Turk, S.; Soljačić, I.; Tarbuk, A.; Fijan, R.; Arnuš, S. (2006). “Primary Washing Effect of Powder and Liquid Detergents.” *Tekstil* 55(1), 11–18.
- Publisher landing page: https://www.tekstil.hist.hr/index.php/tekstil/article/view/3174
- PDF used for extraction: https://tekstil.hist.hr/index.php/tekstil/article/download/3174/3174/3174
- License stated by publisher: Creative Commons Attribution 4.0 International (CC BY 4.0). Preserve citation and attribution with all reuse.
- The publisher PDF was available and inspected visually; printed page 13 contains Tables 5–8.

## What was extracted

A tidy long-format CSV was transcribed from Tables 5–8 on printed page 13: **144 values** = 4 tables × 4 conditions (before washing plus three detergent dosages) × 9 columns (eight stain classes plus the “Standard” fabric-control column).

- Table 5: cotton fabric, powder detergent, 30/40/45 g/kg.
- Table 6: polyester/cotton 50:50 fabric, powder detergent, 30/40/45 g/kg.
- Table 7: cotton fabric, liquid detergent, 17.5/25/35 mL/kg.
- Table 8: polyester/cotton 50:50 fabric, liquid detergent, 17.5/25/35 mL/kg.
- Stains/labels: black coffee, red wine, cocoa, blood, pumpkin-seed oil, lipstick, pureed tomato, shoe cream; plus a “Standard” fabric control.
- Measurement is the source-reported spectral remission/reflectance at 460 nm (the paper labels it R460 nm). The tables do not explicitly specify a physical unit in the table header, so the dataset stores SOURCE_LABEL_R460_NM_UNIT_UNSPECIFIED and does not invent a percentage unit.
- “Before” values are baseline readings; dosage is blank for those rows. “Standard” is preserved as its own control category.
- Values are transcribed as printed with decimal points used as CSV numeric notation. No stain-removal percentages, normalized scores, or derived values have been computed.

## Important caveats and anomalies

1. **Not raw replicate-level data.** The paper reports summarized readings, not row-level replicate measurements or per-value uncertainty for these tables. The CSV sets replicate_data_available=NO.
2. **No automatic formula/Cleaning Score calibration.** The data are source-extracted measurements under this specific washing setup, not universal detergent-performance labels. Test conditions described in the paper include 60 °C wash temperature, 65 L drum volume, 0.88 kg ballast fabric, 0.12 kg stain cloth, liquor ratio 1:5, initial temperature 22 °C, 18.8 min wash and 7 min rinse; the reported water hardness is 1.45 °dH.
3. **Do not treat R460 as percentage soil removal.** Reflectance/remission is an optical measurement, and a formula to derive removal would require a validated method and suitable baseline/control handling.
4. **Potential source anomaly preserved:** Table 5, blood-stained cotton, powder at 45 g/kg is printed as 57.46; Table 6 blood-stained polyester/cotton at 45 g/kg is 69.19. These values are not “corrected”; they must be checked against the page image in the second review.
5. **Control-column interpretation:** the “Standard” column is retained separately as a fabric-control reading and must not be treated as another stain class.
6. **Approved AI-only route.** The second AI source-only pass has completed 144/144 exact comparisons and is recorded as `AI_SOURCE_REVIEWED`. No human reviewer identity or approval is claimed. The AI pass does not, by itself, promote this dataset to empirical formula-validation evidence or `LAB_VALIDATED`.

## Next review checklist

- Confirm fabric descriptions and table-to-condition mapping during the blind pass.
- Specifically inspect the 57.46 and 69.19 blood-stain entries and retain source values unless an erratum or author confirmation establishes otherwise.
- Keep the AI source-only transcript, visual comparison ledger, and visual re-audit as the active review artifacts.
- Do not include this dataset in held-out model validation partitions or claim empirical accuracy before applicability and validation design are approved.
- The AI route's `AI_SOURCE_REVIEWED` status is source-transcription evidence only. Any future promotion to SOURCE_BACKED must satisfy the applicable evidence policy and provenance criteria; the transcription pass does not justify LAB_VALIDATED.

## Output

- PHASE4B_PUSIC_2006_TABLES_5_8_EXTRACTION_REPORT.md — committed source-access and transcription-scope report.
- `evidence_vault/datasets/pusic_2006_tables_5_8_r460.csv` — committed 144-row tidy source extraction.
- `evidence_vault/review_workbooks/pusic_2006_ai_source_only_second_pass_2026-11-25.csv` — independent AI source-only transcript.
- `evidence_vault/review_workbooks/pusic_2006_ai_visual_comparison_144.csv` — 144-row source comparison ledger.
- `evidence_vault/review_workbooks/pusic_2006_ai_visual_reaudit_2026-11-26.csv` — visual re-audit and correction record.

No phase gate is changed by this extraction. Phase 4B remains open until its full acceptance criteria and historical reconciliation are satisfied; Phase 5 remains locked.


## AI-only review route clarification

The legacy `reviewer_2` and `review_match` columns remain blank; they must never be populated with an AI model identity or synthetic human sign-off. The approved AI-only route is recorded separately in the source-only transcript and visual comparison/re-audit ledgers, and is governed by `PUSIC_2006_INDEPENDENT_REVIEW_PROTOCOL.md`. The unused human-only templates and comparator workflow were retired on 2026-12-31. The CSV's legacy `SOURCE_EXTRACTED_PENDING_SECOND_REVIEW` value is retained for schema compatibility and does not create a human-review gate for this approved AI-only route. The 2026-11-26 visual re-audit corrected one source transcription (Table 8 / 25 mL/kg / Red wine: 81.35 → 83.35); see `PUSIC_2006_AI_VISUAL_REAUDIT_CORRECTION_2026-11-26.md`. That scoped visual re-audit is not a substitute for the separate full Phase 4B dual-pass AI review.
