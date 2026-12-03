import { connection } from "next/server";
import { LearnerCourseLibrary } from "@/components/learner-course-library";
import { NR601_REVIEW_PATH, nr601ReviewEnabled } from "@/lib/platform/course-review";

export default async function CoursesPage() {
  await connection();
  return <LearnerCourseLibrary reviewPath={nr601ReviewEnabled() ? NR601_REVIEW_PATH : undefined} />;
}
