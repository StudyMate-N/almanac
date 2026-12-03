import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseReviewWorkspace } from "@/components/course-review-workspace";
import { nr601Review, nr601ReviewEnabled } from "@/lib/platform/course-review";

export const metadata: Metadata = { title: "NR 601 crash course review", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function Nr601ReviewPage() {
  if (!nr601ReviewEnabled()) notFound();
  return <CourseReviewWorkspace course={nr601Review} />;
}
