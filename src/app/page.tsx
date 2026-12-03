import Link from "next/link";
import "@fontsource-variable/source-serif-4";
import "./scholarship-home.css";
import { LivingVisual } from "@/components/site/living-visual";
import { StudyExperienceGallery } from "@/components/site/study-experience-gallery";
import { InstitutionStrip } from "@/components/site/institution-strip";
import { LearnerVoices } from "@/components/site/learner-voices";
import { SiteHeader, SiteFooter } from "@/components/site/chrome";

const pathways=[
 ["01","Academic exam preparation","Midterms, finals and focused course revision.","/courses","Explore courses"],
 ["02","Certification preparation","Independent preparation for professional milestones.","/request","In development"],
 ["03","Crash courses","Focused study for a clearly bounded subject.","/request","In development"],
 ["04","Tutoring","Separate human guidance and AI-assisted learning.","/request","In development"],
] as const;
const formats=[["Video lessons","Understand the concept"],["Practice questions","Apply what you learn"],["Flashcards","Recall key facts"],["Study guides","Consolidate your knowledge"],["Audio & podcasts","Revisit ideas while listening"],["Mind maps","Connect ideas"],["Infographics","See relationships"],["Presentation slides","Review in sequence"]] as const;
export default function Home(){
 return <div className="sch-home">
  <SiteHeader home />
  <main>
   
   <section className="sch-hero-field" aria-label="Discover learning resources"><div className="sch-wrap sch-hero">
    <div className="sch-hero-copy"><p className="sch-kicker">Learning, organized around you</p><h1>Study for what<br className="sch-desktop-break"/> comes next.</h1><p className="sch-lead">Prepare for your next nursing exam with a clearer plan and learning experiences shaped around what you need to understand.</p><form action="/courses" method="get" role="search" className="sch-search sch-hero-search"><label htmlFor="home-search" className="sr-only">Search courses or subjects</label><input id="home-search" type="search" name="q" maxLength={100} placeholder="Search courses or subjects"/><button type="submit">Search</button></form><Link className="sch-hero-browse" href="/courses">Explore all study plans <span aria-hidden="true">→</span></Link><p className="sch-note">Independent learning support.</p></div>
    <LivingVisual/>
   </div></section>
   <StudyExperienceGallery/>
   <InstitutionStrip showPreviewMarks={process.env.CONTEXT === "deploy-preview" || process.env.NODE_ENV === "development"} />
   <aside className="sch-wrap sch-status" aria-label="Current availability"><p><strong>Existing learners retain access.</strong> New orders are paused. <Link href="/request">Product update →</Link></p></aside>
   <section className="sch-wrap sch-section" aria-labelledby="goals-title"><p className="sch-kicker">01 / Your next milestone</p><h2 id="goals-title">Every goal deserves a way forward.</h2><p className="sch-section-intro">Start with the outcome that matters to you.</p>
    <div className="sch-pathways">{pathways.map(([n,title,desc,href,label])=><article key={n}><p className="sch-index">{n}</p><h3>{title}</h3><p>{desc}</p><Link href={href}>{label} <span aria-hidden="true">→</span></Link></article>)}</div>
   </section>
   <section className="sch-library" id="experience"><div className="sch-wrap sch-section sch-library-grid">
    <div><p className="sch-kicker">02 / The learning experience</p><h2>One subject.<br/>More ways to understand.</h2><p className="sch-section-intro">A connected collection of explanations, visual learning and practice, organized around the same learning objectives.</p><p className="sch-note">These are the intended format families. Actual availability varies by reviewed course and resource.</p><div className="sch-formats">{formats.map(([name,benefit],i)=><div key={name}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span><p><strong>{name}</strong><small>{benefit}</small></p></div>)}</div></div>
    <div className="sch-subjects"><p className="sch-kicker">Explore the initial subjects</p><Link href="/courses/advanced-pathophysiology"><img src="/almanac-art/editorial-pathophysiology.jpg" alt="" width={480} height={360} loading="lazy"/><span>Advanced Pathophysiology <span aria-hidden="true">→</span></span></Link><Link href="/courses/advanced-pharmacology"><img src="/almanac-art/editorial-pharmacology.jpg" alt="" width={480} height={360} loading="lazy"/><span>Advanced Pharmacology <span aria-hidden="true">→</span></span></Link></div>
   </div></section>
   <LearnerVoices/>
   <section className="sch-wrap sch-section sch-closing"><p className="sch-kicker">03 / Begin with clarity</p><h2>The plan follows you.<br/>Not the other way around.</h2><p className="sch-section-intro">Explore the current course outlines and study options. New purchases are not available yet.</p><Link href="/courses" className="sch-primary">Explore the catalogue <span aria-hidden="true">→</span></Link></section>
  </main>
  <SiteFooter />
 </div>
}
