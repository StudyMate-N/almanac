"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { FORMATS, type Format } from "@/lib/platform/preview-plan";

const formats = {
  video: "Video lessons",
  practice: "Practice questions",
  recall: "Flashcards",
  guide: "Study guides",
  audio: "Audio & podcasts",
  "concept-map": "Mind maps",
  "visual-summary": "Infographics",
  slides: "Presentation slides",
} satisfies Record<Format, string>;

const core = ["video", "practice", "recall", "guide"] as const;
const optional = ["audio", "concept-map", "visual-summary", "slides"] as const;
const alternateScopes = [
  "Unit / module exam",
  "Competency assessment",
  "Standardized assessment (ATI / HESI / other)",
  "Specific assessment",
  "Specific topics / other",
];

const generalChoices = ["Specific assessment", "Specific topics / other"];
type TraditionalAssessment = "Midterm" | "Final";
type CompetencyAssessment = "Objective assessment (OA)" | "Performance assessment (PA)";

export type VerifiedCourseContext = {
  institution: string;
  programme: string;
  courseCode: string;
} & (
  | { model: "traditional"; assessments: readonly [TraditionalAssessment, ...TraditionalAssessment[]] }
  | { model: "competency"; assessments: readonly [CompetencyAssessment, ...CompetencyAssessment[]] }
);

function initialScope(context?: VerifiedCourseContext) {
  if (!context) return generalChoices[0];
  return context.model === "traditional" ? context.assessments[0] : "";
}

export function CoursePackage({
  title, heading, overview, supporting, verifiedContext,
}: {
  title: string;
  heading: ReactNode;
  overview: ReactNode;
  supporting: ReactNode;
  verifiedContext?: VerifiedCourseContext;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [modal, setModal] = useState<"review" | "context" | "scope">("review");
  const [context, setContext] = useState({ institution: "", code: "" });
  const [selected, setSelected] = useState<readonly Format[]>(core);
  const [scope, setScope] = useState(() => initialScope(verifiedContext));
  const [draftScope, setDraftScope] = useState(alternateScopes[0]);
  const verifiedInstitution = verifiedContext && !context.institution && !context.code ? verifiedContext : undefined;
  const assessmentChoices: readonly string[] = verifiedInstitution?.assessments ?? generalChoices;
  const combinedExams = assessmentChoices.includes("Midterm") && assessmentChoices.includes("Final");
  const crashDescription = combinedExams ? "Midterm + final preparation"
    : verifiedInstitution?.model === "competency" ? "Comprehensive competency review" : "Comprehensive subject review";
  const contextLabel = verifiedInstitution
    ? [verifiedInstitution.institution, verifiedInstitution.programme, verifiedInstitution.courseCode].join(" · ")
    : [context.institution, context.code].filter(Boolean).join(" · ") || "University not selected";
  const scopeHint = scope === "Crash course"
    ? combinedExams
      ? "Combined midterm and final preparation."
      : verifiedInstitution?.model === "competency"
        ? "Consolidated preparation across relevant competencies."
        : "Comprehensive review. Confirm the relevant course scope."
    : scope === "Midterm" || scope === "Final"
      ? `Focused ${scope.toLowerCase()} preparation.`
      : scope
        ? "Targeted preparation. Scope and availability must be confirmed."
        : "Choose the assessment listed in your course.";
  const choices = [...new Set([...assessmentChoices, "Crash course", ...alternateScopes])];

  function show(next: typeof modal) {
    if (next === "scope") setDraftScope(alternateScopes.includes(scope) ? scope : alternateScopes[0]);
    setModal(next);
    dialog.current?.showModal();
  }

  function toggle(format: Format) {
    setSelected((current) => current.includes(format)
      ? current.filter((item) => item !== format)
      : [...current, format]);
  }

  function checkbox(format: Format) {
    return (
      <label key={format} className="course-v4-format-toggle">
        <input type="checkbox" checked={selected.includes(format)} onChange={() => toggle(format)} />
        {formats[format]}
      </label>
    );
  }

  return (
    <>
      <div className="course-v4-layout">
        <div className="course-v4-overview">
          {heading}
          <div className="course-v4-context">
            <span>{contextLabel}</span>
            <button type="button" className="course-v4-link" onClick={() => show("context")}>Change course context</button>
          </div>
          <p className="course-v4-small">{verifiedInstitution ? "Verified course context." : "University-specific coverage requires a scope review."}</p>
          {overview}
        </div>
        <aside id="package" aria-labelledby="course-package-title" className="course-v4-panel">
          <p className="course-v4-eyebrow">Recommended starting point</p>
          <h2 id="course-package-title">Your study package</h2>
          <p className="course-v4-small">{title}{verifiedInstitution ? ` · ${verifiedInstitution.courseCode}` : context.code ? ` · ${context.code}` : ""}</p>
          <fieldset className="course-v4-section">
            <legend>What are you preparing for?</legend>
            <div className="course-v4-choices">
              {assessmentChoices.map((choice) => (
                <button key={choice} type="button" aria-pressed={choice === scope} onClick={() => setScope(choice)}>{choice}</button>
              ))}
              <button type="button" className="course-v4-crash" aria-pressed={scope === "Crash course"} onClick={() => setScope("Crash course")}>
                <strong>Crash course</strong><small>{crashDescription}</small>
              </button>
            </div>
            <button type="button" className="course-v4-link course-v4-small" onClick={() => show("scope")}>
              {alternateScopes.includes(scope) && !assessmentChoices.includes(scope) ? `${scope} · Change →` : "Preparing for something else? →"}
            </button>
            <p className="course-v4-small" aria-live="polite">{scopeHint}</p>
          </fieldset>
          <div className="course-v4-section">
            <h3>Suggested resources</h3>
            {selected.length > 0 ? (
              <ul className="course-v4-formats">
                {[...core, ...optional].filter((format) => selected.includes(format)).map((format) => (
                  <li key={format}><span aria-hidden="true">{formats[format][0]}</span>{formats[format]}<b aria-hidden="true">✓</b></li>
                ))}
              </ul>
            ) : <p className="course-v4-small">Select at least one format.</p>}
          </div>
          <div className="course-v4-section">
            <div className="course-v4-customize">
              <strong>Want to make it your own?</strong>
              <p className="course-v4-small">Add or remove resources from all eight formats.</p>
              <details>
                <summary>Customize my package</summary>
                {[...core, ...optional].map(checkbox)}
                <button type="button" className="course-v4-link" onClick={() => setSelected(FORMATS)}>Include all eight</button>
                <button type="button" className="course-v4-link" onClick={() => setSelected(core)}>Restore default</button>
              </details>
            </div>
          </div>
          <div className="course-v4-section">
            <strong className="course-v4-price">Pricing to be confirmed</strong>
            <p className="course-v4-small">Exam coverage, resource availability and access terms require verification.</p>
            <button type="button" className="course-v4-button" disabled={!selected.length || !scope} onClick={() => show("review")}>Review my package →</button>
            <p className="course-v4-small course-v4-commitment">No payment or commitment in this preview.</p>
          </div>
        </aside>
        <div className="course-v4-supporting">{supporting}</div>
      </div>
      <div className="course-v4-mobile">
        <div><strong>Your study package</strong><p className="course-v4-small">{selected.length} selected formats</p></div>
        <a className="course-v4-button" href="#package">View package</a>
      </div>
      <dialog ref={dialog} aria-labelledby="course-package-dialog-title" className={`course-v4-dialog${modal === "review" ? " course-v4-review" : ""}`}>
        <form method="dialog" className="course-v4-close">
          <button aria-label="Close">×</button>
        </form>
        {modal === "review" && <>
          <div className="course-v4-review-heading">
            <p className="course-v4-eyebrow">Your preparation · Review</p>
            <h2 id="course-package-dialog-title">Review your study package</h2>
            <p className="course-v4-small">{title} · {contextLabel}</p>
          </div>
          <div className="course-v4-review-meta">
            <label htmlFor="package-review-scope">Preparation scope</label>
            <select id="package-review-scope" value={scope} onChange={(event) => setScope(event.target.value)}>
              {choices.map((choice) => <option key={choice} value={choice}>{choice === "Crash course" ? `${choice} · ${crashDescription}` : choice}</option>)}
            </select>
            <p className="course-v4-small">{scopeHint}</p>
          </div>
          <div className="course-v4-review-grid">
            <section aria-labelledby="package-core-title">
              <h3 id="package-core-title">Core resources</h3>
              <p className="course-v4-small">Four suggested formats. Edit as needed.</p>
              {core.map(checkbox)}
              <button type="button" className="course-v4-link" onClick={() => setSelected(core)}>Restore suggested four</button>
            </section>
            <section aria-labelledby="package-options-title">
              <h3 id="package-options-title">Make it your own</h3>
              <p className="course-v4-small">Optional formats may change your price.</p>
              {optional.map((format) => (
                <div key={format} className="course-v4-option">
                  <span>{formats[format]}</span>
                  <button type="button" aria-label={`Include ${formats[format]}`} aria-pressed={selected.includes(format)} onClick={() => toggle(format)}>
                    {selected.includes(format) ? "✓ Added" : "+ Add"}
                  </button>
                </div>
              ))}
              <button type="button" className="course-v4-link" onClick={() => setSelected(FORMATS)}>Include all eight formats</button>
            </section>
          </div>
          <div className="course-v4-review-total">
            <div aria-live="polite">
              <strong>{selected.length} of 8 formats selected</strong>
              <p className="course-v4-small">{selected.length ? "Pricing to be confirmed · No commitment." : "Select at least one format."}</p>
              <p className="course-v4-small">Coverage, availability and access require verification. Checkout is paused.</p>
            </div>
            <form method="dialog">
              <button className="course-v4-button" disabled={!selected.length}>Save selection &amp; return</button>
            </form>
          </div>
        </>}
        {modal === "context" && (
          <form onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const next = { institution: String(fields.get("institution")).trim(), code: String(fields.get("code")).trim() };
            setContext(next);
            if (next.institution || next.code) {
              setScope((current) => assessmentChoices.includes(current) ? "Specific assessment" : current);
            } else if (verifiedContext) {
              setScope(initialScope(verifiedContext));
            }
            dialog.current?.close();
          }}>
            <h2 id="course-package-dialog-title">Change course context</h2>
            <p>Choose your university only if you want more specific preparation.</p>
            <label>University <input name="institution" maxLength={120} defaultValue={context.institution} /></label>
            <label>Course code <input name="code" maxLength={40} defaultValue={context.code} /></label>
            <p className="course-v4-small">Your entry is used for this selection. Course and exam coverage still require review.</p>
            <button className="course-v4-button">Apply selection</button>
          </form>
        )}
        {modal === "scope" && (
          <form onSubmit={(event) => {
            event.preventDefault();
            setScope(draftScope);
            dialog.current?.close();
          }}>
            <h2 id="course-package-dialog-title">Preparing for something else?</h2>
            <p>Choose the assessment that best matches your needs.</p>
            <label>Assessment type
              <select value={draftScope} onChange={(event) => setDraftScope(event.target.value)}>
                {alternateScopes.map((choice) => <option key={choice}>{choice}</option>)}
              </select>
            </label>
            <p className="course-v4-small">A specific topic or assessment may require a scope review. <Link href="/contact" className="course-v4-link">Contact Almanac support</Link></p>
            <button className="course-v4-button">Use this selection</button>
          </form>
        )}
      </dialog>
    </>
  );
}
