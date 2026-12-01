"use client";
import registry from "@/lib/platform/institution-targets.json";
import { useAutoRail } from "./use-auto-rail";
import { institutionMarks } from "@/lib/platform/institution-marks";

const priority=["chamberlain","rasmussen","gcu","wgu","herzing","uta","usi","vanderbilt","arizona","johns-hopkins","wsu","walden"];
const schools=registry.institutions.slice().sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id));
export function InstitutionStrip(){
 const a=useAutoRail(3500);
 return <section className="sch-institutions" aria-labelledby="institution-strip-title" data-autoplay={a.running} onMouseEnter={()=>a.setHovered(true)} onMouseLeave={()=>a.setHovered(false)} onFocusCapture={()=>a.setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))a.setFocused(false)}}>
  <div className="sch-wrap sch-institutions-head"><div><p className="sch-kicker">Across nursing education</p><h2 id="institution-strip-title">Built for nursing students.</h2><p>Curriculum mapping in development across {schools.length} universities. Independent learning support; no institutional affiliation or endorsement.</p></div>
   <div className="sch-institutions-controls" role="group" aria-label="Browse universities"><button type="button" onClick={()=>a.go(a.active-1,true)} disabled={a.atStart} aria-label="Previous universities">←</button>{!a.reduced&&<button type="button" className="sch-strip-toggle" aria-label={a.paused?"Play university strip":"Pause university strip"} onClick={()=>a.setPaused(p=>!p)}>{a.paused?"Play":"Pause"}</button>}<button type="button" onClick={()=>a.go(a.active+1,true)} disabled={a.atEnd} aria-label="Next universities">→</button></div>
  </div>
  <ul className="sch-institutions-rail" ref={a.rail} onScroll={a.sync} onPointerDown={()=>a.setPaused(true)} aria-label="University curriculum research targets" tabIndex={0}>
   {schools.map(s=>{const mark=institutionMarks[s.id];return <li key={s.id} data-institution={s.id}><div className="sch-institution-mark">{mark?.permission==="approved"&&mark.localAsset&&mark.approvalReference?<img src={mark.localAsset} alt={s.name} width={200} height={72} loading="lazy"/>:<span className="sch-institution-name">{s.name}</span>}</div><span className="sch-institution-status">{s.approvedPackIds.length>0&&s.availability!=="research-only"?"Explore reviewed coverage":"Coverage in development"}</span></li>})}
  </ul>
 </section>;
}
