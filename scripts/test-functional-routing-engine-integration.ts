import assert from 'node:assert/strict';
import { ActiveMatterEngine } from '../src/utils/activeMatterEngine';
import { HLBEngine } from '../src/utils/hlbEngine';
import { resolveEng002PureComponent } from '../src/utils/eng002InputProvenance';
import { isDeclaredChelatorIngredient } from '../src/utils/chelatorEngine';
import { ScientificExecutionDAG } from '../src/utils/orchestrator/scientificExecutionDAG';
import { readFileSync } from 'node:fs';

const ingredient = (id: string, name: string, category: string, casNumber: string, extra: Record<string, unknown> = {}) => ({
  id, canonicalIngredientId: id, name, category, casNumber, percentage: 5, ...extra
}) as any;

const sls = ingredient('sls-needles','SLS 95% Needles (Sodium Lauryl Sulfate)','Anionic Surfactant','151-21-3');
const aos = ingredient('aos-38','AOS 38% Liquid (Alpha Olefin Sulfonate)','Anionic Surfactant','68439-57-6');
const ldao = ingredient('lauryl-amine-oxide','Lauryl Amine Oxide 30%','Nonionic Surfactant','1643-20-5');
const ligno = ingredient('lignosulfonate-na','Sodium Lignosulfonate','Anionic Surfactant','8061-51-6');
const tallow = ingredient('tallow-amine-oxide','Tallow Amine Oxide Acid Thickener','Polymer & Thickener','61791-26-2');

const aosActive = ActiveMatterEngine.resolveIngredientActive(aos);
assert.equal(aosActive.isSurfactant, true);
assert.equal(aosActive.surfactantType, 'anionic');
const aosHlb = HLBEngine.resolveIngredientHLB(aos);
assert.equal(aosHlb.hlb, null, 'AOS UVCB has no transferable single-component HLB');
assert.equal(aosHlb.activeMatterPct, 38, 'HLB block must not erase separately available active-matter screening input');
const slsActive = ActiveMatterEngine.resolveIngredientActive(sls);
assert.equal(slsActive.isSurfactant, true);
assert.equal(slsActive.surfactantType, 'anionic');
const ldaoActive = ActiveMatterEngine.resolveIngredientActive(ldao);
assert.equal(ldaoActive.isSurfactant, true);
assert.equal(ldaoActive.surfactantType, 'conditional', 'amine oxide has pH-dependent charge and must not be treated as fixed zwitterionic amphoteric');
const lignoActive = ActiveMatterEngine.resolveIngredientActive(ligno);
assert.equal(lignoActive.isSurfactant, false);
assert.equal(lignoActive.surfactantType, 'none');
const tallowActive = ActiveMatterEngine.resolveIngredientActive(tallow);
assert.equal(tallowActive.activeMatterPct, null);
assert.equal(tallowActive.isSurfactant, false);
assert.match(tallowActive.conflict?.message || '', /identity is unresolved/i);

const slsHlb = HLBEngine.resolveIngredientHLB(sls);
assert.equal(slsHlb.hlb, 40);
assert.equal(slsHlb.dataSource, 'estimated');
for (const material of [aos, ldao, ligno]) {
  const result = HLBEngine.resolveIngredientHLB(material);
  assert.equal(result.hlb, null, material.id + ' must not receive an unsupported HLB');
}
assert.equal(HLBEngine.resolveIngredientHLB(ldao).category, 'Amphoteric Surfactant');
const slesHlb = HLBEngine.resolveIngredientHLB(ingredient('sles-70','SLES 70% (Sodium Lauryl Ether Sulfate)','Anionic Surfactant','68585-34-2'));
assert.equal(slesHlb.hlb, 40);
assert.equal(slesHlb.dataSource, 'estimated', 'functional-route catalog HLB is a screening estimate, not supplier-verified');
const apgHlb = HLBEngine.resolveIngredientHLB(ingredient('apg-1214','APG 1214 (Lauryl Glucoside 50%)','Nonionic Surfactant','110615-47-9'));
assert.equal(apgHlb.hlb, 12.5);
assert.equal(apgHlb.dataSource, 'estimated');

assert.equal(resolveEng002PureComponent(sls).supported, true);
assert.equal(resolveEng002PureComponent(ldao).supported, false);
assert.equal(resolveEng002PureComponent(ligno).supported, false);
assert.equal(resolveEng002PureComponent(tallow).supported, false);


// Phase 4B: every consumer must share the same declared-chelator detection.
// Detection is a declaration only; it must never create an identity or capacity.
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Uncharacterized Sequestering Agent', category: 'Additive' }),
  true,
  'ordinary sequestering wording must be detected'
);
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Sodium Gluconate', category: 'Builder' }),
  true,
  'registered gluconate builder/chelator must be detected'
);
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Sodium Sulphate', category: 'Filler' }),
  false,
  'unrelated matrix salts must not be classified as declared chelators'
);
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Sodium Phosphate', category: 'Additive' }),
  true,
  'existing phosphate builder-name routing must remain covered'
);
const dagSource = readFileSync(new URL('../src/utils/orchestrator/scientificExecutionDAG.ts', import.meta.url), 'utf8');
assert.match(
  dagSource,
  /isDeclaredChelatorIngredient\(/,
  'scientific DAG must use the shared chelator declaration detector instead of a narrower local name heuristic'
);

// Generic builder classification is not proof of chelation/sequestration.
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Sodium Carbonate', category: 'Builder' }),
  false,
  'carbonate alkalinity builder must not be routed into chelator capacity accounting'
);
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Unspecified Builder', role: 'Builder' }),
  false,
  'generic builder role alone must not imply a chelation mechanism'
);
assert.equal(
  isDeclaredChelatorIngredient({ name: 'Uncharacterized Sequestering Agent', role: 'Sequestering Agent' }),
  true,
  'explicit sequestering declaration remains detectable'
);


/**
 * Execute the real scientific DAG, not just the shared detector in isolation.
 * Generic builder labels must not inflate the chelator list or active fraction.
 */
const dag = new ScientificExecutionDAG();
const dagMixedBuilderAndChelator = dag.executeDAG({
  formulaId: 'PR145-DAG-CHELATOR-MIXED-REGRESSION',
  formulaName: 'Chelator routing mixed positive/negative controls',
  formulaVersion: '1.0.0',
  productCategory: 'LAUNDRY_POWDER',
  batchSizeKg: 100,
  waterHardnessPpm: 120,
  washVolumeL: 10,
  washDoseGrams: 50,
  ingredients: [
    { id: 'water', name: 'Water', percentage: 85, activeMatterPct: 0, role: 'Solvent' },
    { id: 'sodium-carbonate', name: 'Sodium Carbonate', percentage: 10, activeMatterPct: 100, role: 'Builder', category: 'Builder' },
    { id: 'unspecified-builder', name: 'Unspecified Builder', percentage: 3, activeMatterPct: 100, role: 'Builder' },
    { id: 'sodium-gluconate', name: 'Sodium Gluconate', percentage: 2, activeMatterPct: 100, role: 'Builder', category: 'Builder' }
  ]
} as any);
const mixedChelationNode = dagMixedBuilderAndChelator.trace.find(node => node.nodeId === 'WATER_CHELATION');
assert.equal(mixedChelationNode?.status, 'COMPLETED', 'the real WATER_CHELATION DAG node must execute');
assert.deepEqual(
  dagMixedBuilderAndChelator.state.chelationResult.chelatorNames,
  ['Sodium Gluconate'],
  'DAG must retain the declared gluconate candidate while excluding Sodium Carbonate and an unspecified Builder'
);
assert.equal(
  dagMixedBuilderAndChelator.state.chelationResult.chelatorActivePct,
  2,
  'only the 2% explicitly declared Sodium Gluconate input may contribute; generic Builder percentages must not inflate the result'
);

const dagOnlyGenericBuilders = dag.executeDAG({
  formulaId: 'PR145-DAG-GENERIC-BUILDER-NEGATIVE-REGRESSION',
  formulaName: 'Generic builder negative controls',
  formulaVersion: '1.0.0',
  productCategory: 'LAUNDRY_POWDER',
  batchSizeKg: 100,
  waterHardnessPpm: 120,
  washVolumeL: 10,
  washDoseGrams: 50,
  ingredients: [
    { id: 'water', name: 'Water', percentage: 87, activeMatterPct: 0, role: 'Solvent' },
    { id: 'sodium-carbonate', name: 'Sodium Carbonate', percentage: 10, activeMatterPct: 100, role: 'Builder', category: 'Builder' },
    { id: 'unspecified-builder', name: 'Unspecified Builder', percentage: 3, activeMatterPct: 100, role: 'Builder' }
  ]
} as any);
assert.deepEqual(
  dagOnlyGenericBuilders.state.chelationResult.chelatorNames,
  [],
  'DAG must not report any chelator when the formula contains only generic builder controls'
);
assert.equal(
  dagOnlyGenericBuilders.state.chelationResult.chelatorActivePct,
  0,
  'excluded generic builders must contribute zero to the DAG chelator active fraction'
);

console.log('FUNCTIONAL ROUTING ENGINE INTEGRATION PASS');
