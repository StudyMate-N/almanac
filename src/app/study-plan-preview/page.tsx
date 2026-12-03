import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site/chrome";
import registry from "@/lib/platform/institution-targets.json";
import { FORMATS, PREVIEW_PRICEBOOK, type Institution, type PreviewGoal, type PreviewSku } from "@/lib/platform/preview-plan";
import { previewEnabled, reviewInput, type Query } from "@/lib/platform/preview-input";
export const metadata: Metadata = { title: "Study plan preview", robots: { index: false, follow: false } };
const labels: Record<(typeof FORMATS)[number],string> = {
  guide:"Study guides", audio:"Audio lessons", video:"Video lessons", slides:"Study slides",
  "concept-map":"Concept maps", "visual-summary":"Visual summaries", recall:"Recall cards", practice:"Practice sets",
};
const offers: Record<PreviewSku,string> = {EXAM_FOCUS:"Exam Focus",EXAM_PLUS:"Exam Plus",COURSE_PAIR:"Midterm & final"};
const schools: Institution[] = registry.institutions.filter(i=>i.availability==="research-only"&&i.affiliationClaimAllowed===false&&i.approvedPackIds.length===0).map(i=>({id:i.id,name:i.name,availability:"research-only",affiliationClaimAllowed:false}));
const defaults: PreviewGoal = {institutionId:"gcu",subject:"pharmacology",level:"graduate",assessment:"midterm",courseCode:"unspecified",daysUntilExam:7,minutesPerDay:45,formats:["guide","recall","practice"],sku:"EXAM_FOCUS"};
const field="alm-form-field w-full border border-hairline bg-white px-3 py-2 text-[16px] text-ink focus-visible:outline-2";
const studyDuration=(n:number)=>`${Math.floor(n/60)}h ${String(n%60).padStart(2,"0")}m`;
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n/100);
export default async function StudyPlanPreview({searchParams}:{searchParams:Promise<Query>}) {
  const q=await searchParams;
  if (!previewEnabled({ALMANAC_PLATFORM_PREVIEW:process.env.ALMANAC_PLATFORM_PREVIEW,CONTEXT:process.env.CONTEXT,NODE_ENV:process.env.NODE_ENV})) notFound();
  const state=reviewInput(q,schools,registry.candidateMappings);
  const goal=state.state==="review"?state.goal:defaults;
  return <div className="alm-public min-h-screen"><SiteHeader/><main className="alm-page alm-page-form">
    <p className="alm-eyebrow">Learning, organized around you</p>
    <h1 className="alm-page-title mt-3">Shape your study plan.</h1>
    <p className="alm-body-copy mt-3 max-w-2xl text-ink-body">Explore how your institution, exam, time and preferred learning formats could shape your preparation.</p>
    <p className="mt-4 rounded-xl border border-hairline bg-white p-3 text-sm text-ink-body">Development preview. Schools are research targets, not confirmed coverage or affiliates. Prices are indicative test values. No order, payment, entitlement or personal data collection.</p>
    {state.state==="invalid"&&<p role="alert" className="mt-4 rounded-xl border border-hairline bg-white p-3 text-ink">Check your selections and choose at least one study format. Invalid or unsupported inputs were not accepted.</p>}
    <div className="mt-6 grid items-start alm-grid-gap lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
      <form action="/study-plan-preview" method="get" className="grid min-w-0 alm-grid-gap">
        <input type="hidden" name="review" value="1"/>
        <section className="alm-card alm-card-pad min-w-0 space-y-4">
          <h2 className="alm-panel-title">01. Your goal</h2>
          <label className="block space-y-2"><span className="font-semibold">Institution (research targets)</span><select name="institution" className={field} defaultValue={goal.institutionId}>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2"><span className="font-semibold">Subject</span><select name="subject" className={field} defaultValue={goal.subject}><option value="pathophysiology">Pathophysiology</option><option value="pharmacology">Pharmacology</option></select></label>
            <label className="block space-y-2"><span className="font-semibold">Level</span><select name="level" className={field} defaultValue={goal.level}><option value="undergraduate">Undergraduate</option><option value="graduate">Graduate</option></select></label>
          </div>
          <label className="block space-y-2"><span className="font-semibold">Course code (optional)</span><select name="course" className={field} defaultValue={goal.courseCode} aria-describedby="course-help"><option value="unspecified">Not mapped yet / not sure</option>{registry.candidateMappings.map(c=><option key={c.institutionId+":"+c.courseCode} value={c.courseCode}>{c.courseCode} · {c.courseTitle} ({schools.find(s=>s.id===c.institutionId)?.name})</option>)}</select><span id="course-help" className="block text-sm text-ink-muted">Candidate course mappings only. Select a matching institution, subject and level, or leave unmapped.</span></label>
          <label className="block space-y-2"><span className="font-semibold">Assessment</span><select name="assessment" className={field} defaultValue={goal.assessment}>{[["midterm","Midterm"],["final","Final"],["unit","Unit exam"],["competency","Competency assessment"],["benchmark","Benchmark"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        </section>
        <section className="alm-card alm-card-pad min-w-0 space-y-4">
          <h2 className="alm-panel-title">02. Your time</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2"><span className="font-semibold">Days until assessment</span><input type="number" name="days" required min={1} max={365} step={1} className={field} defaultValue={goal.daysUntilExam}/></label>
            <label className="block space-y-2"><span className="font-semibold">Study minutes per day</span><input type="number" name="minutes" required min={5} max={480} step={1} className={field} defaultValue={goal.minutesPerDay}/></label>
          </div>
        </section>
        <fieldset className="alm-card alm-card-pad min-w-0 space-y-3"><legend className="sr-only">03. Choose study formats</legend><h2 className="alm-panel-title">03. Ways to learn</h2><p className="text-sm text-ink-muted">Choose what you would prefer. Actual resource availability is checked separately.</p><div className="grid gap-2 sm:grid-cols-2">{FORMATS.map(f=><label key={f} className="flex alm-form-field items-center gap-3 rounded-xl border border-hairline px-3 py-2"><input type="checkbox" name="format" value={f} defaultChecked={goal.formats.includes(f)} className="size-5 accent-violet"/><span>{labels[f]}</span></label>)}</div></fieldset>
        <fieldset className="alm-card alm-card-pad min-w-0 space-y-3"><legend className="sr-only">04. Preview package</legend><h2 className="alm-panel-title">04. Package estimate</h2>{(Object.keys(offers) as PreviewSku[]).map(sku=><label key={sku} className="flex alm-form-field items-center gap-3 rounded-xl border border-hairline px-3 py-2"><input type="radio" name="sku" value={sku} defaultChecked={goal.sku===sku} className="size-5 accent-violet"/><span className="flex-1">{offers[sku]} <span className="block text-xs text-ink-muted">{PREVIEW_PRICEBOOK.offers[sku].accessDays} days indicative access</span></span><strong>{money(PREVIEW_PRICEBOOK.offers[sku].amountMinor)}</strong></label>)}</fieldset>
        <button type="submit" className="alm-action w-full">Review my plan →</button>
      </form>
      <aside aria-labelledby="review-heading" className="alm-card alm-card-pad self-start min-w-0">
        <h2 id="review-heading" className="alm-panel-title">Your plan preview</h2>
        {state.state==="review"?<div className="mt-4 space-y-4">
          <p className="text-ink-body">{schools.find(s=>s.id===goal.institutionId)?.name} · {goal.level} · {goal.subject}</p>
          <p className="font-display text-3xl"><time data-study-minutes={state.result.availableStudyMinutes} dateTime={`PT${state.result.availableStudyMinutes}M`}>{studyDuration(state.result.availableStudyMinutes)}</time> <span className="text-sm font-normal text-ink-muted">study capacity</span></p>
          <p className="rounded-xl border border-hairline p-3 text-sm"><strong>Scope not verified.</strong> This preview cannot confirm exam coverage or resource availability.</p>
          <ul className="space-y-2 text-sm">{state.result.formats.filter(f=>f.selected).map(f=><li key={f.format} className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2"><span>{labels[f.format]}</span><span className="text-ink-muted">Not verified</span></li>)}</ul>
          <div className="space-y-2 text-sm text-ink-body">{state.result.warnings.map(w=><p key={w}>{w}</p>)}</div>
          <div className="border-t border-hairline pt-4"><p className="text-sm text-ink-muted">Indicative price · not an offer</p><p className="font-display text-3xl">{money(state.result.quote.amountMinor)}</p><p className="mt-2 text-sm">Checkout remains paused. No payment can be made.</p></div>
          <Link href="/courses" className="alm-action alm-action-secondary">Browse existing courses</Link>
          <Link href="/app" className="block text-sm font-semibold text-violet-700">Already a learner? Open your workspace →</Link>
          <Link href="/study-plan-preview" className="block text-sm text-ink-muted underline">Start again</Link>
        </div>:<p className="mt-4 text-ink-body">Select your goal, time and preferred formats, then review your estimated study capacity and scope limitations. Nothing will be purchased or saved.</p>}
      </aside>
    </div>
  </main><SiteFooter/></div>;
}
