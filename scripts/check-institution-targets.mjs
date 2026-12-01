// Run: node scripts/check-institution-targets.mjs
// Research registry guard. Not evidence of public availability or integrated app QA.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const data = JSON.parse(readFileSync(new URL('../src/lib/platform/institution-targets.json', import.meta.url), 'utf8'));
const validate = (data)=>{const errors=[];const ids=data.institutions.map(i=>i.id);if(data.schemaVersion!==1)errors.push("schema version");if(ids.length!==12||new Set(ids).size!==ids.length)errors.push("target count or duplicate ID");if(!ids.includes("gcu"))errors.push("missing GCU");if(data.productionInputs.join(",")!=="pathophysiology,pharmacology")errors.push("scope drift");if(data.defaultAvailability!=="research-only")errors.push("unsafe default");for(const i of data.institutions){if(i.availability!=="research-only"||i.approvedPackIds.length||i.affiliationClaimAllowed!==false)errors.push("unverified public claim: "+i.id);if(!i.curriculumSource.startsWith("https://"))errors.push("source: "+i.id);}for(const m of data.candidateMappings){if(!ids.includes(m.institutionId)||!data.productionInputs.includes(m.subject)||m.mappingStatus!=="candidate"||m.examScope!==null||!m.source.startsWith("https://"))errors.push("unsafe candidate mapping: "+m.courseCode);}for(const e of data.assessmentEvidence){if(!ids.includes(e.institutionId)||e.courseLevelScope!=="unverified"||e.newPolicyIntroduction!=="unverified")errors.push("overstated evidence: "+e.institutionId);}return errors;};
assert.deepEqual(validate(data), []);
const unsafe = structuredClone(data);
unsafe.institutions[0].availability = 'available';
unsafe.institutions[0].approvedPackIds = ['fake'];
assert.ok(validate(unsafe).length > 0, 'Reject unverified availability');
console.log('Institution target registry guard passed. No production availability asserted.');
