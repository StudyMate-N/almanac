import assert from "node:assert/strict";
import {mkdtemp,writeFile,symlink,rm,mkdir} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {preflight,formats} from "./library-intake.mjs";
const root=await mkdtemp(join(tmpdir(),"almanac-intake-"));
const hash=b=>createHash("sha256").update(b).digest("hex");
const fixtures=[["guide","guide.txt","Synthetic guide"],["audio","audio.wav",Buffer.from("RIFF0000WAVE")],["video","video.mp4",Buffer.from("0000ftyp0000")],["slides","slides.pdf","%PDF- synthetic"],["concept-map","map.png",Buffer.from([137,80,78,71,13,10,26,10])],["visual-summary","summary.jpg",Buffer.from([255,216,255,1])],["recall","recall.json",JSON.stringify([{id:"c1",front:"Fixture?",back:"Fixture"}])],["practice","practice.json",JSON.stringify([{id:"q1",stem:"Fixture?",options:[{id:"a",text:"A",rationale:"Fixture A"},{id:"b",text:"B",rationale:"Fixture B"}],correct:["a"]}])]];
try{
 const resources=[];
 for(const [format,path,bytes] of fixtures){await writeFile(join(root,path),bytes);resources.push({id:format,version:"1.0.0",objectiveId:"fixture-objective",subject:"pharmacology",level:"graduate",format,path,sha256:hash(bytes),sourceRef:"synthetic fixture",rightsStatus:"owned_original"})}
 const run=async rs=>{await writeFile(join(root,"manifest.json"),JSON.stringify({schemaVersion:1,libraryId:"synthetic",resources:rs}));return preflight(root)};
 const good=await run(resources);assert.equal(good.preflightPassed,true);assert.equal(good.publishAllowed,false);assert.deepEqual(good.missingFormats,[]);assert.equal(good.resources.length,8);assert.ok(good.resources.every(r=>r.status==="pending_review"&&r.publishAllowed===false));
 const bad=async (patch,reason)=>{const r=await run([{...resources[0],...patch}]);assert.equal(r.preflightPassed,false);assert.equal(r.resources[0].reason,reason)};
 await bad({sha256:"0".repeat(64)},"digest_mismatch");
 await bad({path:"../guide.txt"},"invalid_resource_metadata");
 await bad({path:"/guide.txt"},"invalid_resource_metadata");
 await bad({path:"missing.txt"},"file_unreadable");
 await bad({approved:true},"invalid_resource_metadata");
 await bad({subject:"other"},"invalid_resource_metadata");
 await bad({format:"audio"},"unsupported_extension");
 await symlink(join(root,"guide.txt"),join(root,"link.txt"));await bad({path:"link.txt"},"symlink_rejected");
 await writeFile(join(root,"fake.pdf"),"not pdf");await bad({path:"fake.pdf",sha256:hash("not pdf")},"format_envelope_invalid");
 const dup=await run([resources[0],{...resources[0],version:"2.0.0"}]);assert.ok(dup.resources.every(r=>r.reason==="duplicate_identity_or_path"));
 const partial=await run([resources[0]]);assert.equal(partial.preflightPassed,true);assert.equal(partial.missingFormats.length,7);
 const invalid=await run([{...resources[7],path:"recall.json",sha256:resources[6].sha256}]);assert.equal(invalid.resources[0].reason,"format_envelope_invalid");
 const unknown=await run([{...resources[0],rightsStatus:"unverified"}]);assert.equal(unknown.resources[0].status,"pending_review");assert.equal(unknown.publishAllowed,false);
 console.log("Library intake: 8 format envelopes, checksum, unsafe path, missing file, symlink, duplicate, metadata and quarantine checks passed (synthetic fixtures only).");
}finally{await rm(root,{recursive:true,force:true})}
