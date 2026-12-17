import { spawnSync } from 'node:child_process';

const suites = [
  'tests/ecc-integration/eccSecurityEnvelope.test.ts',
  'tests/ecc-integration/researchQualityAndEvidence.test.ts',
  'tests/ecc-integration/boundedResearchRunner.test.ts',
  'tests/ecc-integration/scientificAiEvalHarness.test.ts'
];

for (const suite of suites) {
  console.log(`\n=== Running ${suite} ===`);
  const res = spawnSync('bun', ['run', suite], { stdio: 'inherit' });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

console.log(`\nAll ${suites.length} ECC integration suites passed.`);
