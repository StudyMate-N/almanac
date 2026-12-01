import Link from "next/link";
import {SiteHeader,SiteFooter} from "@/components/site/chrome";
import {ALMANAC_SUPPORT_EMAIL} from "@/lib/almanac-contact";
import {FORMAT_TINT} from "@/components/study-formats-view";
import {publicCourseFormats,publicSectionsInside} from "@/lib/format-data";
import type {FormatId} from "@/lib/study-formats";
import { FORMATS } from "@/lib/platform/preview-plan";
import { courseArtworkFor } from "@/content/course-artwork";

const TILE_CYCLE:FormatId[]=["read","watch","practise","remember","see","listen","rehearse"];
const plural=(n:number,one:string,many=`${one}s`)=>`${n} ${n===1?one:many}`;
const hours=(min:number)=>min<60?`about ${min} min`:`about ${Math.round(min/30)/2} h`;
const ID="advanced-pathophysiology";

const included=[
 ["Lessons","Short, clear explanations of the mechanisms behind disease."],
 ["Explained practice","Check understanding and review why each choice is correct."],
 ["Flashcards","Keep important relationships fresh as you progress."],
 ["Section assessments","Review each competency before moving forward."],
 ["Study planning","Organize your revision around your own course dates."],
 ["Exam preparation","Practise applying what you have learned under timed conditions."]
] as const;

export function PathoPage() {
 const sections=publicSectionsInside(ID);
 const formats=publicCourseFormats(ID);
 const prepared = (id:FormatId)=>formats.some(f=>f.format.id===id && f.status==="available");
 const families = [
  {id:"guide",legacy:"read",label:"Study guides",desc:"Read explanations of disease mechanisms."},
  {id:"audio",legacy:"listen",label:"Audio lessons",desc:"Listen to a focused explanation at your own pace."},
  {id:"video",legacy:"watch",label:"Video lessons",desc:"Watch concepts explained visually."},
  {id:"slides",legacy:null,label:"Study slides",desc:"Follow a structured sequence of key ideas."},
  {id:"concept-map",legacy:"see",label:"Concept maps",desc:"Explore relationships between concepts."},
  {id:"visual-summary",legacy:null,label:"Visual summaries",desc:"Review important ideas in a visual reference."},
  {id:"recall",legacy:"remember",label:"Recall cards",desc:"Retrieve key concepts from memory."},
  {id:"practice",legacy:"practise",label:"Practice sets",desc:"Apply your knowledge and review explanations."},
 ] as const;
 const familyRows=FORMATS.map(id=>families.find(f=>f.id===id)!);
 return <div className="alm-public min-h-screen">
  <SiteHeader/>
  <main>
   <section className="alm-gradient-hero">
    <div className="alm-wrap py-[var(--alm-page-top)]">
     <p className="text-[12px] text-ink-muted"><Link href="/courses" className="font-bold text-violet-700">Courses</Link> / Advanced Pathophysiology</p>
     <div className="sch-course-hero mt-4">
      <div>
       <div className="flex flex-wrap items-center gap-2"><span className="alm-pill alm-pill-mint">Prepared course · existing access</span><span className="alm-eyebrow">Nursing · Graduate</span></div>
       <h1 className="mt-4 max-w-[610px]">Advanced Pathophysiology</h1>
       <p className="mt-4 max-w-[530px] text-[15.5px] text-ink-body">Seven competencies, from homeostasis to every body system: how disease develops, shows up, complicates and varies.</p>
       <div className="mt-6 flex flex-wrap gap-2"><Link href="/app" className="alm-action">Open learner workspace →</Link><a href="#inside" className="alm-action alm-action-secondary">Explore the outline</a></div>
       <p className="sch-course-status mt-4 max-w-[510px] text-ink-muted">Existing approved learners retain course access. New learning orders are paused while the product is redesigned; materials remain subject to review.</p>
      </div>
      <figure className="sch-course-art"><img data-course-art="advanced-pathophysiology" src={courseArtworkFor("advanced-pathophysiology")} alt="Illustrative artwork for Advanced Pathophysiology" width={480} height={360}/><figcaption className="mt-2 text-xs text-ink-muted">Pathophysiology · Subject illustration</figcaption></figure>
     </div>
    </div>
   </section>
   <section id="formats" className="alm-section scroll-mt-6 border-b border-border bg-studio" aria-labelledby="formats-title">
    <div className="alm-wrap">
     <p className="alm-eyebrow">Ways to study this course</p>
     <h2 id="formats-title" className="alm-section-title mt-2">Every topic, several ways in.</h2>
     <p className="mt-3 max-w-[660px] text-[14px] text-text-body">Eight learning format families. Prepared materials still require individual review and learner access; a listed format is not a promise of available resources.</p>
     <ul className="sch-course-formats mt-6">
       {familyRows.map((f,i)=>{const legacy=f.legacy?formats.find(x=>x.format.id===f.legacy):undefined;return <li key={f.id}>
        <span className="sch-format-index">{String(i+1).padStart(2,"0")}</span>
        <div className="min-w-0"><h3>{f.label}</h3><p>{f.desc}</p></div>
        <span className="sch-format-status">{f.legacy&&prepared(f.legacy)?"Prepared · review required":legacy?.status==="in_production"?"In preparation":"Not verified"}</span>
       </li>})}
      </ul>
      <p className="mt-5 text-sm text-ink-body">Timed exam practice is a separate assessment mode, subject to approved question coverage.</p>
    </div>
   </section>
   <section id="inside" className="alm-section scroll-mt-6" aria-labelledby="inside-title">
    <div className="alm-wrap">
      <p className="alm-eyebrow">What&apos;s inside</p><h2 id="inside-title" className="alm-section-title mt-2">Seven competencies. One clear path.</h2>
      <p className="mt-3 max-w-[700px] text-[14px] text-ink-body">Work through one section at a time. Counts describe the prepared course; learners see each item once a reviewer approves it.</p>
      <ol className="mt-6 flex flex-col gap-2">
       {sections.map((m,i)=><li key={m.id} className={`flex items-center gap-4 rounded-section border p-3.5 sm:p-4 ${i===0?"border-border-strong bg-primary-tint/40":"border-border bg-canvas"}`}>
         <span aria-hidden="true" className={`grid h-11 w-11 flex-none place-items-center rounded-control font-display text-[16px] font-bold text-primary-deep ${FORMAT_TINT[TILE_CYCLE[i%TILE_CYCLE.length]]}`}>{m.number}</span>
         <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-bold leading-snug text-text sm:text-[17px]"><span className="sr-only">Section {m.number}: </span>{m.title}</h3>
          <p className="mt-0.5 text-[12.5px] text-text-muted">{[plural(m.pages,"page"),m.videos?plural(m.videos,"video"):"",plural(m.questions,"question"),plural(m.cards,"card")].filter(Boolean).join(" · ")}</p>
         </div>
         <span className="hidden flex-none rounded-full bg-mist px-3 py-1 text-[12px] font-semibold text-text-body sm:inline">{hours(m.minutes)}</span>
       </li>)}
      </ol>
      <p className="mt-3 text-[12px] text-text-muted">Times are estimates from each page&apos;s word count (200 words a minute), plus clip lengths and checks.</p>
      <div className="alm-card mt-4 flex flex-wrap items-center gap-4 bg-mist p-5">
       <div className="flex-1"><p className="alm-eyebrow">Final review</p><h3 className="mt-1 text-[19px] font-bold">Check your readiness.</h3><p className="mt-2 text-[13px] text-ink-body">Revisit the full course, see where more practice would help, then rehearse with a timed practice exam.</p></div>
       <span className="alm-pill alm-pill-orange">Exam preparation</span>
      </div>
    </div>
   </section>
   <section id="includes" className="alm-section border-y border-border bg-canvas">
    <div className="alm-wrap">
     <p className="alm-eyebrow">In every module</p><h2 className="alm-section-title mt-2">Each module gives you more than notes.</h2>
     <div className="mt-5 grid alm-grid-gap sm:grid-cols-2 lg:grid-cols-3">
      {included.map(([t,d],i)=><article key={t} className="alm-card alm-card-pad">
       <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-tint font-bold text-violet-700">{String(i+1).padStart(2,"0")}</span>
       <h3 className="mt-3 text-[18px] font-bold">{t}</h3><p className="mt-2 text-[13px] text-ink-body">{d}</p>
      </article>)}
     </div>
     <p className="mt-5 text-[12px] text-ink-muted">Almanac materials are educational support, independent of any institution, and do not replace your required course texts or assessments.</p>
    </div>
   </section>
   <section id="access" className="alm-section">
    <div className="alm-wrap alm-plum-panel alm-card-pad grid items-center alm-grid-gap text-white md:grid-cols-[minmax(0,1fr)_auto]">
     <div>
       <p className="text-[11px] font-bold uppercase tracking-[.15em] text-white/75">Approved learner access</p>
       <h2 className="mt-3 text-[29px] font-bold">Build understanding, one module at a time.</h2>
       <p className="mt-3 max-w-[610px] text-[14px] text-white/80">New course orders are paused during the product rebuild. Existing approved learners can continue in their workspace while we refine the guided study experience.</p>
       <p className="mt-4 text-[12px] text-white/75">Need assistance? <a className="font-bold text-white underline" href={`mailto:${ALMANAC_SUPPORT_EMAIL}`}>Contact Almanac support</a>.</p>
     </div>
     <div className="flex flex-col gap-3">
       <Link href="/request?course=advanced-pathophysiology" className="alm-action alm-action-inverse">Read product update →</Link>
       <Link href="/app" className="alm-action border-white/60 bg-transparent text-white hover:bg-white/10">Open learner workspace →</Link>
     </div>
    </div>
   </section>
  </main><SiteFooter/>
 </div>;
}
