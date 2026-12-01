"use client";
import { useEffect, useRef, useState } from "react";

const cards = [
 {id:"guide",title:"Understand",format:"Study guides",description:"Start with a clear explanation.",tone:"blue"},
 {id:"recall",title:"Remember",format:"Recall cards",description:"Bring the key idea back to mind.",tone:"butter"},
 {id:"practice",title:"Apply",format:"Practice sets",description:"Test your reasoning.",tone:"blue"},
 {id:"audio",title:"Listen",format:"Audio lessons",description:"Revisit an explanation at your pace.",tone:"peach"},
 {id:"video",title:"Watch",format:"Video lessons",description:"Follow a visual explanation.",tone:"ivory"},
 {id:"map",title:"Connect",format:"Concept maps",description:"See how the ideas relate.",tone:"butter"},
 {id:"slides",title:"Review",format:"Study slides",description:"Move through the essentials.",tone:"blue"},
 {id:"summary",title:"See the whole",format:"Visual summaries",description:"Bring the main ideas together.",tone:"ivory"},
] as const;

function Miniature({kind}:{kind:typeof cards[number]["id"]}){
 switch(kind){
 case "guide": return <div className="sch-mini-sheet"><span>STUDY GUIDE / 01</span><strong>Understanding a mechanism</strong><div className="sch-mini-rule"/><p>What happens?<br/>Why does it happen?</p><div className="sch-mini-lines"><i/><i/><i/></div><small>Explanation · Key concepts</small></div>;
 case "recall": return <div className="sch-mini-stack"><div className="sch-mini-sheet"><span>RECALL / PROMPT</span><strong>Can you explain the relationship?</strong><div className="sch-mini-rule"/><small>Recall before reviewing.</small></div><div className="sch-mini-recall-back"><span>REVIEW</span><b>Revisit what needs attention</b></div></div>;
 case "practice": return <div className="sch-mini-sheet"><span>APPLICATION / PRACTICE</span><strong>Which explanation fits the case?</strong><div className="sch-mini-option">○ &nbsp; Compare the evidence</div><div className="sch-mini-option">○ &nbsp; Consider the mechanism</div><small>Answer · Rationale · Review</small></div>;
 case "audio": return <div className="sch-mini-sheet"><span>AUDIO / LESSON</span><strong>Listen to the explanation</strong><div className="sch-mini-wave" aria-hidden="true">{[12,28,18,34,52,23,38,14,48,31,58,22,34,16,42,26,12].map((h,i)=><i key={i} style={{height:h}}/>)}</div><small>Chapter · Transcript</small></div>;
 case "video": return <div className="sch-mini-sheet sch-mini-video"><span>VISUAL / LESSON</span><div className="sch-mini-screen" aria-hidden="true"><i/><i/><i/></div><strong>Follow the explanation</strong><small>Segments · Captions</small></div>;
 case "map": return <div className="sch-mini-sheet"><span>CONCEPT / MAP</span><strong>Trace the relationships</strong><div className="sch-mini-map"><b>Core idea</b><span aria-hidden="true">↓</span><div><b>Cause</b><b>Effect</b></div></div><small>Connections · Relationships</small></div>;
 case "slides": return <div className="sch-mini-sheet"><span>SLIDES / 01</span><strong>One idea at a time</strong><div className="sch-mini-slide"><i/><div><i/><i/><i/></div></div><small>Key idea · Illustration</small></div>;
 case "summary": return <div className="sch-mini-sheet"><span>VISUAL / SUMMARY</span><strong>The bigger picture</strong><div className="sch-mini-summary"><b>01</b><i/><b>02</b><i/><b>03</b></div><small>Review · Connect · Remember</small></div>;
 }
}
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
  <div className="sch-wrap sch-gallery-head"><div><p className="sch-kicker">The learning experience</p><h2 id="gallery-title">One idea. Many ways in.</h2><p className="sch-note">Illustrated format previews · not live course resources.</p></div>
  <div className="sch-gallery-controls" role="group" aria-label="Study experience gallery controls"><button type="button" aria-label="Previous learning format" disabled={active===0} onClick={()=>go(active-1,true)}>←</button>{!reduced&&<button type="button" aria-label={paused?"Play format gallery":"Pause format gallery"} onClick={()=>setPaused(p=>!p)}>{paused?"Play":"Pause"}</button>}<button type="button" aria-label="Next learning format" disabled={active===cards.length-1} onClick={()=>go(active+1,true)}>→</button></div></div>
  <ul ref={rail} className="sch-gallery-rail" aria-label="Eight learning formats" onPointerDown={()=>setPaused(true)} onScroll={()=>{const list=rail.current;if(!list)return;const first=list.children[0] as HTMLElement;let best=0,d=Infinity;Array.from(list.children).forEach((el,i)=>{const delta=Math.abs((el as HTMLElement).offsetLeft-first.offsetLeft-list.scrollLeft);if(delta<d){best=i;d=delta}});setActive(best)}}>
  {cards.map((card,i)=><li className={"sch-gallery-card sch-gallery-"+card.tone} key={card.id}><div className="sch-gallery-card-head"><span>{String(i+1).padStart(2,"0")} / {card.format}</span><h3>{card.title}</h3></div><Miniature kind={card.id}/><p>{card.description}</p></li>)}
  </ul>
  <div className="sch-wrap sch-gallery-meta"><span>{String(active+1).padStart(2,"0")} / 08</span><span>Swipe or use the arrows to explore</span></div>
 </section>;
}
