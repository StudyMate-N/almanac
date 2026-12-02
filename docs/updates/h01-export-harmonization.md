# Almanac H01 — export / implemented site harmonization

Status: review candidate, not acceptance or deployment authorization. The exported integrated V8.1 HTML (homepage V4 inside the export) was rendered locally and inspected; implemented reference is the exact source at dccd2b7f5c17b06773898814b7bfe459e464e984. Protected Netlify rendered UI was not independently inspected in this turn. Preserve original design sources and existing function. 

## Decisions and benchmarks
| Area | Export contributes | Existing application contributes | H01 decision |
|---|---|---|---|
| Hero | Central direct search and early discovery | Editorial Newsreader typography, meaningful rotating art, approved wording and functional catalogue query | Integrate real search into hero; retain existing wording, art and catalogue route; secondary browse link; subtle shared warm surface |
| Course discovery | Early course carousel and all-courses link | Eleven distinct registered artwork assets, pause/keyboard/reduced-motion support, truthful status | Retain existing tested strip and add catalogue escape link. Do not imply all courses are available. |
| Institutions | Clear learner orientation | Research-only registry, guarded logo display and honest independence notice | Preserve existing registry and status; do not add unverified school pack links |
| Learning formats | Eight specific formats with benefit descriptions | Existing course destinations, truthful resource availability caveat | Use canonical V4 labels and concise benefits; replace high-contrast dark surface with paper tone |
| Purchase and workspace | V4/V8.1 interaction reference | Real routes, access, persistence and guards | No changes to protected functionality in H01 |

Guardrails: publishing-grade artwork; moderate decorative contrast, text/control WCAG AA contrast; no generic imagery or new unreviewed assets; no invented testimonials, institutional affiliation, price or availability; keep current autoplay controls/reduced motion behavior; avoid separate visual containers unless useful. Mobile search visible within 844px viewport at <=390px; no overflow at existing tested widths; existing artwork checksum/rail geometry and checkout/access tests retained. Eight format names and benefits present as live text. New CI verifies structural choices and paper background; actual screenshot comparison and contrast/accessibility review needed before approval. No new palette lock. Full visual fidelity across catalogue, detail and workspace remains a separate evidence-driven integration review; no unrelated redesign.
