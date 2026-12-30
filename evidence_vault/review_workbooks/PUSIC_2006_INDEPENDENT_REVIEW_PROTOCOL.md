# Pušić et al. (2006) — AI Source-Only Second-Pass Transcription Protocol

## 1. Purpose and boundary

This protocol defines the approved AI source-only second-pass transcription verification of the 144 printed R460 readings in Tables 5–8 (printed page 13) of:

> Pušić, T.; Šostar Turk, S.; Soljačić, I.; Tarbuk, A.; Fijan, R.; Arnuš, S. (2006). *Primary Washing Effect of Powder and Liquid Detergents*. Tekstil 55(1), 11–18.  
> Publisher landing page: https://tekstil.hist.hr/index.php/tekstil/article/view/3174  
> Direct download: https://tekstil.hist.hr/index.php/tekstil/article/download/3174/3174/3174

**Boundary invariant:** This is a transcription-accuracy audit only. Concordance does not establish universal cleaning efficacy, make R460 a percent soil-removal metric, provide replicate-level experimental distributions, calibrate a formula, or confer `LAB_VALIDATED` status.

The approved project route uses two AI executions. A separate human transcription template and human-comparison workflow are not required for this route and have been removed from the active repository.

## 2. Source artifacts and provenance

The original publisher PDF and rendered page scans are archived locally so the review can be reproduced without network access.

- Original PDF: `evidence_vault/sources/55_01_011_018hr1t.pdf`
  - Byte size: `694,641`
  - MD5: `06e278eac12400cb2efb1e2ca51961a8`
  - SHA-256: `ea2e068f6f58335f096376fb2f448eee819874b9be7e96591f14f23152173439`
- Rendered printed page 13: `evidence_vault/sources/page_03.png` (200 DPI image of Tables 5–8)
- AI source-only second-pass transcript: `evidence_vault/review_workbooks/pusic_2006_ai_source_only_second_pass_2026-11-25.csv`
- AI visual comparison ledger: `evidence_vault/review_workbooks/pusic_2006_ai_visual_comparison_144.csv`
- AI visual re-audit: `evidence_vault/review_workbooks/pusic_2006_ai_visual_reaudit_2026-11-26.csv`

## 3. Printed source layout

Printed page 13 presents four tables with nine stain/control columns across four experimental conditions (144 total cells).

| Table | Fabric | Detergent form | Conditions and dosages |
|---|---|---|---|
| 5 | Cotton | Powder | Before, 30 g/kg, 40 g/kg, 45 g/kg |
| 6 | Polyester/cotton 50:50 | Powder | Before, 30 g/kg, 40 g/kg, 45 g/kg |
| 7 | Cotton | Liquid | Before, 17.5 mL/kg, 25 mL/kg, 35 mL/kg |
| 8 | Polyester/cotton 50:50 | Liquid | Before, 17.5 mL/kg, 25 mL/kg, 35 mL/kg |

Stain/control key: black coffee, red wine, cocoa, blood, pumpkin-seed oil, lipstick, pureed tomato, shoe cream, and standard fabric control.

## 4. AI-only review method and anti-fabrication rules

1. Pass A records the original source extraction and pins the publisher PDF bytes.
2. Pass B is a separate AI execution. It reads the publisher PDF page image before inspecting the production CSV values and transcribes the 144 cells into the separate AI transcript.
3. Both outputs are compared by stable table/condition/stain key. Preserve printed decimal values exactly; a printed decimal comma is normalized only for numeric comparison.
4. Record the AI tool/provider and model identity, execution/session IDs, timezone-aware timestamps, review method, prompt/source hashes and result provenance in the applicable review artifacts.
5. Do not populate a human reviewer identity/date or describe the AI pass as a human review. The protocol and evidence record must state that no human review was performed.
6. The review fails closed if the 144 source IDs/keys do not match, any numeric value differs, the source PDF hash differs, or any row cannot be resolved from the source.
7. The AI review is not laboratory testing, supplier certification, a formula-accuracy calibration, or evidence of finished-product performance.

The receipt metadata documents declared process and committed artifact integrity. It does not cryptographically prove a model provider's hidden context or that an execution occurred.

## 5. Reproducible verification procedure

1. Inspect `evidence_vault/sources/page_03.png` or printed page 13 of the archived PDF.
2. Read the independent AI transcript `pusic_2006_ai_source_only_second_pass_2026-11-25.csv` without copying values from the production CSV.
3. Verify that all 144 stable keys and source values match the production extraction.
4. Run the current AI evidence validator:
   ```bash
   python3 evidence_vault/scripts/validate_pusic_ai_evidence.py
   ```
5. Run the visual comparison and re-audit validators:
   ```bash
   python3 evidence_vault/scripts/validate_pusic_ai_visual_reaudit.py \
     evidence_vault/datasets/pusic_2006_tables_5_8_r460.csv \
     evidence_vault/review_workbooks/pusic_2006_ai_visual_comparison_144.csv \
     evidence_vault/review_workbooks/pusic_2006_ai_visual_reaudit_2026-11-26.csv
   ```

## 6. Acceptance criteria and current status

A successful AI source-only transcription review requires:

- Exactly 144 unique source keys and 36 readings per table.
- The exact archived publisher PDF SHA-256.
- 144/144 numeric readings matched by stable key.
- A separately retained AI transcript and row-level comparison/re-audit record.
- No human identity, human sign-off, or laboratory-approval claim.

**Current recorded status:** `AI_SOURCE_REVIEWED` (144/144 exact source readings; AI-only). No human review was performed or is required for this approved route. The record remains reference-only and does not validate any detergent formula or finished product.

**Phase governance:** Phase 4B remains OPEN until its full independent evidence and implementation gates pass. Phase 5 remains LOCKED until all required Phase 4B gates pass.
