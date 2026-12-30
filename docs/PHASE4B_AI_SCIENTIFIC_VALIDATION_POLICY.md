# Phase 4B AI Scientific Validation and Laboratory-Proximity Policy

Status: adopted AI-review reporting policy for Phase 4B; empirical laboratory validation remains separate and is not claimed.

## Product intent

The application provides AI-based scientific validation intended to reduce the gap between a formula-screening result and a competent laboratory assessment. It may estimate laboratory-proximity only where the relevant model has been calibrated and independently benchmarked against suitable measured observations. It must never represent a prediction, literature specification, or simulation as a measured laboratory result.

## Evidence routes

Each ingredient-grade record must use one explicit evidence route:

1. `SUPPLIER_LOT_COA`: original supplier/manufacturer COA tied to the exact grade and lot, with methods, dates, units, and measured values.
2. `INTERNATIONAL_REFERENCE_SPECIFICATION`: an applicable authoritative standard or monograph, with issuing body, standard identifier, edition/year, exact scope, clauses/table references, test methods, units, limits, and source/provenance record. This route defines reference acceptance criteria; it does not verify the user's supplier, grade, or lot.
3. `SECONDARY_LITERATURE_REFERENCE`: peer-reviewed or authoritative technical literature with exact material identity, conditions, and limitations.
4. `AI_ESTIMATED_OR_ASSUMED`: model defaults, inferred values, or user inputs without source verification.

Do not synthesize a COA. Never label routes 2–4 as a supplier COA or measured lot assay. If an applicable standard cannot be verified, keep the field `UNVERIFIED`; do not invent numerical limits.

### Missing supplier TDS or CoA fallback

- When the supplier's TDS is unavailable, an exact-grade manufacturer-published TDS or applicable authoritative specification may be attached as `REFERENCE_ONLY`. Record its source, revision/date, tested grade, basis, units, methods, and applicability limits. If the reference grade does not exactly match the catalog/supplied grade, keep it as a comparator only.
- A published TDS/specification can provide reference limits for screening; it cannot establish the user's supplier identity, actual delivered grade, or received-lot assay.
- There is no generic or "standard" COA fallback. A COA must report results for the actual received lot/batch. If that document is missing, keep `lotCoAState = NOT_PROVIDED`, lot assay `null`, and dependent release decisions blocked or provisional.
- Never copy specification limits into lot-result fields or present an AI-generated document as a supplier COA.

### International method and document-conformity requirements

For every quantitative TDS or CoA parameter used in a scientific decision, the record must identify the test method and its exact revision/edition where an applicable recognised international or national standard method exists. Prefer the method whose published scope directly covers the analyte, material class and matrix (for example the applicable ISO, ASTM, EN, AOCS, USP/Ph. Eur./BP, JECFA or other competent standards-body method). The standard family name alone is not enough.

Record at minimum: issuing body; standard identifier and edition/year; clause or method number; analyte and matrix scope; sample preparation and concentration basis; units; temperature and other critical conditions; calculation/reporting basis; and any known method limitations. Confirm that the method is current or record its withdrawal/supersession status. Do not transfer a method across surfactant classes or from a raw ingredient to a finished detergent matrix unless the method scope supports that use or equivalence has been demonstrated.

A supplier's in-house method may be recorded when no suitable standard method exists or the supplier explicitly uses a validated internal method. It must be labelled as an internal method, include its complete method reference/version and validation or equivalence evidence, and must not be described as ISO/ASTM-compliant without support. If method identity, revision, analyte scope or matrix applicability is missing or unresolved, the parameter remains `METHOD_UNVERIFIED` / `REFERENCE_ONLY` as appropriate and cannot silently pass a quantitative conformity gate.

TDS and CoA have different roles: a TDS describes the named grade and may state typical values or specification limits; a CoA reports measured results for the exact batch/lot. International standard methods define how a parameter is measured or specified; they do not themselves prove the supplier's identity, the delivered lot's assay, or conformity. The CoA must retain its actual reported result and method separately from the standard's acceptance limit. Never copy a TDS/standard limit into a lot-result field.

## Validation dimensions

For every ingredient/formula result, record separate statuses and evidence for:
- chemical identity and grade resolution;
- composition, active matter, purity/solids and moisture basis;
- acid/base and ionic speciation at stated pH, temperature, and concentration;
- mass balance, unit conversions, charge balance, and uncertainty propagation;
- surfactant functionality, CMC/HLB limitations, electrolyte and hardness effects;
- pairwise and multi-component compatibility, including concentration and matrix;
- physical properties and stability risks under stated storage/process conditions;
- performance predictions (cleaning, foam, viscosity, rinsing, residue) with defined endpoints;
- safety/regulatory screens, which remain separate from performance suitability.

A result must distinguish input evidence, derived values, model predictions, and unavailable measurements.

## Quantitative score policy

### AI review coverage metrics

Report review-process metrics separately from model validation:

- `AI review coverage = unique source IDs with a complete AI review record / expected source IDs × 100`.
- `Exact transcription agreement = exact source-value matches / reviewed source IDs × 100`.
- Always show numerator, denominator, review route, source/version identifiers, and any mismatches.
- These percentages describe source-review coverage and transcription agreement only. They are not formula accuracy, probability of correctness, laboratory proximity, or laboratory validation.
- For the current Pušić (2006) ledger, 144/144 source IDs have AI review records and 144/144 values match the corrected production ledger. This is 100% source-transcription review coverage/agreement for that ledger only; `lab_validation_status` remains `NOT_ESTABLISHED`.
- Do not set or alter a percentage to reach a 90–95% target. Report the measured numerator and denominator; if evidence is missing, show the resulting coverage and keep the affected gate open.

Do not assign a blanket 90% or 95% score based on expert judgement. Publish a numeric score only after a versioned rubric is implemented and tested. The score must be a weighted, traceable composite of:
- identity/evidence completeness;
- model-domain applicability;
- numerical verification and uncertainty;
- benchmark agreement against matched measured data;
- formula-matrix relevance and coverage.

Each component must show its own score, weight, missing-data penalty, and evidence references. Missing critical evidence must not be hidden by averaging. Apply hard caps:
- no exact identity/grade: no overall score above 60;
- no relevant matched benchmark data for the claimed endpoint: no laboratory-proximity score above 70;
- only reference standards/literature and no matched lot/formula measurements: label as reference-based AI screening; no claim of 90–95% laboratory proximity;
- out-of-domain inputs, unresolved units, or failed mass/charge balance: block the score and return `INSUFFICIENT_EVIDENCE` or `CALCULATION_FAILED`.

A 90–95% laboratory-proximity claim is permitted only for a clearly named endpoint and validated domain after prospective or held-out benchmarking. Report sample count, dataset split, error metric (for example MAE/RMSE or classification sensitivity/specificity), confidence interval, calibration method, model version, and date. The percentage must not be described as probability of correctness unless probabilistic calibration has been demonstrated.

## User-facing wording

Preferred:
- "AI scientific validation"
- "AI reference-standard assessment"
- "Model-predicted result"
- "Estimated agreement with laboratory measurements: X%, benchmarked for [endpoint/domain] on n matched samples"
- "Laboratory confirmation required for final release"

Prohibited unless actually supported:
- "Lab validated", "laboratory tested", "COA verified", "supplier certified", or "95% accurate" as a universal statement.

Show a clear notice: "This is an AI-based scientific assessment, not a laboratory test or supplier lot certificate. Confirm critical properties using the actual raw-material lot and finished formula before production or sale."

## Phase 4B acceptance gates

- Every catalog identity has a resolved, unresolved, or explicitly ambiguous identity disposition.
- Every grade has one evidence route and traceable source records; missing evidence remains visible.
- International standards are mapped only where exact scope and applicability are demonstrated.
- Applicability decisions are endpoint-specific and do not inherit from identity alone.
- Numerical engines pass dimensional, mass-balance, charge-balance, boundary, and regression tests.
- AI validation scores are benchmark-derived, endpoint-specific, uncertainty-aware, and fail closed.
- Formula-level predictions are not represented as laboratory observations.
- Exact-head CI and AI second-pass review pass; all residual limitations are documented.

This policy does not itself close Phase 4B. Closure depends on implementation, evidence coverage, benchmark adequacy, and passing gates.


## Laboratory competence, accreditation and test-report requirements

For laboratory measurements used to verify critical raw-material properties or finished-formula performance, prefer an independent laboratory accredited to **ISO/IEC 17025** by a recognized national accreditation body that is a signatory to the relevant **ILAC Mutual Recognition Arrangement (ILAC MRA)**. In India, verify the laboratory and the relevant test scope in the current NABL accreditation directory; an accreditation logo or certificate alone is insufficient.

The accreditation scope must cover the relevant analyte/property, material or matrix, and test method (or a demonstrated validated equivalent). Check certificate number, legal laboratory identity, validity on the test date, scope schedule, site/location, and any exclusions or subcontracted work. Accreditation of a laboratory for unrelated tests does not qualify the result as within scope.

Where no suitably accredited scope is available, a competent non-accredited laboratory result may be retained as provisional supporting evidence only after recording the laboratory identity, method validation/equivalence, equipment calibration traceability, analyst authorization, quality-control results, replicate data and measurement uncertainty where applicable. Mark accreditation as `NOT_ACCREDITED_FOR_SCOPE` or `SCOPE_NOT_VERIFIED`; do not claim ISO/IEC 17025 accreditation or silently treat the result as equivalent to an accredited result. Critical conformity/release gates remain blocked until the required evidence level is met.

Every accepted test report should retain, as applicable: sample and lot identifiers; sampling plan and date; receipt/condition; analyte and matrix; method identifier, edition/revision and deviations; preparation and dilution; equipment/calibration traceability; raw readings and replicate count; calculations; units and reporting basis; test conditions; specification limits separately from measured results; uncertainty or precision information; QC/reference-material or proficiency evidence; test date; report issue date; authorized reviewer/signatory; laboratory accreditation status and exact scope reference; and any subcontracting.

For finished detergent formulas, define the product matrix, water hardness, concentration, temperature, wash protocol, fabric/soil or performance endpoint, controls, replicate plan and acceptance criteria before testing. Raw-material CoA results cannot substitute for finished-formula testing. AI predictions, literature values, supplier typical values and engineering estimates are never laboratory measurements.

No single ISO/ASTM method is universal. Select the current method whose published scope matches the analyte, surfactant class, matrix and intended endpoint. Record exact identifier, edition/year and scope; document deviations and validated equivalence. If method applicability or laboratory scope cannot be verified, keep the result `METHOD_UNVERIFIED` / `SCOPE_NOT_VERIFIED` and fail closed for any gate that depends on it.
