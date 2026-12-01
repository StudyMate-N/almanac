"use client";
import { useRef, useState, useEffect } from "react";
import registry from "@/lib/platform/institution-targets.json";

const priority=["chamberlain","rasmussen","gcu","wgu","herzing","uta","usi","vanderbilt","arizona","johns-hopkins","wsu","walden"];
const schools=registry.institutions.slice().sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id));
export function InstitutionStrip(){
 const rail=useRef<HTMLUListElement>(null);
 const [atStart,setStart]=useState(true);
 const [atEnd,setEnd]=useState(false);
 function sync(){const el=rail.current;if(!el)return;setStart(el.scrollLeft<2);setEnd(el.scrollLeft+el.clientWidth>=el.scrollWidth-2);}
 useEffect(()=>{const el=rail.current;if(!el)return;const observer=new ResizeObserver(sync);observer.observe(el);sync();return()=>observer.disconnect();},[]);
 function move(direction:number){const el=rail.current;if(!el)return;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;el.scrollBy({left:direction*Math.max(160,Math.floor(el.clientWidth*.7)),behavior:reduced?"instant":"smooth"});}
 const hasApproved=schools.some(s=>s.approvedPackIds.length>0&&s.availability!=="research-only");
 return <section className="sch-institutions" aria-labelledby="institution-strip-title">
  <div className="sch-wrap sch-institutions-head"><div><p className="sch-kicker">Across nursing education</p><h2 id="institution-strip-title">{hasApproved?"Explore institutional coverage.":"Built for nursing students."}</h2><p>Curriculum mapping in development across {schools.length} universities. Independent learning support, not institutional affiliation.</p></div>
   <div className="sch-institutions-controls" role="group" aria-label="Browse universities"><button type="button" onClick={()=>move(-1)} disabled={atStart} aria-label="Previous universities">←</button><button type="button" onClick={()=>move(1)} disabled={atEnd} aria-label="Next universities">→</button></div>
  </div>
  <ul className="sch-institutions-rail" ref={rail} onScroll={sync} aria-label="University curriculum research targets" tabIndex={0}>
   {schools.map(s=><li key={s.id} data-institution={s.id}><span className="sch-institution-name">{s.name}</span><span className="sch-institution-status">{s.approvedPackIds.length>0&&s.availability!=="research-only"?"Explore reviewed coverage":"Coverage in development"}</span></li>)}
  </ul>
 </section>;
}
