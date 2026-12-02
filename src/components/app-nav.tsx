"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import {
  NavCards,
  NavCoach,
  NavCourses,
  NavOrders,
  NavPractice,
  NavProgress,
  NavToday,
} from "@/components/nav-icons";
import {
  modulesInCourse,
  openCourses,
} from "@/content/course";
import { courseArtworkFor } from "@/content/course-artwork";
import { rpc } from "@/lib/api";
import { planFor, weekToday } from "@/lib/plan";
import { useStudent } from "@/lib/store";
import { useDueCount } from "@/lib/use-cards";
import { useCourse } from "@/lib/use-course";

type Item = {
  href: string;
  label: string;
  Icon: (p: { size?: number }) => React.ReactElement;
  match: (p: string) => boolean;
};

const primaryItems: Item[] = [
  {
    href: "/app",
    label: "Today",
    Icon: NavToday,
    match: (p) => p === "/app" || p === "/app/setup",
  },
  {
    href: "/app/courses",
    label: "Library",
    Icon: NavCourses,
    match: (p) =>
      p.startsWith("/app/courses") ||
      p.startsWith("/app/learn") ||
      p.startsWith("/app/guide"),
  },
  {
    href: "/app/practice",
    label: "Practice",
    Icon: NavPractice,
    match: (p) =>
      p.startsWith("/app/practice") ||
      p.startsWith("/app/exam") ||
      p.startsWith("/app/case"),
  },
  {
    href: "/app/progress",
    label: "Progress",
    Icon: NavProgress,
    match: (p) => p.startsWith("/app/progress"),
  },
];

const studyTools: Item[] = [
  {
    href: "/app/learning-compass",
    label: "Guided study",
    Icon: NavCourses,
    match: (p) => p === "/app/learning-compass",
  },
  {
    href: "/app/review",
    label: "Cards",
    Icon: NavCards,
    match: (p) => p.startsWith("/app/review"),
  },
  {
    href: "/app/orders",
    label: "My packages",
    Icon: NavOrders,
    match: (p) => p.startsWith("/app/orders"),
  },
  {
    href: "/app/coach",
    label: "Ask a coach",
    Icon: NavCoach,
    match: (p) => p.startsWith("/app/coach"),
  },
];

export { useDueCount };

/* ── Orders "New" badge: live data. It shows when an order's visible state
   has changed since the student last opened Orders. ───────────────────── */
type OrderSig = {
  id: string;
  status: string;
  paymentStatus: string;
  planStatus: string | null;
  releasedCount: number;
  packPublished: boolean;
};
const SEEN_KEY = "almanac.orders.seen";
let ordersCache: { token: string; sig: string } | null = null;
const signature = (rows: OrderSig[]) =>
  rows
    .map((r) =>
      [
        r.id,
        r.status,
        r.paymentStatus,
        r.planStatus,
        r.releasedCount,
        r.packPublished,
      ].join(":"),
    )
    .sort()
    .join("|");
const readSeen = () => {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
};

/** Called by the Orders page once it has loaded the student's orders. */
export function markOrdersSeen(rows: OrderSig[]) {
  const sig = signature(rows);
  try {
    localStorage.setItem(SEEN_KEY, sig);
  } catch {}
  ordersCache = ordersCache ? { ...ordersCache, sig } : ordersCache;
  window.dispatchEvent(new Event("almanac:orders-seen"));
}

function useOrdersNew() {
  const { token } = useStudent();
  const [isNew, setIsNew] = useState(false);
  useEffect(() => {
    if (!token) return;
    let live = true;
    const decide = (sig: string) =>
      live && setIsNew(sig !== "" && sig !== readSeen());
    if (ordersCache?.token === token) decide(ordersCache.sig);
    else
      rpc<OrderSig[]>("learning_student_orders", { p_token: token })
        .then((rows) => {
          const sig = signature(Array.isArray(rows) ? rows : []);
          ordersCache = { token, sig };
          decide(sig);
        })
        .catch(() => {});
    const onSeen = () => live && setIsNew(false);
    window.addEventListener("almanac:orders-seen", onSeen);
    return () => {
      live = false;
      window.removeEventListener("almanac:orders-seen", onSeen);
    };
  }, [token]);
  return isNew;
}

function Badge({
  kind,
  children,
}: {
  kind: "due" | "new";
  children: React.ReactNode;
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${kind === "due" ? "bg-[#FFE9DC] text-[#A8430A]" : "bg-mint text-[#1E7A4F]"}`}
    >
      {children}
    </span>
  );
}

/** The owned course pinned to the bottom of the sidebar: cover, week, pages done and a progress bar. */
function CourseWidget({ courseId }: { courseId: string }) {
  const { state } = useStudent();
  const { lessons } = useCourse(courseId);
  const total = lessons.length;
  const done = lessons.filter((lesson) => state.lessons[lesson.id]).length;
  const course = openCourses.find((c) => c.id === courseId);
  if (!course) return null;
  const plan = planFor(state, courseId);
  const artwork = courseArtworkFor(courseId);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <Link
      href={`/app/courses/${courseId}`}
      className="flex items-center gap-2.5 rounded-[10px] border border-transparent px-2 py-2 hover:border-hairline hover:bg-white"
    >
      {artwork && <img src={artwork} alt="" width={60} height={44} className="h-11 w-[60px] flex-none rounded object-cover" />}
      <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <span className="text-[12.5px] leading-[1.3] font-bold text-ink">
          {course.title}
        </span>
        <span className="text-[11.5px] text-ink-muted">
          {plan ? `Week ${weekToday(plan)} of ${plan.courseWeeks} · ` : ""}
          {total ? `${done} of ${total} pages` : "No pages released"}
        </span>
        {total > 0 && <span className="block h-1 overflow-hidden rounded-full bg-[#EFEDF5]">
          <span
            className="block h-full bg-violet"
            style={{ width: `${pct}%` }}
          />
        </span>}
      </span>
    </Link>
  );
}

export function WorkspaceNavigation() {
  const pathname = usePathname();
  const due = useDueCount();
  const ordersNew = useOrdersNew();
  const { authorizedCourses } = useStudent();
  const owned = openCourses.filter(
    (c) => authorizedCourses.includes(c.id) && modulesInCourse(c.id).length > 0,
  );
  const tools = authorizedCourses.includes("advanced-pharmacology")
    ? [...studyTools, {
        href: "/app/midterm/nur635",
        label: "NUR-635 midterm",
        Icon: NavCourses,
        match: (p: string) => p.startsWith("/app/midterm/nur635"),
      }]
    : studyTools;

  function renderLink({ href, label, Icon, match }: Item) {
    const active = match(pathname);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? (pathname === href ? "page" : "location") : undefined}
        className="alm-workspace-nav-link"
      >
        <span aria-hidden="true" className="grid size-5 flex-none place-items-center">
          <Icon />
        </span>
        <span>{label}</span>
        {href === "/app/review" && due > 0 && <Badge kind="due">{due} due</Badge>}
        {href === "/app/orders" && ordersNew && <Badge kind="new">New</Badge>}
      </Link>
    );
  }

  return (
    <aside className="alm-workspace-sidebar alm-workspace-navigation">
      <div className="alm-workspace-navigation-inner">
        <Logo href="/app" size={24} textClass="text-[20px]" />
        <nav aria-label="Workspace">
          <div className="alm-workspace-primary-nav">{primaryItems.map(renderLink)}</div>
          <details key={pathname} open={tools.some(({ match }) => match(pathname))}>
            <summary>More study tools</summary>
            <div className="alm-workspace-tool-links">{tools.map(renderLink)}</div>
          </details>
        </nav>
        {owned.length > 0 && (
          <div className="mt-auto hidden flex-col gap-2 lg:flex">
            {owned.map((c) => <CourseWidget key={c.id} courseId={c.id} />)}
          </div>
        )}
      </div>
    </aside>
  );
}
