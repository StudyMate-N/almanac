"use client";
import { useEffect, useState } from "react";
const scenes=[
 {title:"Understand the mechanisms",caption:"01 / Pathophysiology",image:"/almanac-art/editorial-pathophysiology.jpg",alt:"Editorial illustration for pathophysiology."},
 {title:"Connect knowledge to practice",caption:"02 / Pharmacology",image:"/almanac-art/editorial-pharmacology.jpg",alt:"Editorial illustration for pharmacology."},
 {title:"Make learning your own",caption:"03 / A personal study journey",image:"/almanac-art/editorial-learning.jpg",alt:"Editorial illustration for a personal learning collection."},
] as const;
export function LivingVisual(){
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const [hover,setHover]=useState(false);
 const [focused,setFocused]=useState(false);
 const [hidden,setHidden]=useState(true);
 const [reduced,setReduced]=useState(true);
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>setReduced(media.matches);
  const visibility=()=>setHidden(document.hidden);
  sync();visibility();
  media.addEventListener("change",sync);document.addEventListener("visibilitychange",visibility);
  return ()=>{media.removeEventListener("change",sync);document.removeEventListener("visibilitychange",visibility)};
 },[]);
 useEffect(()=>{
  if(paused||hover||focused||hidden||reduced)return;
  const timer=window.setInterval(()=>setIndex(i=>(i+1)%scenes.length),7000);
  return ()=>window.clearInterval(timer);
 },[paused,hover,focused,hidden,reduced,index]);
 const current=scenes[index];
 const move=(delta:number)=>{setPaused(true);setIndex(i=>(i+delta+scenes.length)%scenes.length)};
 return <section className="sch-visual" aria-label="Learning visual narrative" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
  <div className="sch-aperture"><img key={current.image} src={current.image} alt={current.alt} width={480} height={360} className="sch-scene" fetchPriority={index===0?"high":"auto"}/></div>
  <div className="sch-visual-foot"><div><p className="sch-figure-label"><span aria-hidden="true"/>{current.caption}</p><p className="sch-caption">{current.title}</p></div>
  <div className="sch-motion-controls" role="group" aria-label="Visual scene controls">
   <button type="button" aria-label="Previous scene" onClick={()=>move(-1)}>‹</button>
   {!reduced&&<button type="button" aria-label={paused?"Play visual rotation":"Pause visual rotation"} onClick={()=>setPaused(p=>!p)}>{paused?"Play":"Pause"}</button>}
   <button type="button" aria-label="Next scene" onClick={()=>move(1)}>›</button>
  </div></div>
  <p className="sr-only">Three illustrative scenes. Course availability is described in the catalogue.</p>
 </section>
}
