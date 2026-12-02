import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
const editorialAssets=[["pathophysiology",196306,4015230259],["pharmacology",218145,2102607178],["learning",195032,1730180970]];
for(const [name,length,hash] of editorialAssets){const bytes=await readFile(new URL("../public/almanac-art/editorial-"+name+".jpg",import.meta.url));let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619)>>>0;assert.equal(bytes.length,length,name+" byte length");assert.equal(h,hash,name+" transferred bytes");}
console.log("All three Living Knowledge artwork checksums passed.");
const institutions=JSON.parse(await readFile(new URL("../src/lib/platform/institution-targets.json",import.meta.url),"utf8")).institutions;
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
 assert.ok(ready,"Local preview failed to start");await mkdir("visual-evidence",{recursive:true});browser=await chromium.launch({headless:true,executablePath:process.env.ALMANAC_CHROMIUM_PATH});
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
   assert.ok(parseFloat(checks.heading)>=30,name+" tiny heading");assert.ok(checks.headingFont.includes("Newsreader Variable")&&checks.loadedFonts.some(f=>f.includes("Newsreader Variable")),name+" editorial font missing");assert.ok(checks.loadedFonts.some(f=>f.includes("Instrument Sans Variable")),name+" interface font missing");assert.equal(checks.ink,name==="patho"||name==="pharm"?"rgb(37, 62, 51)":"rgb(21, 38, 59)",name+" brand ink");assert.deepEqual(checks.broken,[],name+" broken image");
   if(name==="patho")assert.equal(await page.locator(".sch-course-formats li").count(),8);
   if(name==="signin"){assert.ok(await page.getByLabel("Access code").isVisible());assert.ok(await page.getByRole("button",{name:"Sign in",exact:true}).isVisible());const box=await page.getByLabel("Access code").boundingBox();assert.ok(box.height>=44);if(width<=390)assert.ok(box.width>=width-80&&box.y<550,"Sign in form too narrow or too low");}
   if(name==="home"){
    // The search belongs to the hero, not a detached navigation strip.
    assert.equal(await page.locator(".sch-hero-copy [role=search]").count(),1);
    assert.equal(await page.locator(".sch-search-row").count(),0);
    assert.ok(await page.getByRole("link",{name:"Explore all study plans"}).isVisible());
    assert.ok(await page.getByRole("link",{name:"View all courses"}).isVisible());
    assert.equal(await page.locator(".sch-formats strong").count(),8);
    assert.equal(await page.locator(".sch-formats small").count(),8);
    assert.equal(await page.locator(".sch-library").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(243, 240, 233)");
    if(width<=390){const search=await page.getByRole("searchbox",{name:"Search courses or subjects"}).boundingBox();assert.ok(search&&search.y+search.height<=844,"Mobile hero search must remain visible");}
    await checkDiscovery(page, width);
    await page.getByRole("button",{name:"Next universities"}).click();
    await page.waitForFunction(()=>document.querySelector(".sch-institutions-rail").scrollLeft>0);
    await page.getByRole("button",{name:"Previous universities"}).click();
    const decoded=await page.evaluate(async()=>Promise.all(["pathophysiology","pharmacology","learning"].map(async name=>{const im=new Image();im.src="/almanac-art/editorial-"+name+".jpg";await im.decode();return [im.naturalWidth,im.naturalHeight]})));
    assert.deepEqual(decoded,[[480,360],[480,360],[480,360]],"Editorial artwork must decode");
    assert.equal(await page.locator(".sch-testimonial").count(),0);
    assert.ok(await page.getByRole("heading",{name:"Learner voices."}).isVisible());
    await page.getByRole("button",{name:"Next course"}).click();
    await page.waitForFunction(()=>document.querySelector(".sch-gallery-meta")?.textContent?.includes("02 / 11"));
    await page.getByRole("button",{name:"Previous course"}).click();
    if(width>850){
     await page.getByRole("button",{name:"Next scene"}).click();
     assert.ok(await page.getByText("02 / Pharmacology",{exact:true}).isVisible());
     await page.getByRole("button",{name:"Previous scene"}).click();
    }
    await page.getByRole("searchbox",{name:"Search courses or subjects"}).fill("pharmacology");
    await Promise.all([page.waitForURL("**/courses?q=pharmacology"),page.getByRole("button",{name:"Search",exact:true}).click()]);
    assert.equal(await page.locator("#catalog-search").inputValue(),"pharmacology");
    assert.equal(await page.getByRole("heading",{name:"Advanced Pathophysiology",exact:true}).count(),0);
    await page.goto(base,{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>document.fonts.ready);
   }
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
 // Capture the discovery sections at rest, with the default motion controls visible.
 for(const width of [390,768,1280,1440,1918]){
  const context=await browser.newContext({viewport:{width,height:1000},deviceScaleFactor:1,
   isMobile:width<600,hasTouch:width<600,reducedMotion:"no-preference"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  const page=await context.newPage();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+1000));
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await page.evaluate(()=>document.fonts.ready);
  await checkDiscovery(page,width,{reduced:false});
  if(width!==1280){
   const clip=await page.evaluate(()=>{
    const first=document.querySelector(".sch-gallery").getBoundingClientRect();
    const last=document.querySelector(".sch-institutions").getBoundingClientRect();
    window.scrollTo(0,Math.floor(first.top+scrollY));
    return {x:0,y:0,width:document.documentElement.clientWidth,height:Math.min(innerHeight,Math.ceil(last.bottom-first.top+1))};
   });
   await page.screenshot({path:"visual-evidence/discovery-"+width+".png",clip});
  }
  if(width===1440){
   const strip=page.locator(".sch-institutions");
   const rail=strip.locator(".sch-institutions-rail");
   await strip.screenshot({path:"visual-evidence/university-logos-first.png"});
   await rail.evaluate(el=>el.scrollLeft=el.children[6].offsetLeft-el.children[0].offsetLeft);
   await strip.screenshot({path:"visual-evidence/university-logos-last.png"});
  }
  await context.close();
 }

 const autoContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"no-preference"});
 await autoContext.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 await checkPlayback(await autoContext.newPage());
 await autoContext.close();
 console.log("Browser checks passed for automatic motion, wrapping, pause/resume, reduced motion, logo rendering and responsive card geometry.");
}finally{await browser?.close();child.kill("SIGTERM");}

async function checkDiscovery(page,width,{reduced=true}={}){
 const courses=page.locator(".sch-gallery-rail [data-course]");
 const logos=page.locator(".sch-institutions-rail [data-institution] img");
 const renderedLogos=await logos.evaluateAll(async images=>Promise.all(images.map(async image=>{
  await image.decode();
  const {width,height}=image.getBoundingClientRect();
  return {id:image.closest("li").dataset.institution,name:image.alt,source:image.getAttribute("src"),
   width,height,ratio:image.naturalWidth/image.naturalHeight};
 })));
 assert.deepEqual(renderedLogos.map(({id,name})=>[id,name]).sort(),institutions.map(({id,name})=>[id,name]).sort());
 assert.equal(new Set(renderedLogos.map(logo=>logo.source)).size,institutions.length);
 assert.ok(renderedLogos.every(logo=>logo.source.startsWith("/almanac-art/institutions/")&&logo.width>=70&&logo.height>=19&&logo.height<=54
  &&Math.abs((logo.width/logo.height)/logo.ratio-1)<0.025),"A university mark is missing, distorted or mis-sized");
 assert.match(await page.locator(".sch-institutions .sch-note").innerText(),/no institutional affiliation or endorsement/);
 assert.equal(await courses.count(),11);
 assert.equal(await courses.locator(".sch-course-state").filter({hasText:"Planned · not yet available"}).count(),9);
 assert.deepEqual(await courses.evaluateAll(cards=>Object.fromEntries(cards.map(card=>[card.dataset.course,card.querySelector("img").getAttribute("src")]))),
  Object.fromEntries(Object.entries(courseArt).map(([id,art])=>[id,art.src])));
 const decoded=await page.evaluate(async urls=>Promise.all(urls.map(async src=>{const image=new Image();image.src=src;await image.decode();return [image.naturalWidth,image.naturalHeight]})),
  Object.values(courseArt).map(art=>art.src));
 assert.ok(decoded.every(([w,h])=>w===480&&h===360),"Course artwork must decode at 4:3");
 assert.equal(await courses.first().evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(233, 237, 255)");
 const geometry=await courses.evaluateAll(cards=>{
  const rail=cards[0].parentElement.getBoundingClientRect();
  const bounds=cards.map(el=>el.getBoundingClientRect());
  const art=cards.map(el=>el.querySelector("img").getBoundingClientRect());
  return {
   width:bounds[0].width,height:bounds[0].height,gap:bounds[1].left-bounds[0].right,
   complete:bounds.filter(box=>box.left>=rail.left-1&&box.right<=rail.right+1).length,
   equal:bounds.every(box=>Math.abs(box.width-bounds[0].width)<1&&Math.abs(box.height-bounds[0].height)<1),
   art:art.every(box=>Math.abs(box.width/box.height-1.6)<0.02),
   contentFits:cards.every((el,i)=>el.lastElementChild.getBoundingClientRect().bottom<=bounds[i].bottom-6),
  };
 });
 assert.ok(geometry.equal&&geometry.art&&geometry.contentFits,`Invalid card geometry at ${width}: ${JSON.stringify(geometry)}`);
 const complete=width>=1200?4:width>=900?3:width>=600?2:1;
 assert.equal(geometry.complete,complete,`Complete cards at ${width}px`);
 if(width>=1200){
  assert.ok(geometry.width>=280&&geometry.width<=310&&geometry.height>=360&&geometry.height<=410);
  assert.ok(geometry.gap>=24&&geometry.gap<=26);
 }
 assert.equal(await page.locator('.sch-gallery [aria-hidden="true"] a:not([tabindex="-1"])').count(),0);
 for(const id of ["advanced-pathophysiology","advanced-pharmacology"]){
  assert.equal(await page.locator(`[data-course="${id}"] .sch-course-gallery-link`).getAttribute("href"),`/courses/${id}`);
 }
 if(reduced){
  assert.equal(await page.locator(".sch-gallery").getAttribute("data-autoplay"),"false");
  assert.equal(await page.locator(".sch-institutions").getAttribute("data-autoplay"),"false");
  assert.ok(await page.getByRole("button",{name:"Pause course gallery"}).isHidden());
  assert.ok(await page.getByRole("button",{name:"Pause university strip"}).isHidden());
 }
 console.log("Discovery",width,JSON.stringify(geometry));
}

async function checkPlayback(page){
 await page.goto(base,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector(".sch-gallery").dataset.autoplay==="true"
  &&document.querySelector(".sch-institutions").dataset.autoplay==="true");
 const started=Date.now();
 const course=page.locator(".sch-gallery-rail");
 const university=page.locator(".sch-institutions-rail");
 const position=locator=>locator.evaluate(element=>element.scrollLeft);
 const samples=[];
 for(let i=0;i<5;i++){
  samples.push(await position(university));
  await page.waitForTimeout(170);
 }
 assert.ok(samples.slice(1).every((value,index)=>value-samples[index]>=4&&value-samples[index]<=12),
  `University logos must move continuously on load: ${samples}`);
 assert.equal(await position(course),0);
 await page.waitForFunction(()=>document.querySelector(".sch-gallery-rail").scrollLeft>15,undefined,{timeout:6000});
 const elapsed=Date.now()-started;
 assert.ok(elapsed>=3450&&elapsed<=4900,`First course advance took ${elapsed} ms`);
 console.log("Autoplay",JSON.stringify({elapsed,logoPositions:samples}));

 for(const [rail,name] of [[course,"course gallery"],[university,"university strip"]]){
  await page.getByRole("button",{name:"Pause "+name}).click();
  await page.getByRole("button",{name:"Play "+name}).waitFor();
  await page.waitForTimeout(600);
  const settled=await position(rail);
  await page.waitForTimeout(name==="course gallery"?4100:650);
  assert.equal(await position(rail),settled,"Pause failed for "+name);
 }

 // The last course moves forward into the repeated first card before settling at the real first card.
 const courseCycle=await course.evaluate(el=>{
  const first=el.children[0].getBoundingClientRect().left;
  el.scrollLeft=el.children[10].getBoundingClientRect().left-first;
  return el.children[11].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
 });
 await page.getByRole("button",{name:"Play course gallery"}).click();
 await page.waitForFunction(cycle=>document.querySelector(".sch-gallery-rail").scrollLeft>cycle-130,courseCycle);
 await page.waitForFunction(()=>document.querySelector(".sch-gallery-rail").scrollLeft<2);
 await page.getByRole("button",{name:"Pause course gallery"}).click();
 // Continuous playback advances through the logo seam by the same distance as any other frame.
 const logoCycle=await university.evaluate(el=>{
  const cycle=el.children[12].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
  el.scrollLeft=cycle-20;
  return cycle;
 });
 await page.getByRole("button",{name:"Play university strip"}).click();
 const logoSamples=await university.evaluate(async el=>{
  const values=[];
  const start=performance.now();
  while(performance.now()-start<750){
   values.push(el.scrollLeft);
   await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  return values;
 });
 assert.ok(logoSamples.some(position=>position>logoCycle-21)&&logoSamples.at(-1)<30,"The logo strip must wrap in place");
 assert.ok(logoSamples.slice(1).every((value,index)=>{
  const advance=(value-logoSamples[index]+logoCycle)%logoCycle;
  return advance<=5;
 }),"The logo strip must continue through the seam without a visible jump");
 await university.focus();
 await page.waitForFunction(()=>document.querySelector(".sch-institutions").dataset.autoplay==="false");
 const focused=await position(university);
 await page.waitForTimeout(300);
 assert.equal(await position(university),focused,"Keyboard focus should pause the logo strip");
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.waitForFunction(()=>document.querySelector(".sch-institutions").dataset.autoplay==="false");
 assert.ok(await page.getByRole("button",{name:"Pause university strip"}).isHidden());
}
