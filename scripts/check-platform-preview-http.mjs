// Requires npm ci + npm run build. Local HTTP regression only; no live backend calls.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
const port=3137;
const base="http://127.0.0.1:"+port;
const route="/study-plan-preview";
const courseReview="/app/courses/nr-601/review";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function withServer(context,flag,fn,reviewFlag="0") {
  const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p",String(port),"-H","127.0.0.1"],{env:{...process.env,CONTEXT:context,ALMANAC_PLATFORM_PREVIEW:flag,ALMANAC_NR601_REVIEW:reviewFlag,NODE_ENV:"production"},stdio:["ignore","pipe","pipe"]});
  let logs="";
  for(const stream of [child.stdout,child.stderr])stream.on("data",d=>{logs=(logs+String(d)).slice(-12000)});
  const exited=once(child,"exit");
  try{
    let ready=false;
    for(let i=0;i<80;i++){
      if(child.exitCode!==null)break;
      try{await fetch(base+"/courses",{signal:AbortSignal.timeout(1000)});ready=true;break}catch{}
      await wait(250);
    }
    assert.ok(ready,"Server failed to start: "+logs);
    await fn();
  } finally {
    if(child.exitCode===null)child.kill("SIGTERM");
    await Promise.race([exited,wait(3000)]);
    if(child.exitCode===null)child.kill("SIGKILL");
  }
}
async function get(path){const response=await fetch(base+path,{redirect:"manual",signal:AbortSignal.timeout(10000)});return {status:response.status,html:await response.text()}}
const query=new URLSearchParams({review:"1",institution:"gcu",subject:"pharmacology",level:"graduate",assessment:"midterm",course:"NUR-635",days:"7",minutes:"45",sku:"EXAM_FOCUS"});
for(const f of ["guide","recall","practice"])query.append("format",f);
await withServer("production","1",async()=>{
  const page=await get(route);assert.equal(page.status,404);assert.ok(!page.html.includes("Shape your study plan."));
  assert.ok(!(await get("/courses")).html.includes("Shape a study plan"));
  const review=await get(courseReview+"?section=final");assert.equal(review.status,404);assert.ok(!review.html.includes("Midterm flashcards"));
},"1");
await withServer("deploy-preview","0",async()=>{
  assert.equal((await get(route)).status,404);
  assert.equal((await get(courseReview)).status,404);
});
await withServer("deploy-preview","1",async()=>{
  const catalogue=await get("/courses");assert.equal(catalogue.status,200);assert.ok(catalogue.html.includes("Shape a study plan"));
  const page=await get(route);assert.equal(page.status,200);assert.ok(page.html.includes("Shape your study plan."));assert.ok(page.html.includes("Grand Canyon University"));
  const review=await get(route+"?"+query);assert.equal(review.status,200);assert.ok(review.html.includes("Scope not verified."));assert.match(review.html,/<time\b[^>]*data-study-minutes="315"[^>]*>5h 15m<\/time>/);assert.ok(review.html.includes("Checkout remains paused."));
  const changed=new URLSearchParams(query);changed.set("institution","wgu");
  assert.ok((await get(route+"?"+changed)).html.includes("Invalid or unsupported inputs"));
  changed.set("institution","gcu");changed.set("price","1");
  assert.ok((await get(route+"?"+changed)).html.includes("Invalid or unsupported inputs"));
  assert.equal((await get(courseReview)).status,200);
  assert.ok(!(await get("/courses")).html.includes("Review NR 601 crash course"));
},"1");
await withServer("","0",async()=>assert.equal((await get(courseReview)).status,404),"1");
console.log("Production and disabled-preview denial, catalogue, guarded planner, NR 601 review, and tamper HTTP checks passed.");
