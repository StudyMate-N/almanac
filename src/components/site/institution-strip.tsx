"use client";

import registry from "@/lib/platform/institution-targets.json";
import { institutionMarks } from "@/lib/platform/institution-marks";
import { RailControls } from "./rail-controls";
import { useAutoRail } from "./use-auto-rail";

const priority = ["chamberlain", "rasmussen", "gcu", "wgu", "herzing", "uta", "usi", "vanderbilt", "arizona", "johns-hopkins", "wsu", "walden"];
const schools = registry.institutions.slice().sort((a, b) => priority.indexOf(a.id) - priority.indexOf(b.id));

export function InstitutionStrip({ showPreviewMarks }: { showPreviewMarks: boolean }) {
  const { rail, paused, running, navigate, setPaused, setHovered, setFocused } = useAutoRail(schools.length, { pixelsPerSecond: 38 });

  return (
    <section className="sch-institutions" aria-labelledby="institution-strip-title" data-autoplay={running}>
      <div className="sch-discovery-wrap sch-discovery-head">
        <div>
          <p className="sch-kicker">Across nursing education</p>
          <h2 id="institution-strip-title">Built for nursing students.</h2>
          <p className="sch-note">Nursing curriculum research is in progress across {schools.length} universities. Almanac is independent and has no institutional affiliation or endorsement.</p>
        </div>
        <RailControls label="Browse universities" previous="Previous universities" next="Next universities" strip="university strip"
          paused={paused} onNavigate={navigate} onToggle={() => setPaused(!paused)} />
      </div>
      <ul className="sch-discovery-wrap sch-institutions-rail" ref={rail} tabIndex={0} aria-label="University curriculum research targets"
        onPointerDown={() => setPaused(true)}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
        {[...schools, ...schools].map((school, index) => {
          const copy = index >= schools.length;
          const mark = institutionMarks[school.id];
          const showMark = mark && (showPreviewMarks || !!mark.approvalReference);
          return (
            <li key={index} data-institution={copy ? undefined : school.id} aria-hidden={copy || undefined}>
              <div className="sch-institution-mark">
                {showMark ? <img src={`/almanac-art/institutions/${mark.file}`} alt={copy ? "" : school.name}
                  width={mark.width} height={mark.height} /> : <span className="sch-institution-name">{school.name}</span>}
              </div>
              {school.approvedPackIds.length > 0 && school.availability !== "research-only" && <span className="sch-institution-status">Explore reviewed coverage</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
