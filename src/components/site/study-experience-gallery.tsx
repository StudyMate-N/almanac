"use client";
import { useEffect, useRef, useState } from "react";

import Link from "next/link";

// Only prepared nursing subjects in the current catalogue are featured.
// Other courses can join once their catalogue and review records are ready.
const cards = [
 {id:"advanced-pathophysiology",title:"Advanced Pathophysiology",image:"/almanac-art/editorial-pathophysiology.jpg",description:"Understand disease mechanisms and connect them to clinical reasoning.",tone:"blue"},
 {id:"advanced-pharmacology",title:"Advanced Pharmacology",image:"/almanac-art/editorial-pharmacology.jpg",description:"Connect drug mechanisms, therapeutic decisions and medication safety.",tone:"butter"},
] as const;

export function StudyExperienceGallery(){
 const rail=useRef<HTMLUListElement>(null);
 const region=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(true);
 const [visible,setVisible]=useState(false);
 const [focused,setFocused]=useState(false);
 const [hovered,setHovered]=useState(false);
 const [hidden,setHidden]=useState(true);
 const direction=useRef(1);
 useEffect(()=>{
  const m=matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>setReduced(m.matches); const vis=()=>setHidden(document.hidden);
  sync();vis();m.addEventListener("change",sync);document.addEventListener("visibilitychange",vis);
  const obs=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.3});
  if(region.current)obs.observe(region.current);
  return()=>{m.removeEventListener("change",sync);document.removeEventListener("visibilitychange",vis);obs.disconnect()};
 },[]);
 function go(i:number,manual=false){
  const list=rail.current;if(!list)return;
  if(manual)setPaused(true);
  const idx=Math.max(0,Math.min(cards.length-1,i));
  const target=list.children[idx] as HTMLElement;
  const first=list.children[0] as HTMLElement;
  list.scrollTo({left:target.offsetLeft-first.offsetLeft,behavior:reduced?"instant":"smooth"});
  setActive(idx);
 }
 useEffect(()=>{
  if(paused||reduced||!visible||focused||hovered||hidden)return;
  const timer=window.setTimeout(()=>{
   if(active===cards.length-1)direction.current=-1;
   if(active===0)direction.current=1;
   go(active+direction.current);
  },7000);
  return()=>clearTimeout(timer);
 // All reactive dependencies of go are captured here.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[active,paused,reduced,visible,focused,hovered,hidden]);
 return <section ref={region} className="sch-gallery" aria-labelledby="gallery-title" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
  <div className="sch-wrap sch-gallery-head"><div><p className="sch-kicker">Your next exam</p><h2 id="gallery-title">Start your exam prep.</h2><p className="sch-note">Explore the prepared nursing subjects. Existing learners retain access.</p></div>
  <div className="sch-gallery-controls" role="group" aria-label="Exam prep gallery controls"><button type="button" aria-label="Previous course" disabled={active===0} onClick={()=>go(active-1,true)}>←</button>{!reduced&&<button type="button" aria-label={paused?"Play course gallery":"Pause course gallery"} onClick={()=>setPaused(p=>!p)}>{paused?"Play":"Pause"}</button>}<button type="button" aria-label="Next course" disabled={active===cards.length-1} onClick={()=>go(active+1,true)}>→</button></div></div>
  <ul ref={rail} className="sch-gallery-rail" aria-label="Exam preparation courses" onPointerDown={()=>setPaused(true)} onScroll={()=>{const list=rail.current;if(!list)return;const first=list.children[0] as HTMLElement;let best=0,d=Infinity;Array.from(list.children).forEach((el,i)=>{const delta=Math.abs((el as HTMLElement).offsetLeft-first.offsetLeft-list.scrollLeft);if(delta<d){best=i;d=delta}});setActive(best)}}>
  {cards.map(card=><li className={"sch-gallery-card sch-gallery-"+card.tone} key={card.id} data-course={card.id}><div className="sch-gallery-card-head"><span>Nursing / Graduate</span><h3>{card.title}</h3></div><Link href={"/courses/"+card.id} className="sch-course-gallery-image" aria-label={"Explore "+card.title}><img className="sch-gallery-art" src={card.image} width={480} height={360} alt="" loading="eager"/></Link><p>{card.description}</p><Link className="sch-course-gallery-link" href={"/courses/"+card.id}>Explore course <span aria-hidden="true">→</span></Link></li>)}
  </ul>
  <div className="sch-wrap sch-gallery-meta"><span>{String(active+1).padStart(2,"0")} / {String(cards.length).padStart(2,"0")}</span><span>Swipe or use the arrows to explore</span></div>
 </section>;
}
