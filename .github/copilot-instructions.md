# Formula Expert — AI code review instructions

Review this repository as a scientific detergent-formulation system with a production application, not as a generic CRUD app.

## Scientific integrity
- Never invent or infer supplier identity, grade, CAS identity, active-matter assay, SDS/TDS/CoA content, laboratory measurements, product suitability, regulatory approval, or source rights.
- Keep calculated, predicted, AI-estimated, reference-only, supplier-documented, and laboratory-measured values distinct in types, persistence, UI, exports, and release decisions.
- A TDS is not a lot-specific CoA. A reference method is not proof that a supplier lot conforms. Never promote a calculation or simulation to empirical evidence.
- When evidence is missing, preserve an explicit unknown, blocked, unverified, or scenario-only state. Never replace missing numeric inputs with zero or a plausible default.
- Check units, mass balance, concentration basis, stoichiometry, acid/base charge balance, pKa/speciation, uncertainty, and edge cases. Do not label sampled scenario envelopes as guaranteed mathematical intervals.
- Use the authoritative ingredient library and canonical product-category registry. Do not create parallel ingredient identity authorities or silently merge alternate CAS identities.

## Evidence and standards
- Treat supplier CoA evidence as lot-specific. Preserve supplier, grade, lot/batch, issue date, analyte/method, units, matrix, preparation, conditions, reporting basis, and source provenance where available.
- Cite an applicable ISO, ASTM, EN, AOCS, USP, Ph. Eur., BP, JECFA, or other competent method only when the exact method, edition/year, clause, analyte, and matrix are applicable. Do not claim standards compliance without an actual test record.
- Verify that source URLs resolve to the exact cited evidence and that reuse rights are known. URL presence or an AI summary alone does not prove source authenticity or support.

## Phase 4B and AI review governance
- Preserve the approved AI-only dual-pass route: Pass A SOURCE_FIRST_TRANSCRIPTION, then Pass B INDEPENDENT_SOURCE_RECHECK.
- Pass A and Pass B must declare different AI reviewer tools/providers, distinct execution IDs, distinct session IDs, distinct method-specific prompt artifacts and hashes, and valid timezone-aware chronology.
- Both passes must pin the same complete source manifest and protocol. Pass B's input bundle must contain only the pinned manifest. Pass B must not read or use Pass A's prompt, result, receipt, output, comparison, or discrepancy ledger.
- Recompute SHA-256 from committed bytes. Validate result/receipt metadata against the persisted pass record. Do not trust submitted coverage percentages; derive coverage from the manifest and both reviewed-item ledgers.
- Record disagreements in the discrepancy ledger. Do not silently choose a value or mark a discrepancy resolved without a traceable resolution.
- Receipt metadata documents declared process; it does not cryptographically prove a provider's hidden context or that an execution actually occurred.
- Never mark Phase 4B complete or unlock Phase 5 solely because CI or an AI review passes. All independent provenance, accounting, ledger, dataset, audit, and blocker gates still apply.

## Review method
- Trace important calculations and evidence decisions from caller/input through transformations, persistence, output, and release gating.
- Inspect regression tests and add negative tests for missing, malformed, forged, stale, mismatched, or unverified evidence.
- Report each finding with severity, exact file/line, executable caller path, impact, reproducible condition, and a minimal fix.
- Separate confirmed production defects from configuration gaps, unverified deployment assumptions, and false positives.
- Prefer fail-closed behavior when evidence, identity, units, chronology, or provenance is incomplete.
