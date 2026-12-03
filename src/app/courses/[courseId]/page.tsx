import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { PathophysiologySections } from "@/components/site/patho-page";
import { CoursePackage } from "@/components/site/course-package";
import type { Course } from "@/content/types";
import "./course-v4.css";
import { courseById, courses } from "@/content/course";
import { courseArtworkFor } from "@/content/course-artwork";

export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ courseId: c.id }));

export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }): Promise<Metadata> {
  const c = courseById((await params).courseId);
  return c ? { title: c.title, description: c.blurb } : {};
}

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const c = courseById((await params).courseId);
  if (!c) notFound();
  if (c.reviewer === "nurse") return <AcademicCourse course={c} />;
  const cover = courseArtworkFor(c.id);

  return (
    <div className="alm-public min-h-screen">
      <SiteHeader />
      <main className="alm-page">
        <p className="text-sm font-bold text-violet-700">
          <Link href="/courses" className="hover:underline">
            Almanac courses
          </Link>{" "}
          · {c.category}
        </p>
        <section className="alm-gradient-lilac mt-4 overflow-hidden rounded-panel border border-hairline">
          <div className="sch-course-hero alm-card-pad">
            <div>
              <span className="alm-pill">Learning concept in development</span>
              <h1 className="mt-4 text-[35px] leading-[1.05] sm:text-[46px]">{c.title}</h1>
              <p className="mt-4 max-w-[530px] text-[15px] leading-relaxed text-ink-body">{c.blurb}</p>
              <p className="mt-4 max-w-[530px] text-[14px] text-ink-body">New custom learning orders are paused. Almanac is reviewing how to guide learning from a clear goal through appropriate lessons, practice and feedback.</p>
              <Link href={`/request?course=${encodeURIComponent(c.id)}`} className="alm-action mt-6">Read product update →</Link>
              <p className="mt-4 text-[12px] text-ink-muted">Existing approved learners retain their access. No new payment or order can be initiated through the retired checkout.</p>
            </div>
            <div className="alm-course-media relative aspect-[4/3] border border-hairline">
              {cover&&<img data-course-art={c.id} src={cover} width={480} height={360} alt={`${c.title} course artwork`} className="h-full w-full object-contain" />}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

const pharmacologyTopics = [
  "Pharmacology foundations, PK/PD and lifespan prescribing",
  "Autonomic and peripheral nervous system",
  "Central nervous system, pain and orthopedic therapy",
  "Psychotherapeutics and substance-use pharmacology",
  "Hypertension and heart-failure treatment",
  "Atrial fibrillation, coronary disease and lipid management",
  "Endocrine, diabetes and reproductive pharmacology",
  "Immunology, disease-modifying drugs and vaccines",
];

const pharmacologyOutcomes = [
  "How medications act and why patients respond differently.",
  "How therapeutic choices relate to clinical conditions.",
  "Key safety considerations and monitoring principles.",
  "How to apply knowledge to practice questions.",
];

function AcademicCourse({ course }: { course: Course }) {
  const pharm = course.id === "advanced-pharmacology";
  const patho = course.id === "advanced-pathophysiology";
  const cover = courseArtworkFor(course.id);
  const requestUrl = `/request?course=${encodeURIComponent(course.id)}`;
  return (
    <div className="alm-public course-v4 min-h-screen">
      <SiteHeader />
      <main className="course-v4-wrap">
        <p className="course-v4-crumb"><Link href="/courses">Explore courses</Link> / {course.category} / {course.title}</p>
        <CoursePackage
          title={course.title}
          heading={<>
            <p className="course-v4-eyebrow">{course.category} · Academic exam preparation</p>
            <h1>{course.title}</h1>
          </>}
          overview={<>
            {pharm && <p className="course-v4-subtitle">Understand medications, not just memorize them.</p>}
            <p className="course-v4-intro">{pharm
              ? "Connect mechanisms of action, therapeutic choices and prescribing considerations with the concepts you need to understand for your course."
              : course.blurb}</p>
            {cover && <figure className="course-v4-art">
              <img data-course-art={course.id} src={cover} width={480} height={360} alt="" />
            </figure>}
            <div className="course-v4-overview-links">
              {course.status === "open" && <Link href="/app" className="course-v4-link">Open learner workspace →</Link>}
              <Link href={requestUrl} className="course-v4-link">Read product update →</Link>
            </div>
          </>}
          supporting={<>
            <nav className="course-v4-section-nav" aria-label="Course sections">
              <a href={patho ? "#inside" : "#topics"}>Topics</a>
              <a href="#materials">Sample materials</a>
              <a href="#quality">Quality</a>
              <a href="#reviews">Reviews</a>
              <a href="#help">FAQs &amp; help</a>
            </nav>
            {pharm && <section className="course-v4-block">
              <h2>What will you be able to understand?</h2>
              <ul className="course-v4-outcomes">{pharmacologyOutcomes.map((text) => <li key={text}>{text}</li>)}</ul>
              <p className="course-v4-small">Proposed learning objectives. Final objectives depend on the verified course and assessment scope.</p>
            </section>}
            {patho ? <PathophysiologySections /> : <section id="topics" className="course-v4-block">
              <h2>Explore what you&apos;ll be studying.</h2>
              {pharm ? <>
                <p>Eight topics in the prepared learning sequence. University-specific exam coverage requires verification.</p>
                <ul className="course-v4-topics">{pharmacologyTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
              </> : <p>Course topics and assessment coverage will appear once the scope is verified.</p>}
              <p className="course-v4-small">Not seeing your topics? <Link className="course-v4-link" href="/contact">Request a scope review</Link></p>
            </section>}
            <section id="materials" className="course-v4-block">
              <h2>See how your materials work together.</h2>
              <p>One concept, several ways to understand and reinforce it.</p>
              <p className="course-v4-small">A reviewed sample is not yet available for this course page.</p>
            </section>
            <section id="quality" className="course-v4-block">
              <h2>Know where your materials come from.</h2>
              <p>Before a package is published, its sources, academic level, curriculum mapping and review record must be available for inspection.</p>
              <details><summary>Source library and references</summary><p>Verified source details will appear when the library is connected.</p></details>
              <details><summary>Academic review and revision history</summary><p>Review records will appear when verified materials are published for this course.</p></details>
            </section>
            <section id="reviews" className="course-v4-block">
              <h2>Hear from learners who have been where you are.</h2>
              <p>Course-specific feedback will appear here once reviews are collected and permissioned.</p>
            </section>
            <section id="help" className="course-v4-block">
              <h2>A few things you might want to know.</h2>
              <details><summary>Will this match my exam?</summary><p>Only a verified exam mapping can establish the exact coverage. If it is missing, request a scope review.</p></details>
              <details><summary>Can I choose my study materials?</summary><p>The suggested four formats are adjustable. Any paid changes require clear pricing and confirmation.</p></details>
              <details><summary>When can I access the materials?</summary><p>Availability, delivery, access duration and price must be confirmed before purchase. New orders are currently paused.</p></details>
              <Link className="course-v4-link" href="/contact">Need preparation for something more specific? →</Link>
            </section>
            <p className="course-v4-small">Almanac provides independent educational support. No university affiliation or endorsement is implied.</p>
          </>}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
