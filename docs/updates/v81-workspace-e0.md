# V8.1 workspace integration checkpoint

The first increment is based on `integration/almanac-platform-v1` at `d65352051ca984606411cddbbdca45861e3a212d`, the head of draft [PR #37](https://github.com/StudyMate-N/almanac/pull/37). The draft combines the Learning Studio, the guided-learning engine, a research-only institution registry, a guarded plan preview, local library intake and the Creem verification contract. The stack is Next.js App Router, React, Tailwind and existing Supabase RPCs. The repository documents the refined Netlify track as the intended hosting direction. Deployment of this exact feature branch has not been verified.

## Changes

- The learner shell uses a single responsive navigation landmark with Today, Library, Practice and Progress. More study tools retains the real Guided study, Cards, My packages, Ask a coach and eligible midterm destinations. Browser URLs and the existing sign-in gate remain in use. A skip link and destination focus support keyboard navigation.
- Today surfaces one recommendation using the first enrolled course in the existing catalogue order. Library remains the route to other courses. The checklist, alternative formats and weekly progress are disclosures. Counts of practice answers use the selected course. The page avoids a practice recommendation when no questions are released. Time is still estimated using the existing plan.
- The lesson player uses a native modal for the narrow-screen outline and a responsive disclosure for help and feedback. Resource links, player behavior, course identity, progress writes and the focus layout remain on the existing implementation. The workspace sync notice now describes the risk of losing unsynced changes.
- The source diff is limited to learner surfaces plus this checkpoint and the browser check. No attached prototype HTML, mock purchases, sample mappings or content entered application source.

## Verification and remaining gates

Run `npm ci`, `npm run typecheck`, `npm run build`, then `node scripts/check-platform-preview-http.mjs`. With the app running at localhost:3000, run `python scripts/check-workspace-browser.py` with Python Playwright and Chromium. Set `ALMANAC_TEST_SCREENSHOTS` to an existing directory to save the 1440 and 390 px captures. The browser intercepts RPCs using local synthetic responses and does not establish a live enrollment or contact the backend. Reload exercises real Next.js URLs at a stable HTTP origin. The test reseeds synthetic identity and therefore does not establish durable learner state.

| Gate | Current state and dependency |
| --- | --- |
| E0 | First implementation increment. Standalone Course Detail V4, original Python handoff runners, and approved fixtures for all nine reference journeys were absent from the uploaded package. Full V4 fidelity, reference journey parity, screen-reader testing and a complete accessibility audit remain open. Dedicated Concepts and Notebook routes have no equivalent in this branch. |
| E1 | Existing approved-code sign-in, course authorization and student state RPCs are in place. The client saves whole state fields and maintains a retry queue. Verify concurrent edits, idempotency and isolation with a non-production backend before widening access. Payment remains paused and the Creem contract verifies evidence without fulfillment. |
| E2 | Local intake checks byte digests and metadata across eight formats. The existing player still uses a seven-mode taxonomy. Rights-cleared assets, review records, academic mappings and staged media delivery are needed for library and player acceptance. |
| E3 | Today, guided study and progress still use different derivations. Recommendations do not yet share one evidence projection or multi-course budget. Delayed recall, alternate items and scheduling boundaries require separate domain acceptance. |
| E4 | Existing coach/tutor tools remain in their current routes. Source-grounded retrieval depends on reviewed, versioned resources and server-side enrollment checks. |
| E5 | The Cloud environment lists no preview portal. The build can be reviewed locally. A protected remote preview, test enrollment, backend security verification, owner acceptance and a controlled pilot remain open. |

The cumulative review order is E0 fidelity and route coverage, E1 state and entitlement validation with E2 ingest contracts in parallel, E3 shared evidence and planning, E4 grounded companion, then E5 pilot and release review.

## Approved Course Detail V4 reconciliation

The follow-up supplied Course Detail V4 and the locked design specification. The HTML SHA-256 matches `13ecc40f628a7965dd8de8ff817a96dbe0a2c9ddbc1db3759f99801b5c3812a9`. The original HTML remains a reference.

All 11 academic course routes now share the V4 overview, study-package decision panel and supporting-section layout. The integration reuses Almanac chrome, editorial typography, course artwork and existing Pathophysiology sections. The Pharmacology overview uses the approved V4 copy and labels the existing prepared topics without implying verification for an institution's exam. Planned courses identify where a reviewed scope or sample is still needed. No illustrative clinical sample was carried over.

The package uses the existing eight-format vocabulary. The four suggested formats start selected. Learners can change all eight, switch to a crash course or an alternate assessment, edit both scope and formats in the wide review, and return with the selection intact during the page visit. The review stacks its two resource groups on narrow screens and keeps both groups editable. The native dialog supports Escape and restores focus. Institution and code typed into the page describe the learner's context, with the general assessment choices retained pending verified programme and exam coverage. The template accepts individual verified midterm, final, objective or performance assessments as supplied by the server. Combined midterm and final wording requires both verified assessments. No institutional records in this checkout meet the threshold to populate that input.

Existing workspace access, product update and contact routes are available from the course flow. Package selection sends no request and creates no order, quote, entitlement or payment. Pricing and delivery are subject to verification. The homepage, catalogue and institution navigation were outside this change.

With the local app running, `python scripts/check-course-v4-browser.py` exercises all academic routes and the package review at 1440, 1024, 768, 390, 360 and 320 px. It checks the four defaults, zero-selection guard, optional edits, scope/context fallback, modal focus, save and Escape, reflow, and absence of write requests. `ALMANAC_TEST_SCREENSHOTS` saves 1440 and 390 px evidence. The scholarship browser suite expects preview institution marks, so build with `CONTEXT=deploy-preview` before running that suite locally, as its CI workflow does.

Local evidence includes the workspace and V4 browser checks, typecheck, production compilation, preview HTTP guard, and the scholarship browser suite with preview context. In a separate run of the unmodified V8.1 reference at a stable local HTTP origin, a demo package was created in the prototype, daily study time was changed to 45 minutes, and the package was reopened after a full reload with the setting intact. This covers the specific storage scenario recorded as blocked in the supplied reports. It uses prototype browser storage and does not validate application learner persistence. The original reports were left intact.

## E1 answer recovery

The previous answer RPC could insert the same attempt again after a lost response. The workspace now saves uncertain writes before sending them and checks acknowledged history on reconnect or reload. The browser test covers both an accepted write with a lost response and a queue with one acknowledged and one outstanding attempt.

New attempts carry a stable ID. The staging migration keeps the existing RPC signature and permits one row per learner and attempt ID, including when retries arrive concurrently. A Postgres 17 fixture confirmed concurrent and sequential replay, learner separation, invalid-session denial, and legacy writes with historical rows preserved. This migration has only run against the isolated fixture. Whole-field state conflict handling and real hosted learner, entitlement and cross-device tests still require verification.
