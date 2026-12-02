"use client";

import Link from "next/link";
import { nursingRoadmap } from "@/content/nursing-roadmap";
import { nursingArtwork } from "@/content/course-artwork";
import { RailControls } from "./rail-controls";
import { useAutoRail } from "./use-auto-rail";

const prepared = [
  { id: "advanced-pathophysiology", title: "Advanced Pathophysiology", category: "Nursing · Graduate", description: "Understand disease mechanisms and connect them to clinical reasoning.", tone: "blue", planned: false },
  { id: "advanced-pharmacology", title: "Advanced Pharmacology", category: "Nursing · Graduate", description: "Connect drug mechanisms, therapeutic decisions and medication safety.", tone: "butter", planned: false },
];

const cards = [
  ...prepared,
  ...nursingRoadmap.map((course, index) => ({
    id: course.id,
    title: course.title,
    category: course.category,
    description: course.blurb,
    tone: ["ivory", "peach", "blue", "butter"][index % 4],
    planned: true,
  })),
];

export function StudyExperienceGallery() {
  const { rail, active, paused, running, navigate, setPaused, setHovered, setFocused } = useAutoRail(cards.length, { interval: 4000 });

  return (
    <section className="sch-gallery" aria-labelledby="gallery-title" data-autoplay={running}>
      <div className="sch-discovery-wrap sch-discovery-head">
        <div>
          <p className="sch-kicker">Your next exam</p>
          <h2 id="gallery-title">Start your exam prep.</h2>
          <p className="sch-note">Explore nursing subjects, including upcoming courses. <Link href="/courses" className="sch-gallery-all">View all courses →</Link></p>
        </div>
        <div className="sch-gallery-navigation">
          <span className="sch-gallery-meta">{String(active + 1).padStart(2, "0")} / {cards.length}</span>
          <RailControls label="Exam prep gallery controls" previous="Previous course" next="Next course" strip="course gallery"
            paused={paused} onNavigate={navigate} onToggle={() => setPaused(!paused)} />
        </div>
      </div>
      <ul ref={rail} className="sch-discovery-wrap sch-gallery-rail" aria-label="Exam preparation courses"
        onPointerDown={() => setPaused(true)}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}>
        {[...cards, ...cards.slice(0, 4)].map((course, index) => {
          const copy = index >= cards.length;
          const href = `/courses/${course.id}`;
          return (
            <li className={`sch-gallery-card sch-gallery-${course.tone}`} key={index}
              data-course={copy ? undefined : course.id} aria-hidden={copy || undefined}>
              <span className="sch-gallery-category">{course.category}</span>
              <Link href={href} className="sch-course-gallery-image" aria-label={`Explore ${course.title}`}
                tabIndex={copy ? -1 : undefined} prefetch={false}>
                <img className="sch-gallery-art" src={nursingArtwork[course.id].src} width={480} height={360}
                  alt="" loading={index < 4 ? "eager" : "lazy"} />
              </Link>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <span className="sch-course-state">{course.planned ? "Planned · not yet available" : "Prepared subject · access subject to review"}</span>
              <Link className="sch-course-gallery-link" href={href} tabIndex={copy ? -1 : undefined} prefetch={false}>
                {course.planned ? "View planned course" : "Explore course"} <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
