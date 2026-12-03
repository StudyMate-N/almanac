"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, type MouseEvent } from "react";
import type { CourseReview } from "@/lib/platform/course-review";
import { useStudent } from "@/lib/store";
import styles from "./course-review-workspace.module.css";

export function CourseReviewWorkspace({ course }: { course: CourseReview }) {
  const { preview } = useStudent();
  const query = useSearchParams();
  const section = course.sections.find(({ id }) => id === query.get("section")) ?? course.sections[0];
  const outlineDialog = useRef<HTMLDialogElement>(null);
  const openOutline = useRef<HTMLButtonElement>(null);

  function selectSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(event.currentTarget.href);
    if (url.search !== window.location.search) window.history.pushState(null, "", url.search);
  }

  if (!preview) {
    return <div className="alm-workspace-page space-y-3">
      <h1>Course review is restricted</h1>
      <Link href="/app/courses" className="inline-flex min-h-11 items-center font-semibold underline">Return to your library</Link>
    </div>;
  }

  const outline = <ul className={styles.outlineList}>{section.outline.map((topic) => <li key={topic}>{topic}</li>)}</ul>;

  return <article className={styles.workspace} aria-label={`${course.code} crash course review`}>
    <header className={styles.masthead}>
      <img src={course.cover} alt="" width={60} height={44} className={styles.cover} />
      <div>
        <p className={styles.courseTitle}>{course.title}</p>
        <p className={styles.meta}>{course.code} · Crash course</p>
      </div>
    </header>
    <div className={styles.body}>
      <div className={styles.study}>
        <nav aria-label="Crash course sections" className={styles.sections}>
          {course.sections.map(({ id, label }) => (
            <a key={id} href={`?section=${id}`} onClick={selectSection} aria-current={section.id === id ? "page" : undefined}>{label}</a>
          ))}
        </nav>
        <p className="sr-only" role="status">{section.label} selected</p>
        <section className={styles.activity} aria-labelledby="course-review-heading">
          <p className={styles.kicker}>{section.label} · {section.topic}</p>
          <h1 id="course-review-heading" className={styles.heading}>{section.heading}</h1>
          <p className={styles.description}>{section.description}</p>
          <button ref={openOutline} type="button" className={styles.action} aria-haspopup="dialog" onClick={() => outlineDialog.current?.showModal()}>{section.action}</button>
        </section>
        <section aria-labelledby="course-review-materials">
          <h2 id="course-review-materials" className={styles.subheading}>{section.label} materials</h2>
          <p className={styles.materialsNotice}>Materials are awaiting review. The outline is available here.</p>
          <ul className={styles.resourceList}>
            {section.resources.map(({ format, title, detail }) => (
              <li key={title} className={styles.resource}>
                <span className={styles.format}>{format}</span>
                <div><p className={styles.resourceTitle}>{title}</p><p className={styles.meta}>{detail}</p></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <aside aria-labelledby="course-review-outline" className={styles.outline}>
        <h2 id="course-review-outline" className={styles.subheading}>{section.outlineTitle}</h2>
        {outline}
      </aside>
    </div>
    <dialog ref={outlineDialog} aria-labelledby="course-review-dialog-title" className={styles.dialog} onClose={() => openOutline.current?.focus()}>
      <div className={styles.dialogHeader}>
        <h2 id="course-review-dialog-title" className={styles.subheading}>{section.outlineTitle}</h2>
        <form method="dialog"><button className={styles.close} type="submit" autoFocus>Close outline</button></form>
      </div>
      {outline}
    </dialog>
  </article>;
}
