import { NextResponse } from "next/server";
import { nr601ReviewEnabled } from "@/lib/platform/course-review";

export function proxy() {
  if (nr601ReviewEnabled()) return NextResponse.next();

  // Reject before the learner shell streams a response.
  return new NextResponse(null, {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export const config = { matcher: "/app/courses/nr-601/review" };
