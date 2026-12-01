import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { previewEnabled } from "@/lib/platform/preview-input";
import { SiteHeader, SiteFooter } from "@/components/site/chrome";
import { CourseCatalog } from "@/components/site/course-catalog";
import { courses } from "@/content/course";

export const metadata: Metadata = {
  title: "Courses & Resources",
  description: "Explore Almanac learning courses and request study resources prepared around your goals.",
};

export default async function CoursesPage({searchParams}:{searchParams:Promise<{q?:string|string[]}>}) {
  await connection();
  const q=(await searchParams).q;
  const initialQuery=typeof q==="string"?q.trim().slice(0,100):"";
  const showPlanPreview=previewEnabled({ALMANAC_PLATFORM_PREVIEW:process.env.ALMANAC_PLATFORM_PREVIEW,CONTEXT:process.env.CONTEXT,NODE_ENV:process.env.NODE_ENV});
  return (
    <div className="alm-public min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-8 sm:px-6">
        <p className="alm-eyebrow">Explore Almanac</p>
        <h1 className="mt-3 max-w-3xl font-display text-[36px] font-bold leading-[1.06] sm:text-[46px]">
          What would you like to learn?
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] text-ink-body">
          Find a course, prepare for an exam, or explore resources for something you're working on.
        </p>
        {showPlanPreview && <aside className="alm-card mt-6 p-5"><p className="font-semibold">Explore your exam preparation plan</p><p className="mt-1 text-sm text-ink-body">Development preview only — no purchase or confirmed institutional coverage.</p><Link href="/study-plan-preview" className="alm-action mt-4">Shape a study plan →</Link></aside>}
        <CourseCatalog key={initialQuery} courses={courses} initialQuery={initialQuery} />
      </main>
      <SiteFooter />
    </div>
  );
}
