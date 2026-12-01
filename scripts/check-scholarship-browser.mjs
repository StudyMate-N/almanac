import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
const editorialAssets=[["pathophysiology",196306,4015230259],["pharmacology",218145,2102607178],["learning",195032,1730180970]];
for(const [name,length,hash] of editorialAssets){const bytes=await readFile(new URL("../public/almanac-art/editorial-"+name+".jpg",import.meta.url));let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619)>>>0;assert.equal(bytes.length,length,name+" byte length");assert.equal(h,hash,name+" transferred bytes");}
console.log("All three Living Knowledge artwork checksums passed.");
const courseArt=JSON.parse(await readFile(new URL("../src/content/course-artwork.json",import.meta.url),"utf8"));
assert.equal(Object.keys(courseArt).length,11);assert.equal(new Set(Object.values(courseArt).map(x=>x.src)).size,11,"Every course needs its own artwork");
assert.equal(new Set(Object.values(courseArt).map(x=>x.fnv1a)).size,11,"Course artwork bytes must differ");
for(const [id,art] of Object.entries(courseArt)){const bytes=await readFile(new URL("../public"+art.src,import.meta.url));let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619)>>>0;assert.equal(bytes.length,art.bytes,id+" byte length");assert.equal(h,art.fnv1a,id+" checksum");assert.equal(bytes[0],255);assert.equal(bytes[1],216);}
console.log("Eleven unique course artworks verified.");
const {chromium}=await import(process.env.ALMANAC_PLAYWRIGHT_MODULE||"playwright");
const port=3139, base="http://127.0.0.1:"+port;
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p",String(port),"-H","127.0.0.1"],{env:{...process.env,CONTEXT:"deploy-preview",ALMANAC_PLATFORM_PREVIEW:"1"},stdio:"inherit"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let browser;
try{
 let ready=false;for(let i=0;i<90;i++){if(child.exitCode!==null)break;try{if((await fetch(base)).ok){ready=true;break}}catch{}await sleep(300)}
 assert.ok(ready,"Local preview failed to start");await mkdir("visual-evidence",{recursive:true});browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,reducedMotion:"reduce"});
  // Do not call production services or collect real learner records.
  await context.route("**/*",route=>{const u=new URL(route.request().url());return u.origin===base?route.continue():route.abort()});
  const page=await context.newPage();
  for(const [name,path,headline] of [["home","/","Study for what"],["catalogue","/courses","What would you like to learn?"],["patho","/courses/advanced-pathophysiology","Advanced Pathophysiology"],["pharm","/courses/advanced-pharmacology","Advanced Pharmacology"],["signin","/app","Welcome back"]]){
   const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200,name);
   await page.locator("h1").filter({hasText:headline}).first().waitFor({timeout:15000});await page.evaluate(()=>document.fonts.ready);
   const checks=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,scale:window.visualViewport?.scale,heading:getComputedStyle(document.querySelector("h1")).fontSize,headingFont:getComputedStyle(document.querySelector("h1")).fontFamily,bodyFont:getComputedStyle(document.querySelector("body")).fontFamily,loadedFonts:[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family),ink:getComputedStyle(document.querySelector("h1")).color,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute("src"))}));
   assert.ok(checks.scroll<=checks.width+1,name+" horizontal overflow at "+width+": "+JSON.stringify(checks));assert.equal(checks.width,width,name+" viewport width");
   assert.ok(parseFloat(checks.heading)>=30,name+" tiny heading");assert.ok(checks.headingFont.includes("Newsreader Variable")&&checks.loadedFonts.some(f=>f.includes("Newsreader Variable")),name+" editorial font missing");assert.ok(checks.loadedFonts.some(f=>f.includes("Instrument Sans Variable")),name+" interface font missing");assert.equal(checks.ink,"rgb(21, 38, 59)",name+" brand ink");assert.deepEqual(checks.broken,[],name+" broken image");
   if(name==="patho")assert.equal(await page.locator(".sch-course-formats li").count(),8);
   if(name==="signin"){assert.ok(await page.getByLabel("Access code").isVisible());assert.ok(await page.getByRole("button",{name:"Sign in",exact:true}).isVisible());const box=await page.getByLabel("Access code").boundingBox();assert.ok(box.height>=44);if(width<=390)assert.ok(box.width>=width-80&&box.y<550,"Sign in form too narrow or too low");}
   if(name==="home"){assert.equal(await page.locator(".sch-institutions-rail li").count(),12);assert.equal(await page.locator('[data-institution="gcu"]').count(),1);assert.equal(await page.locator(".sch-institution-status").filter({hasText:"Coverage in development"}).count(),12);await page.getByRole("button",{name:"Next universities"}).click();await page.waitForFunction(()=>document.querySelector(".sch-institutions-rail").scrollLeft>0);await page.getByRole("button",{name:"Previous universities"}).click();const decoded=await page.evaluate(async()=>Promise.all(["pathophysiology","pharmacology","learning"].map(async name=>{const im=new Image();im.src="/almanac-art/editorial-"+name+".jpg";await im.decode();return [im.naturalWidth,im.naturalHeight]})));assert.deepEqual(decoded,[[480,360],[480,360],[480,360]],"Editorial artwork must decode");assert.equal(await page.locator(".sch-gallery-art").count(),11);
const railArt=await page.locator(".sch-gallery-card").evaluateAll(nodes=>nodes.map(n=>[n.getAttribute("data-course"),n.querySelector("img")?.getAttribute("src")]));
assert.deepEqual(Object.fromEntries(railArt),Object.fromEntries(Object.entries(courseArt).map(([id,art])=>[id,art.src])));
const allDecoded=await page.evaluate(async urls=>Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight]})),Object.values(courseArt).map(x=>x.src));
assert.ok(allDecoded.every(([w,h])=>w===480&&h===360),"All course artwork must decode at 4:3");assert.equal(await page.locator(".sch-gallery-card").first().evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(233, 237, 255)");assert.equal(await page.locator(".sch-gallery-card").count(),11);assert.equal(await page.locator(".sch-course-state").filter({hasText:"Planned · not yet available"}).count(),9);assert.equal(await page.locator(".sch-testimonial").count(),0);assert.ok(await page.getByRole("heading",{name:"Learner voices."}).isVisible());const dims=await page.locator(".sch-gallery-card").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));assert.ok(dims.every(d=>Math.abs(d.w-dims[0].w)<1&&Math.abs(d.h-dims[0].h)<1),"Unequal course cards");assert.equal(await page.locator(".sch-gallery").getAttribute("data-autoplay"),"false");assert.equal(await page.locator(".sch-institutions").getAttribute("data-autoplay"),"false");assert.ok(await page.getByRole("heading",{name:"Start your exam prep."}).isVisible());assert.equal(await page.locator('[data-course="advanced-pathophysiology"] a.sch-course-gallery-link').getAttribute("href"),"/courses/advanced-pathophysiology");assert.equal(await page.locator('[data-course="advanced-pharmacology"] a.sch-course-gallery-link').getAttribute("href"),"/courses/advanced-pharmacology");await page.getByRole("button",{name:"Next course"}).click();await page.waitForFunction(()=>document.querySelector(".sch-gallery-meta")?.textContent?.includes("02 / 11"));await page.getByRole("button",{name:"Previous course"}).click();if(width>850){const next=page.getByRole("button",{name:"Next scene"});await next.click();assert.ok(await page.getByText("02 / Pharmacology",{exact:true}).isVisible());await page.getByRole("button",{name:"Previous scene"}).click();}await page.getByRole("searchbox",{name:"Search courses or subjects"}).fill("pharmacology");await Promise.all([page.waitForURL("**/courses?q=pharmacology"),page.getByRole("button",{name:"Search",exact:true}).click()]);assert.equal(await page.locator("#catalog-search").inputValue(),"pharmacology");assert.equal(await page.getByRole("heading",{name:"Advanced Pathophysiology",exact:true}).count(),0);await page.goto(base,{waitUntil:"domcontentloaded"});await page.evaluate(()=>document.fonts.ready);}
   await page.screenshot({path:"visual-evidence/"+name+"-"+width+".png",fullPage:true});console.log(name,width,JSON.stringify(checks));
  }
  await context.close();
 }

 // Check the exact same artwork is used on all eleven course details and the catalogue.
 const artContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
 await artContext.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const artPage=await artContext.newPage();
 await artPage.goto(base+"/courses",{waitUntil:"domcontentloaded"});
 for(const [id,art] of Object.entries(courseArt))assert.equal(await artPage.locator('[data-course-art="'+id+'"]').getAttribute("src"),art.src,id+" catalogue art");
 for(const [id,art] of Object.entries(courseArt)){const response=await artPage.goto(base+"/courses/"+id,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200,id);const img=artPage.locator('[data-course-art="'+id+'"]');assert.equal(await img.getAttribute("src"),art.src,id+" detail art");await img.evaluate(e=>e.decode());await artPage.screenshot({path:"visual-evidence/course-"+id+"-390.png",fullPage:true});}
 await artContext.close();
 // Actual default-motion regression: both rails advance in view without user input,
 // then honor explicit pause. Keep separate from reduced-motion viewport checks.
 const autoContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"no-preference"});
 await autoContext.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const autoPage=await autoContext.newPage();
 for(const [region,rail,pause,play] of [
  [".sch-gallery",".sch-gallery-rail","Pause course gallery","Play course gallery"],
  [".sch-institutions",".sch-institutions-rail","Pause university strip","Play university strip"]
 ]){
  await autoPage.goto(base,{waitUntil:"domcontentloaded"});
  await autoPage.locator(rail).scrollIntoViewIfNeeded();
  await autoPage.mouse.move(0,0);
  await autoPage.waitForFunction(sel=>document.querySelector(sel)?.getAttribute("data-autoplay")==="true",region);
  await autoPage.waitForFunction(sel=>document.querySelector(sel).scrollLeft>30,rail,{timeout:12000});
  await autoPage.getByRole("button",{name:pause}).click();
  assert.ok(await autoPage.getByRole("button",{name:play}).isVisible());
  await autoPage.waitForTimeout(900);
  const pos=await autoPage.locator(rail).evaluate(e=>e.scrollLeft);
  await autoPage.waitForTimeout(5000);
  assert.ok(Math.abs(await autoPage.locator(rail).evaluate(e=>e.scrollLeft)-pos)<2,"Pause failed "+region);
 }
 await autoContext.close();
 console.log("Both rails autoplay and honor explicit pause.");
 console.log("Mobile/desktop browser smoke checks completed. Screenshot review is a separate acceptance step.");
}finally{await browser?.close();child.kill("SIGTERM");}
