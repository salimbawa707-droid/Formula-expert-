import assert from 'node:assert/strict';
import { PHEngineV2 } from '../src/domain/ph/pHEngineV2.ts';

function solve(name: string, percentage: number) {
  return PHEngineV2.calculatePH([
    { name, rawPercent: percentage, activePercent: 100 },
    { name: 'Water', rawPercent: 100 - percentage }
  ] as any, 100, { activityModel: 'ideal', temperatureC: 25 });
}

// 0.1 mol/L sulfuric acid: first dissociation is effectively complete,
// while the second step HSO4- <=> H+ + SO4(2-) has pKa2 around 1.99.
const sulfuric = solve('Sulfuric Acid', 0.9808);
assert.equal(sulfuric.converged, true, 'sulfuric acid equilibrium should converge');
assert.ok(sulfuric.pH !== null && sulfuric.pH > 0.75 && sulfuric.pH < 1.10,
  `0.1 M H2SO4 should retain finite second-dissociation behavior; got pH=${sulfuric.pH}`);
const sulfuricSpecies = sulfuric.details.speciation.find(x => /sulfuric acid/i.test(x.displayName));
assert.ok(sulfuricSpecies, 'sulfuric acid speciation family must be exposed');
assert.ok(sulfuricSpecies.species.some(x => /HSO4-/.test(x.speciesName)), 'HSO4- species must be exposed');
assert.ok(sulfuricSpecies.species.some(x => /SO4\(2-\)/.test(x.speciesName)), 'SO4(2-) species must be exposed');
const sulfateFraction = sulfuricSpecies.species.find(x => /SO4\(2-\)/.test(x.speciesName))?.fraction ?? 0;
assert.ok(sulfateFraction > 0.05 && sulfateFraction < 0.60,
  `0.1 M H2SO4 must show partial second dissociation, got fraction=${sulfateFraction}`);

// 0.1 mol/L sodium bisulfate: Na+ is strong; HSO4- is the acid-family starting
// species and only its second dissociation is evaluated.
const bisulfate = solve('Sodium Bisulfate', 1.2006);
assert.equal(bisulfate.converged, true, 'sodium bisulfate equilibrium should converge');
assert.ok(bisulfate.pH !== null && bisulfate.pH > 1.25 && bisulfate.pH < 1.85,
  `0.1 M NaHSO4 should show partial HSO4- dissociation; got pH=${bisulfate.pH}`);
const bisulfateSpecies = bisulfate.details.speciation.find(x => /bisulfate/i.test(x.displayName));
assert.ok(bisulfateSpecies, 'bisulfate speciation family must be exposed');
assert.ok(bisulfateSpecies.species.some(x => x.speciesName.includes('HSO4-') && x.charge === -1),
  'undissociated HSO4- must retain formal charge -1');
assert.ok(bisulfateSpecies.species.some(x => x.speciesName.includes('SO4(2-)') && x.charge === -2),
  'dissociated sulfate must carry formal charge -2');

// Sodium sulfate is a fully dissociated neutral salt in this model; it must
// not be mistaken for bisulfate or an acidic sulfuric-acid family.
const sodiumSulfate = solve('Sodium Sulfate Anhydrous', 1.4204);
assert.equal(sodiumSulfate.converged, true, 'sodium sulfate equilibrium should converge');
assert.ok(sodiumSulfate.pH !== null && Math.abs(sodiumSulfate.pH - 7) < 0.05,
  `0.1 M sodium sulfate should remain near neutral in this model, got pH=${sodiumSulfate.pH}`);
assert.equal(sodiumSulfate.details.speciation.some(x => /sulfuric acid|bisulfate/i.test(x.displayName)), false,
  'sodium sulfate must not be routed through acid-family speciation');

console.log('sulfate-bisulfate speciation regression: 3 scenarios passed.');
