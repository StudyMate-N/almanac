"use client";
import Link from "next/link";
import { nursingRoadmap } from "@/content/nursing-roadmap";
import { useAutoRail } from "./use-auto-rail";
const prepared=[
 {id:"advanced-pathophysiology",title:"Advanced Pathophysiology",category:"Nursing · Graduate",image:"/almanac-art/editorial-pathophysiology.jpg",description:"Understand disease mechanisms and connect them to clinical reasoning.",tone:"blue",planned:false},
 {id:"advanced-pharmacology",title:"Advanced Pharmacology",category:"Nursing · Graduate",image:"/almanac-art/editorial-pharmacology.jpg",description:"Connect drug mechanisms, therapeutic decisions and medication safety.",tone:"butter",planned:false},
];
const cards=[...prepared,...nursingRoadmap.map((c,i)=>({id:c.id,title:c.title,category:c.category,description:c.blurb,image:c.id.includes("pathophysiology")?"/almanac-art/editorial-pathophysiology.jpg":c.id.includes("pharmacology")?"/almanac-art/editorial-pharmacology.jpg":"/almanac-art/editorial-learning.jpg",tone:["ivory","peach","blue","butter"][i%4],planned:true}))];
export function StudyExperienceGallery(){
 const a=useAutoRail(4500);
 return <section className="sch-gallery" aria-labelledby="gallery-title" data-autoplay={a.running} onMouseEnter={()=>a.setHovered(true)} onMouseLeave={()=>a.setHovered(false)} onFocusCapture={()=>a.setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))a.setFocused(false)}}>
  <div className="sch-wrap sch-gallery-head"><div><p className="sch-kicker">Your next exam</p><h2 id="gallery-title">Start your exam prep.</h2><p className="sch-note">Explore nursing subjects, including upcoming courses.</p></div>
  <div className="sch-gallery-controls" role="group" aria-label="Exam prep gallery controls"><button type="button" aria-label="Previous course" disabled={a.atStart} onClick={()=>a.go(a.active-1,true)}>←</button>{!a.reduced&&<button type="button" aria-label={a.paused?"Play course gallery":"Pause course gallery"} onClick={()=>a.setPaused(p=>!p)}>{a.paused?"Play":"Pause"}</button>}<button type="button" aria-label="Next course" disabled={a.atEnd} onClick={()=>a.go(a.active+1,true)}>→</button></div></div>
  <ul ref={a.rail} className="sch-gallery-rail" aria-label="Exam preparation courses" onPointerDown={()=>a.setPaused(true)} onScroll={a.sync}>
  {cards.map((c,i)=><li className={"sch-gallery-card sch-gallery-"+c.tone} key={c.id} data-course={c.id}><div className="sch-gallery-card-head"><span>{c.category}</span><h3>{c.title}</h3></div><Link href={"/courses/"+c.id} className="sch-course-gallery-image" aria-label={"Explore "+c.title}><img className="sch-gallery-art" src={c.image} width={480} height={360} alt="" loading={i<2?"eager":"lazy"}/></Link><p>{c.description}</p><span className="sch-course-state">{c.planned?"Planned · not yet available":"Prepared subject · access subject to review"}</span><Link className="sch-course-gallery-link" href={"/courses/"+c.id}>{c.planned?"View planned course":"Explore course"} <span aria-hidden="true">→</span></Link></li>)}
  </ul>
  <div className="sch-wrap sch-gallery-meta"><span>{String(a.active+1).padStart(2,"0")} / {String(cards.length).padStart(2,"0")}</span><span>Swipe or use the arrows to explore</span></div>
 </section>;
}
