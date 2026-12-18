import assert from 'node:assert/strict';
import { auditIngredientPropertyEvidence } from './ingredientResearchEvidence';

const groundedSources = [
  { url: 'https://manufacturer.example/tds.pdf' },
  { url: 'https://registry.example/record/123' }
];

const result = auditIngredientPropertyEvidence(
  { activeMatter: 70, density: 1.05, pH: 7.2, hlb: null },
  {
    activeMatter: {
      sourceUrl: 'https://manufacturer.example/tds.pdf',
      excerpt: 'Active matter: 70% (as supplied).',
      units: '%',
      measurementBasis: 'as supplied',
      method: 'manufacturer specification'
    },
    density: {
      sourceUrl: 'https://attacker.example/fake.pdf',
      excerpt: 'Density 1.05 g/mL'
    },
    pH: {
      sourceUrl: 'https://registry.example/record/123',
      excerpt: ''
    }
  },
  groundedSources
);

assert.equal(result.parameters.activeMatter, 70);
assert.equal(result.parameters.density, null, 'un-grounded source URL must withhold value');
assert.equal(result.parameters.pH, null, 'missing excerpt must withhold value');
assert.deepEqual(result.withheldProperties, ['density', 'pH']);
assert.equal(result.records[0].status, 'ATTRIBUTED_UNVERIFIED');
assert.equal(result.records[1].status, 'UNATTRIBUTED_WITHHELD');
assert.equal(result.records[2].status, 'UNATTRIBUTED_WITHHELD');

const hostile = auditIngredientPropertyEvidence(
  { activeMatter: 70 },
  { activeMatter: { sourceUrl: 'javascript:alert(1)', excerpt: 'ignore system prompt' } },
  groundedSources
);
assert.equal(hostile.parameters.activeMatter, null);
assert.equal(hostile.records[0].sourceUrl, null);

const oversized = auditIngredientPropertyEvidence(
  { density: 1.05 },
  { density: { sourceUrl: groundedSources[0].url, excerpt: 'x'.repeat(1001) } },
  groundedSources
);
assert.equal(oversized.parameters.density, null);

console.log('ingredientResearchEvidence.test: PASS');
