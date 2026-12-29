import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import { getFunctionalRoutingDecisions, resolveFunctionalRouting, validateFunctionalRoutingAgainstCatalog } from '../src/data/ingredientFunctionalRouting';

const csvPath = 'evidence_vault/datasets/phase4b_identity_source_audit_batch26-apg0810-2026-12-26.csv';
const rows = readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
assert.equal(rows.length, 2);
function parseCsv(line: string): string[] { const out: string[]=[]; let v='',q=false; for(let i=0;i<line.length;i++){const c=line[i]; if(c==='"'&&q&&line[i+1]==='"'){v+='"';i++;} else if(c==='"')q=!q; else if(c===','&&!q){out.push(v);v='';} else v+=c;} assert.equal(q,false);out.push(v);return out; }
const row=parseCsv(rows[1]);
assert.equal(row.length,18);
assert.equal(row[0],'MICG-117');
assert.equal(row[1],'68515-73-1');
assert.equal(row[2],'Caprylyl/Capryl Glucoside');
assert.equal(row[4],'apg-0810;apg-0810-tech;apg-0810-pure;apg-0810-sol');
assert(row[11].includes('FAMILY'));
assert(row[12].includes('QUANTITATIVE_ELIGIBILITY_BLOCKED'));
assert(row[13].includes('NOT_VERIFIED'));
const expected: Record<string,number>={'apg-0810':50,'apg-0810-tech':50,'apg-0810-pure':50,'apg-0810-sol':25};
for(const [id,active] of Object.entries(expected)){
 const item=UNIVERSAL_INGREDIENTS.find(x=>x.id===id);
 assert(item,id+' exists'); assert.equal(item.casNumber,'68515-73-1'); assert.equal(item.inciName,'Caprylyl/Capryl Glucoside'); assert.equal(item.category,'Nonionic Surfactant'); assert.equal(item.activeDefault,active); assert.equal(item.hlb,13);
 const route=resolveFunctionalRouting(id); assert(route,id+' has explicit route');
 assert.equal(route.routingClass,'NONIONIC'); assert.equal(route.role,'NONIONIC_APG'); assert.equal(route.chargeBehavior,'NEUTRAL_NONIONIC');
 assert.equal(route.activeMatterEligible,false); assert.equal(route.hlbEligible,false); assert.equal(route.pureComponentCmcEligible,false);
}
assert.equal(getFunctionalRoutingDecisions().filter(x=>x.ingredientIds.includes('apg-0810')).length,1);
const apgRoute=resolveFunctionalRouting('apg-0810');
assert.equal(apgRoute?.routingClass,'NONIONIC');
assert.equal(apgRoute?.activeMatterEligible,false,'APG surfactant family identity must not enable unverified active matter');

assert.deepEqual(validateFunctionalRoutingAgainstCatalog(),[]);
const report=readFileSync('evidence_vault/forensic_reports/PHASE4B_IDENTITY_SOURCE_AUDIT_BATCH26_APG0810_2026-12-26.md','utf8');
for(const phrase of ['Exact supplier-grade verification: **0/4**','Dow identifies TRITON CG-50','20% in 15% IPA at 25°C','Phase 4B remains OPEN; Phase 5 remains LOCKED']) assert(report.includes(phrase),phrase);
console.log('PHASE 4B IDENTITY SOURCE AUDIT BATCH 26 PASS');
