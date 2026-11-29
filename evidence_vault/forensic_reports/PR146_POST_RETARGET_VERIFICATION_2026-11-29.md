# PR #146 Post-Retarget Verification Record

Date: 2026-11-29

## Scope
PR #146 (`fix/android-systembars-native-insets`) was retargeted from the now-merged PR #145 branch to `main`.

Target main commit at retarget verification:
`db85e976eef58eac1bbd0fca85da4e80948ef6d4`

PR head at verification:
`36cf8a1705465075b2a863dfa04f16d955767899`

## Diff scope
The GitHub compare of `main...fix/android-systembars-native-insets` reports exactly two changed paths:
- `capacitor.config.json`
- `src/utils/__tests__/p0RemediationAndroidProjectIntegrity.regression.test.ts`

The change configures Capacitor SystemBars to use native inset handling and adds a regression assertion for that setting. No unrelated application source files are changed by PR #146.

## Prior exact-head test evidence
Workflow run `46191013267` (run #1671) for head `36cf8a1705465075b2a863dfa04f16d955767899` completed successfully with 7/7 jobs:
- TypeScript typecheck
- Full TypeScript regression suite
- Evidence syntax/regression/fail-closed gates
- Capacitor Android debug APK build plus connected instrumentation
- Phase 6 lab evidence regression suite
- Production server health smoke test
- Reproducible dependency install and production build

The Android job's instrumentation step completed successfully. This evidence predates retargeting to main; it must not be described as a post-retarget CI run.

## Post-retarget gate
This record intentionally distinguishes prior exact-head test evidence from a fresh CI run after retargeting. PR #146 must remain unmerged until the post-retarget workflow completes successfully and its Android instrumentation result is inspected.

## Scientific scope limitation
This Android configuration change and its CI results do not establish detergent formulation prediction accuracy, supplier-grade ingredient provenance, laboratory validation, or Phase 4B scientific closure.
