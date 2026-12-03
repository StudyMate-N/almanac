"use client";

import {useMemo,useState} from "react";
import Link from "next/link";
import type {Course} from "@/content/types";
import { courseArtworkFor } from "@/content/course-artwork";

const categories=["All","Nursing","Everyday skills","Writing"] as const;
function CatalogCard({ course, current = false }: { course: Course; current?: boolean }) {
 const artwork = courseArtworkFor(course.id);
 return (
  <article className={`alm-card alm-card-hover alm-catalog-card ${current ? "alm-catalog-current" : ""}`}>
   {artwork && <div className="alm-course-media alm-catalog-media">
    <img data-course-art={course.id} src={artwork} width={480} height={360} alt="" loading="lazy"/>
   </div>}
   <div className="alm-card-pad alm-catalog-body">
    <p className="alm-eyebrow">{course.category}{!current && " · In development"}</p>
    <h3 className="alm-card-title">{course.title}</h3>
    <p className="alm-supporting text-ink-body">{course.blurb}</p>
    <Link href={`/courses/${course.id}`} className="alm-catalog-link text-violet-700">
     {current ? "Explore this course" : "Explore planned course"} <span aria-hidden="true">→</span>
    </Link>
   </div>
  </article>
 );
}

export function CourseCatalog({courses,initialQuery=""}:{courses:Course[];initialQuery?:string}) {
 const [query,setQuery]=useState(initialQuery);
 const [category,setCategory]=useState<string>("All");
 const shown=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return courses.filter(c=>(category==="All"||c.category.toLowerCase().includes(category.toLowerCase()))&&
   (!q||[c.title,c.category,c.blurb].join(" ").toLowerCase().includes(q)));
 },[courses,query,category]);
 const open=shown.filter(c=>c.status==="open");
 const requested=shown.filter(c=>c.status!=="open");
 return <>
  <div className="alm-card alm-card-pad mt-5">
   <label htmlFor="catalog-search" className="block text-[12px] font-bold text-ink-body">What are you studying?</label>
   <div className="relative mt-2">
    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true">⌕</span>
    <input id="catalog-search" type="search" value={query} onChange={e=>setQuery(e.target.value)}
     className="alm-form-field w-full border border-hairline bg-white py-2 pl-11 pr-4 text-[16px] outline-none focus:border-violet" placeholder="Search courses, subjects or resources…"/>
   </div>
   <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter courses">
    {categories.map(c=><button key={c} type="button" aria-pressed={category===c}
     onClick={()=>setCategory(c)}
     className={`min-h-11 rounded-full border px-4 py-1.5 text-[12px] font-bold ${category===c?"border-violet bg-violet text-white":"border-hairline bg-white text-ink-body hover:bg-lilac"}`}>{c}</button>)}
   </div>
  </div>
  {open.length>0&&<section className="mt-7" aria-labelledby="available">
   <div className="flex flex-wrap items-end justify-between gap-3">
    <div><p className="alm-eyebrow">Explore the curriculum</p><h2 id="available" className="alm-section-title mt-1">Current learning subjects</h2></div>
    <span className="alm-pill alm-pill-mint">For existing learners</span>
   </div>
   <div className="alm-catalog-grid alm-catalog-grid-current alm-grid-gap mt-4">
    {open.map(course => <CatalogCard key={course.id} course={course} current />)}
   </div>
  </section>}
  {requested.length>0&&<section className="mt-8" aria-labelledby="requestable">
   <p className="alm-eyebrow">Made for you</p><h2 id="requestable" className="alm-section-title mt-1">Subjects being considered</h2>
   <p className="mt-2 max-w-[640px] text-[14px] text-ink-body">These topics are part of our evolving learning catalog. New custom learning orders are temporarily paused while the experience is rebuilt.</p>
   <div className="alm-catalog-grid alm-grid-gap mt-4">
    {requested.map(course => <CatalogCard key={course.id} course={course} />)}
   </div>
  </section>}
  {shown.length===0&&<section role="status" className="alm-card alm-card-pad mt-6">
    <p className="alm-eyebrow">No results</p><h2 className="mt-2 text-[23px] font-bold">No courses match that search yet.</h2>
    <p className="mt-2 text-[14px] text-ink-body">You can explore current learning subjects while the guided experience is redesigned. New requests are paused.</p>
    <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={()=>{setQuery("");setCategory("All")}} className="alm-action alm-action-secondary">Clear filters</button>
    <Link href="/request" className="alm-action">Read product update →</Link></div>
  </section>}
  <section className="alm-plum-panel alm-card-pad mt-8 grid alm-grid-gap md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
   <div><p className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#CFC7FF]">A place to begin</p>
    <h2 className="mt-2 text-[25px] font-bold">Looking for something else?</h2>
    <p className="mt-2 max-w-[610px] text-[13.5px] text-white/80">Almanac is rebuilding how learners discover, study, practise and make progress. New orders are paused.</p>
   </div>
   <Link href="/request" className="alm-action alm-action-inverse">What is changing →</Link>
  </section>
 </>;
}
