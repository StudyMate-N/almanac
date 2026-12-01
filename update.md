# Almanac — Competitive improvement and implementation contract
**Version:** 1.2 · 2026-12-01  
**Status:** Ready for agent execution on unblocked work; decision-gated for commercial launch.  
**Owner:** Founder / product owner. **Audience:** implementation, design, content, QA and release agents.  
**Scope:** Public acquisition → guided discovery → study configuration → learning workspace → evidence of learning → commercial trust. This file is a specification, not authorization to publish, spend, collect payment or make claims.

## 0. Read this first: objective and operating rules

North star: **Make learning feel like an experience worth returning to, not an obligation to complete.** Build inviting, intuitive, rewarding, personal and memorable experiences. Personalization without fragmentation; freedom without confusion.

Benchmark Magoosh's specificity, evidence, product depth and commercial execution; exceed it in syllabus-level personalization, connected multimedia and editorial design where evidence permits. Do not copy its branding, copy, proprietary questions, imagery, user testimonials or guarantees. Do not copy NotebookLM's interface or product naming. Do not pursue breadth at the expense of quality.

- Every requirement ID below is testable. MUST denotes a release gate; SHOULD denotes a recommendation; MAY denotes optional exploration. No scoring away a failed MUST.
- Read AGENTS.md, docs/ALMANAC_PRODUCT_PHILOSOPHY.md and branch-specific rules. Inspect the installed Next.js docs before code edits. Verify current branch, deployment and open PRs. Treat observed paths below as starting points, not assumptions.
- Work in a new feature branch from the verified integration base. Do not overwrite or merge concurrent campaign, media, engineering or contact/compliance PRs. Use one coordinating integration owner; share types/contracts before parallel implementation. Never commit secrets or production learner data.
- Each work package has at most two submitted acceptance attempts. Internal debugging before submission is allowed. Do not count missing founder approval as an implementation failure. No more than two review submissions per package without a new owner-approved scope. Do not deploy to production without explicit authorization.
- All deliverables must be genuine: screenshots from running UI, test logs, approved content inventory, source references and commit SHA. Figma mockups, passing build, or a ready deployment alone do not prove a working flow.
- Prioritize accessibility, factual accuracy, privacy, learner control and real outcomes over engagement, aesthetics or shipping speed when they conflict. No dark patterns, fabricated scarcity or unsupported outcome claims.
- Support studying and legitimate practice, not impersonation, live assessment completion or harvesting restricted exam questions.

## 1. Evidence and baseline (refresh at kickoff)

### Competitor snapshot
Sources accessed 2026-12-01; counts and prices are Magoosh's advertised figures, not independently audited or guaranteed current offers:
- [GRE homepage](https://gre.magoosh.com/): exam-specific proposition, advertised regular entry price $149, interactive sample, AI tutor, testimonials and company-reported 500,000+ GRE purchasers.
- [GRE plans](https://gre.magoosh.com/plans): 1,600+ questions, 290+ video lessons, up to six practice tests, eight licensed official-question sections, schedules and score estimates. Promotions vary; do not use these prices as Almanac pricing.
- [GRE guarantee](https://gre.magoosh.com/score-guarantee): eligibility-bound improvement guarantee. Almanac must not imitate without evidence and approved terms.
- [GRE FAQ](https://gre.magoosh.com/faq) and [reviews](https://gre.magoosh.com/magoosh-review): question refinement, learner feedback and outcome communication.
- [Corporate homepage](https://magoosh.com/): multiple exam entry points; company-reported reach and usage.
Benchmark strengths: clear acquisition path, specificity, sample access, visible content depth, pricing, test preparation, proof, support, analytics. Unknown: competitor authenticated experience, accessibility/performance measurements and internal operational processes. Do not assign fake comparative scores.

### Almanac source of truth
- [Repository](https://github.com/StudyMate-N/almanac), [philosophy](https://github.com/StudyMate-N/almanac/blob/main/docs/ALMANAC_PRODUCT_PHILOSOPHY.md), [README](https://github.com/StudyMate-N/almanac/blob/main/README.md).
- [Published Netlify site](https://almanac-study.netlify.app), site ID c0462460-f265-450b-a38c-023ff0a1e546. On audit, production deploy ID 6b04b2a5555f3d183d90f22d, state ready, branch feat/custom-learning-orders-v1, commit 1f4db5d8f955e959d3df3d4d8dd935c234024a60. Connector verified metadata, not rendered browser behavior. [Baseline commit](https://github.com/StudyMate-N/almanac/commit/1f4db5d8f955e959d3df3d4d8dd935c234024a60). Reconfirm at execution. Do not treat main or a draft Vercel site as production by default.
- Branch files inspected: src/app/page.tsx, src/app/request/page.tsx, src/app/globals.css, package.json. Public copy describes rebuilding, custom orders paused; current CSS uses violet/Bright Bento and Outfit/Plus Jakarta Sans, which diverge from the brand/Figma direction. Existing learner access and private invoices must survive.
- Main README describes Next.js 16, React, TypeScript, Supabase RPC, local cache/sync, stable question/card IDs, ts-fsrs, reviewer approvals, content lint, question rationales, course player, practice/exam simulation, tutor/coach routes. These are implementation leads, not a completed authenticated audit. Main src/content/course.ts marks Advanced Pathophysiology open pilot; Advanced Pharmacology and other subjects coming. Verify approved inventory in the integration branch and actual storage before public claims.
- Figma reference collection: [all explorations](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C). Visual anchors [Today](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=1-3), [Recall](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=1-30), [Understand](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=16-30), [Listen](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=16-54), [Watch](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=24-30), [Grow](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=24-59), [quiet hero A](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=46-187), [art-led hero B](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C?node-id=46-206). Earlier screens are aesthetic references, not pixel-locked specs. Latest request: evolving horizontal visuals communicating institutions, courses and media; the static or single-artwork hero is insufficient. Motion concept is not yet implemented.
- Supplied Almanac_Facebook_Brand_Kit_v1.zip: use original waypoint A and wordmark assets, not approximations. If missing in checkout, request the asset from owner; do not replace it with a fabricated logo.

## 2. Product architecture and availability

Four initial pathways, extensible by configuration: academic exam prep (midterms/finals), certification exam prep (e.g., NCLEX), crash courses, tutoring. The pathways are learner needs, not four mandatory live inventory items. Each uses an appropriate selection from eight study formats. Tutoring is a service, not a media format. Never promise unsupported institution coverage, licensing-exam readiness, tutor response times or availability.

Proposed public labels (use as reversible defaults until owner locks them):

| Purpose | Label | Production mapping |
|---|---|---|
| Understand | Study guides | Reports |
| Understand | Audio lessons | Audio Overview |
| Understand | Video lessons | Video Overview |
| Connect | Study slides | Slide deck |
| Connect | Concept maps | Mind Map |
| Connect | Visual summaries | Infographic |
| Practise | Recall cards | Flashcards |
| Practise | Practice sets | Quiz |

A product can include timed exam simulations in addition to ordinary practice. They are an assessment mode, not a ninth mandatory media format.

Use a typed catalogue as sole source of public availability, counts and offers. Suggested contracts (adapt to existing schema without destructive migration):
- Offering: id, slug, pathway, title, summary, target audience, institution/course reference (optional), scope/blueprint version, status (available/pilot/request/planned/paused), review status, supported formats, prerequisites, price reference (nullable), access duration (nullable), updatedAt.
- Resource: stable id, courseId, objectiveIds, format, title, version, sourceRefs, license/reuse status, asset/checksum, review status, approvedHash, reviewer role, accessibility metadata, duration/size, publication status.
- Institution coverage: institutionId, plain name, course identifier/title, curriculum version/term, verified source, scope, rights, lastVerifiedAt, relationship (independent unless actual authorization), status.
- Learner goal: pathway, course/exam, institution optional, relevant syllabus/blueprint, target date/timezone, weekly minutes, baseline (optional), format preferences, accessibility preferences, consent.
- Study plan: id, revision, goalId, objective IDs, chosen/recommended formats, rationale, tasks/due dates, estimated duration, exclusions and coverage warnings.
- Quote: id, immutable revision, planId, currency, line items, total minor units, access duration, delivery estimate and terms version; expiry; status; audit trail. Server is authoritative. Unknown values stay null, not guessed.
- Claims registry: claim id, exact claim, scope, evidence URL/record, date, owner, approval/expiry, public visibility. Institution names, resource totals, pass rates, testimonials, price and guarantees all governed here.

## 3. Priorities and dependency graph

| Package | Priority | Owner role | Depends on |
|---|---|---|---|
| W0 baseline and release contract | P0 | integration/QA | none |
| W1 design foundation and motion | P0 | design/front-end | W0 |
| W2 homepage + discovery | P0 | public acquisition | W1 + catalogue contract |
| W3 learning configuration + pricing | P0/P1 | product/backend | W0 + owner decisions for live commerce |
| W4 curriculum and content integrity | P0 | academic content/QA | W0 |
| W5 learning workspace and media | P1 | learning front-end | W1 + W4 |
| W6 assessment, planning and mastery | P1 | learning science/backend | W4 + W5 contracts |
| W7 trust, support and measurement | P1 | growth/operations | W2 + W4 |
| W8 security, accessibility, release | P0 cross-cutting | independent QA | all affected packages |

P0 = foundation or release blocker, P1 = next product increment. Phase A: public preview with truthful availability, original brand, working discovery and safe pause. Phase B: approved pilot and self-service dry run. Phase C: commercial activation, new pathways and advanced analytics only when owner decisions, content and operational evidence are ready. Implement modular PRs; never interpret the entire roadmap as one massive unreviewable diff.

## 4. W0 — Baseline and coordination (BASE)

- BASE-01 MUST capture current branch/commit, deploy URL/ID, route inventory, screenshots at 390 and 1440 px, actual availability, current payment pause, content/approval inventory, test/build scripts, active PR overlap. Distinguish source observation from deployed behavior. Record unavailable tools and missing credentials as blocked.
- BASE-02 MUST establish test fixtures: unauthenticated visitor, existing pilot learner, planned course, expired/valid quote, reviewer, cross-tenant user, missing media, slow/offline connection. Synthetic data only; no customer credentials.
- BASE-03 MUST preserve existing content IDs, access codes, invoices, approval hashes, learner progress, offline queue and contact isolation. Capture regression tests before modifying shared paths.
- BASE-04 MUST produce docs/updates/baseline.md and a requirement-to-file ownership matrix. No edits to active unrelated workstreams. Coordinate any overlapping changes via integration owner.

## 5. W1 — Visual identity and motion (DES)

Design precedence: original supplied references and first reviewed Almanac screens > later overcommercialized homepage. The user explicitly rejected design drift. Maintain quiet confidence, intellectual warmth, generosity, art-led composition. Do not make the homepage louder just to display every service.

- DES-01 MUST preserve brand palette: ink #15263B, cobalt #2346ED, coral #FF6847, ivory #F8F5EB, butter #F9DF82. Cobalt for primary action; ink for type; coral/butter as accents, not four saturated service cards. Use contrast-tested derivative tokens where needed and document them. Default calm canvas, intentional whitespace, no gratuitous gradients or generic bento dashboard.
- DES-02 MUST use Contemporary Scholarship as proposed visual baseline: Newsreader for editorial headlines/key ideas, Instrument Sans for interface/actions, Source Sans 3 for long reading. Original wordmark unchanged. Noto Sans Display from brand kit may remain for brand campaign materials, but do not force it into every interface. Record font licensing, self-hosted files, fallback stack, weights and loading behavior. No silent substitution. Suggested ramp: mobile hero 40–48px; desktop 64–80px; body 16–18px; metadata 12–14px; adjust to actual wrapping. Line height ~1.05–1.2 for display, 1.45–1.7 for prose. No clipping at 200% zoom.
- DES-03 MUST make 2 distinct editable hero studies in Figma before implementing full homepage; keep copy, layout and artwork variables controlled enough to explain choices. Review at 390 and 1440; use 320, 768, 1024 for responsive stress. Owner approves hero direction once; agents may refine spacing/legibility without reopening concept. Existing Figma artwork can be reused when rights and assets are available; use Figma AI/other approved design tools for deliberate original imagery, not flattened interface screenshots. Asset manifest must include source, license, size, alt text and export path. No unauthorized paid generation.
- DES-04 MUST implement a stationary hero headline, navigation and CTA, with a living visual aperture. Three narrative families: (1) institutional/course relevance (Chamberlain University, Rasmussen University and expansion institutions in §14.7 only when actual scope is verified), (2) subject progression (e.g., pathophysiology to pharmacology, with availability labels), (3) connected media (audio, video, practice, recall, slides, maps, guides, summaries). Art and contextual captions change together; never present a university logo or implied partnership without permission. If unverified, replace with neutral subject/learner context rather than institutional imagery. Use photographic/editorial subject imagery, real product excerpts or original art; no fabricated seals, interface metrics or university assets.
- DES-05 MUST define deterministic scene order, next/previous and pause/play. Proposed timings: 6–8s per scene, 450–650ms gentle left-to-right translation + crossfade, 16–32px relative motion, opacity/transform only. No full-page layout shift, scrolling hijack, auto-playing sound, rapid flashes or essential information exclusive to a timed slide. Pause on keyboard focus/hover and when hidden; preserve manual pause; respect prefers-reduced-motion with static default and manual instant scene selection. Accessible control names, keyboard operation and labelled active scene; avoid unsolicited live-region chatter. Swipe optional, never sole control. Load first scene eagerly, later assets lazily, reserve dimensions.
- DES-06 MUST use shared visual tokens (color, type, spacing, radius, motion) across public and learning screens with semantic components and clear interaction states. Use high-quality responsive images (AVIF/WebP as appropriate), correct intrinsic dimensions, no visible stretching/pixelation; test DPR 1/2. Preserve existing learner theme until audited; migrate through scoped tokens, not global find/replace.
- DES-07 MUST independently review hierarchy, composition, whitespace, typography, color, sharpness, motion, distinctiveness and actual task clarity. Score each 0=fail, 1=needs improvement, 2=pass; any 0 or unresolved accessibility issue fails; design owner must accept hero before full-page build. Qualitative judgment cannot be replaced by fabricated user preference. Target validation later: ≥80% preference only as an aspirational controlled test, with denominator and method reported.

## 6. W2 — Acquisition, homepage and discovery (PUB)

- PUB-01 MUST answer within first viewport: what Almanac helps with, who it is for, next step. Keep one central proposition, one supporting sentence, one dominant CTA. Candidate copy (not locked): "Study for what comes next." Supporting: personalized preparation, focused study and guidance. Avoid internal rebuild jargon in hero; truthful pause notice belongs by unavailable action, not hidden. While new orders are paused, CTA goes to available course discovery or clearly non-binding product/request preview; never pretend purchases are open.
- PUB-02 MUST show four expandable learning pathways as concise, meaningful links/sections with scope, example, availability and next action. Do not lead with eight tools. Provide dedicated route or functional deep link per pathway; planned routes explain status and offer only owner-approved next actions. No empty links. Existing URLs preserved or redirected correctly.
- PUB-03 MUST demonstrate real learning value with a coherent sample across at least three modes (guide, recall, practice; add media only when reviewed). Use one shared concept and approved/public-preview assets, original question with rationale. Visitor can reveal a card and answer a sample without sign-in or payment; feedback is correct and immediate. Sample progress explicitly illustrative/not persisted unless consented. No fake UI interactions. Link to the appropriate collection.
- PUB-04 MUST redesign catalogue with goal filters, searchable course/exam titles, scope, verified institution filters only where data exists, status, resource formats, approved counts and relevant next action. Show an empty-state and custom request preview when no result. Do not imply pharmacology, NCLEX or university coverage is available if not approved. Validate direct links, filtering, mobile, keyboard and planned/paused states.
- PUB-05 MUST course/pathway detail explain target learner, objective coverage, what is included, representative sample, access/delivery, support and price/status. Separate ready content from custom request. Display reviewed counts from manifest, not hardcoded numbers; 0 or unknown does not become a marketing claim. Include independent-provider disclaimer where relevant.
- PUB-06 MUST include real contact/support route, current terms/privacy, clear next step and existing learner sign-in. Never cross-link unrelated brands. No fabricated proof or disabled/dead CTAs. SEO: canonical title/description, semantic headings, share metadata, index only valid public pages; private learner/quote routes noindex and auth protected.
- PUB-07 MUST run five-second first-impression study when participants available: ask what the product does, who it helps, and what to do next, without prompting. Proposed release evaluation ≥80% correct on all three among ≥10 target participants; report raw counts and limitations. Before study, internal review is provisional, not market validation.

## 7. W3 — Personalization, packages and commerce (CFG)

- CFG-01 MUST implement guided flow: pathway → course/exam and scope → target date/timezone + study capacity → baseline/preferences → recommended mix → editable selection → review scope, delivery and quote/status. Use progressive disclosure; preserve back navigation and draft; validate required fields, impossible dates and capacity. No account required merely to preview unless necessary.
- CFG-02 MUST recommendation be deterministic and explainable in v1: map goal objectives to learning, recall and practice; allocate available minutes with review buffer; explain format fit and gaps. Do not use learning-style stereotypes. If deadline is too close or coverage incomplete, state limitations and suggest narrower scope/longer timeline. Never present recommendation as guaranteed outcome.
- CFG-03 MUST expose all eight formats with clear labels, available/optional/planned statuses, expected outputs and educational guidance. Learner controls selections; warn on removing essential recall/practice or coverage without coercion. Persist versioned plan and selected formats. Missing formats do not silently generate empty resources.
- CFG-04 MUST quote server-side from approved pricing configuration only, with itemized scope, price/currency, access duration, timeline, expiry, taxes/fees as applicable, terms and refund policy. Validate tampered price, quantities, invalid currency, repeated submissions and stale quote. Show quote unavailable if pricing not approved. Use versioned preview pricebook in §14.2; do not publish sandbox figures as live prices.
- CFG-05 MUST keep production new-order checkout paused. Preserve existing private invoices and access; public new-order API remains deterministic no-write checkout_paused (baseline 503, verify exact contract). New flow may be previewed behind feature flag/test environment with synthetic payment. Live payment requires D02 and separate release approval, approved provider/config, signed webhook verification, idempotency, entitlement reconciliation, failure/cancel/refund behavior, no sensitive card data storage. Never mark paid from browser redirect alone. No production migrations or merchant changes without approval.
- CFG-06 MUST cover saved draft, reload, go back, invalid input, unsupported course, unavailable quote, pending payment and existing-user scenarios. Support access-code continuity. Design error/empty/loading states; do not ship happy-path-only screens.

## 8. W4 — Curriculum, content and provenance (CUR)

- CUR-01 MUST pilot a complete bounded nursing exam-prep pack under the institution-specific rollout in §14.3 before expanding. Map every in-scope objective to approved teaching + assessment; mark out-of-scope objectives explicitly. Verify seven-competency baseline against actual target syllabus. For certification, obtain current official exam blueprint and lawful source material; no official affiliation claims. Separate curriculum versions and institutions.
- CUR-02 MUST retain existing course standard where present: topic essential question, 3–5 key points, predict-first prompt, 1–2 checks, explain prompt, relevant reading, concise prose (existing lint ≤600 words), section opener/summary and 10-item section test. Do not lower quality gates to increase counts. Original practice items require defensible correct answer, rationales for options, objective, difficulty rationale and source. Clinical content must be reviewed by qualified personnel; AI is not independent clinical sign-off.
- CUR-03 MUST produce versioned manifest with source/license, objective IDs, author/reviewer role, approval date/hash, asset checksum and publication status. Existing approval rules preserved; content changes invalidate approval. Review bytes/hash for media, not only filename or link. Missing, unapproved, stale or inaccessible media never counts as available; fallback is truthful and usable.
- CUR-04 MUST for each declared available format demonstrate actual render/play/read plus quality review: guide (structured explanation), audio (transcript, timing, intelligible), video (captions, meaningful visuals), slides (logical sequence, accessible text), maps (correct labelled relationships and text equivalent), summaries (accurate visual hierarchy/text equivalent), recall (atomic answer), practice (rationale and feedback). Multiple formats reference the same objective/source; do not create eight independent inconsistent curricula. No generated health misinformation or rights violations. Use production provider artifacts only where export/reuse rights and actual asset bytes verified.
- CUR-05 MUST create quality coverage report: approved objectives/total, counts by format/status, gaps, duplicate and invalid item findings, reviewer evidence, asset checks. Acceptance: 100% of declared in-scope pilot objectives have approved explanation and assessment, 100% published resources approved, zero unresolved critical errors. Use provisional scope-dependent floors in §14.3; do not chase competitor counts blindly.
- CUR-06 SHOULD establish post-publication correction workflow with version history, withdrawal, learner notice for material errors, re-review, source freshness review. Do not copy restricted exam questions or source content without rights.

## 9. W5 — Workspace and eight purpose-built formats (LRN)

- LRN-01 MUST preserve Today/Recall/Explore/Practice/Understand/Listen/Watch/Grow/Begin/Shape design principles. One primary action per screen; easy resume, consistent course navigation, meaningful progress; show empty, loading, missing resource, error, offline and completed states. Do not convert every view into a dashboard.
- LRN-02 MUST course overview list modules/objectives, scope, available formats, time estimate, progress and next step derived from real learner state. Resource library searchable by topic/format. Selecting a resource preserves course context; cross-link to related formats via objective ID.
- LRN-03 MUST reader supports comfortable line length, text sizing, reading progress, save and links to related recall/practice. Recall experience reveal answer, rate recall, persist FSRS-compatible state; never lose review schedule when theme changes. Practice supports accessible selection, rationale after answer, missed/flagged/weak topics, progress and session completion.
- LRN-04 MUST audio/video controls support play/pause, seek, rate, transcript/captions and resume when media is approved. Handle unavailable/corrupt file, offline and missing transcript. No autoplay sound. Audio and video are designed for the medium; no forced generic card layout.
- LRN-05 MUST design and implement slide reader, concept map and visual summary as distinct accessible experiences before advertising them as available. Slides: next/previous, position, keyboard and text outline. Maps: zoom/pan optional, accessible linear relationship view mandatory. Summaries: zoom, legible typography and text equivalent. Preserve progress and related objective links.
- LRN-06 MUST mobile and desktop compositions tested. Existing app routes (/app, /app/courses, /app/learn/[pageId], /app/practice, /app/review, /app/exam/[kind], /app/guide/[moduleId], /app/progress, /app/setup) are starting points; verify routes and do not break old URLs. Maintain access isolation, sync/offline functionality, stable IDs and duplicate-safe completion.

## 10. W6 — Assessment, mastery and learning effectiveness (ASM)

- ASM-01 MUST baseline diagnostic and exam practice cover explicit objective blueprint and report actual item counts, duration and scoring. Distinguish exam simulation from official exam. Timed mode is configurable, accessible and robust to reload; untimed accommodation where appropriate. Do not claim equivalent difficulty or predictive score without validation.
- ASM-02 MUST readiness is initially descriptive: objective coverage, recent independent practice accuracy, recency, unanswered areas and sample size. Show insufficient evidence when appropriate; do not invent pass probabilities. Clearly label estimates and methods. Avoid penalizing learners for choosing an alternative format.
- ASM-03 MUST plan adapts transparently to target date, available time, missed concepts, due recall and completed tasks. Stable schedule, no duplicate tasks; learner can adjust/override. Test timezone/date boundaries, missed session, changed exam date, deadline passed, no data and all objectives complete. No addiction-oriented streak penalties.
- ASM-04 MUST report learning outcomes with consented baseline and post-study assessment using equivalent not identical forms, plus proposed delayed recall (e.g. 7 days) where feasible. Record sample size, completion/attrition, cohort scope and method. Until sufficient validated data, report descriptive results, not causal impact, pass rates or guarantees. Owner approves later predictive model protocol before release.

## 11. W7 — Trust, growth and support (TRU)

- TRU-01 MUST public claims registry drives verified content counts, availability, reviewer credentials (with permission), real testimonials and outcomes. No invented review scores, fake customer imagery, university logos/endorsements or guarantees. Use honest pilot proof: a working sample, transparent curriculum coverage, review method and clear limitations.
- TRU-02 MUST tutoring remains planned/request-only until separate human and AI models in §14.4 meet operational and safety gates. Any AI help identifies itself, cites approved material where possible, signals uncertainty, routes clinical/high-stakes questions appropriately and does not provide live exam answers. Do not promise instant human help or response SLA without evidence.
- TRU-03 MUST instrument privacy-conscious funnel and product events using approved analytics configuration (PostHog if configured): pathway_view, hero_scene_view, sample_started/completed, course_view, plan_started/step_completed, quote_view, order_started/completed (only when enabled), lesson_completed, practice_completed, recall_session_completed, return_visit. Define event version, timestamp, dedupe ID, anonymous/session ID or authorized pseudonymous learner ID, pathway/course/format and status. No emails, free-text health/academic details, credentials or payment secrets in event payload. Honor consent/opt-out; test no collection where disallowed. No production connector changes without approval.
- TRU-04 SHOULD report funnel by cohort, source and device: sample completion, plan start/completion, qualified request conversion, paid conversion once open, learner return, objective coverage, retention assessment. Report denominators and unknowns; no fabricated traffic or engagement. Baseline before selecting growth targets. No manipulative urgency.
- TRU-05 MUST provide visible support, understandable policies and contact separation. Regression test official support destinations and legacy invoice continuity. Ensure campaign wording reflects the same actual offering statuses as catalogue.

## 12. W8 — Quality and release gates (QA)

All affected MUSTs pass before package acceptance. A blocked item is not pass. Product release requires all release-critical gates and owner approval; feature-flagged planned work may be excluded explicitly.

| Gate | Acceptance/evidence |
|---|---|
| Build | Clean install with lockfile, existing npm run typecheck + npm run build (record exit codes), actual test commands; no new unresolved TS/build failures. Add focused unit/integration/browser tests where absent; do not invent scripts. |
| Functional | Test public browse → sample → configure → review (paused state); existing learner resume → read → recall → practice → progress; reviewer approval change; unavailable media; all links and status paths. Use synthetic test accounts. |
| Visual | Screenshots of each changed route at 320, 390, 768, 1024, 1440 widths (and tablet/desktop as relevant), normal/long text, error/empty/loading; no horizontal scroll, clipping, overlaps, illegible type, unapproved visual drift; inspect screenshots rather than merely producing them. |
| Accessibility | WCAG 2.2 AA target: contrast ≥4.5:1 normal / ≥3:1 large text, meaningful non-text controls contrast, keyboard and visible focus, headings/labels, reduced motion, media captions/transcripts, screen-reader smoke, 200% zoom/reflow and target sizes (WCAG minimum 24 CSS px with applicable exceptions; prefer ≥44 px primary touch targets). Automated scan + manual checks; no unresolved A/AA failure. |
| Performance | Target p75 field LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 when data exists. Preview proxy: median of 3 reproducible mobile Lighthouse runs with LCP ≤2.5s, CLS ≤0.1; report TBT as proxy, not INP. Set environment/network/device, no fabricated scores. Optimize fonts/hero first, defer scenes and media, reserve layout. Field metrics unavailable = unmeasured, not pass. |
| Data/security | Test authorization and tenant isolation server-side, direct URL access, stale/invalid tokens, XSS-safe content rendering, validation, idempotency, no secrets/PII in logs, RLS/RPC checks and least privilege. No high/critical findings. Never use production PII as fixture. |
| Educational | Versioned curriculum coverage and approval manifest, 100% declared pilot scope coverage with approved learning+assessment, 100% public content approved, no unauthorized media/exam items, clinical review evidence. |
| Commerce | Existing invoices and learner access unaffected; new order pause no-write regression; if activation separately authorized, sandbox webhook/payment/entitlement/refund and reconciliation tests first. |
| Deployment | Preview on correct Netlify project; record commit/URL/deploy ID, smoke actual deployed pages with browser and network logs. Production promotion separately approved; preserve previous deploy for rollback. Do not expose protected preview access or credentials. |

Reference standards: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Core Web Vitals](https://web.dev/articles/vitals). Targets are proposed engineering gates, not existing measured performance. If a browser, credential or test environment is unavailable, document exact blocker and request authorized access; never substitute a screenshot from Figma for deployed test evidence.

## 13. Two-attempt execution protocol (mandatory)

**Before attempt 1**: read full spec, reconcile branch/PR overlap, identify requirement IDs, dependency status, owner decisions, affected routes/data and tests. Publish a one-page preflight and explicit acceptance checklist. Ask only unresolved blocking questions; use reversible defaults below. Establish baseline and test plan before code. Build within package scope, run all gates, fix defects internally. Submit only when evidence is complete.

**Attempt 1 submission**: PR with scope, requirement matrix, screenshots, commands/results, commit, preview URL, known limitations and rollback. Independent QA verifies directly (not self-attestation). Reviewer returns one consolidated defect list with severity, requirement ID, reproduction, expected/actual, and exact acceptance test. No new preferences disguised as defects; changed scope becomes new package.

**Attempt 2**: address all consolidated defects in one corrective pass; rerun failed tests plus affected regression suite. Re-submit evidence and diff summary. If any MUST remains failed, stop the package, do not merge/deploy, produce escalation with root cause, exact blocker, bounded options and recommended owner decision. No third blind iteration. Reopened work requires revised scope or approval. Two attempts is a process constraint, not a guarantee of success.

Statuses: NOT_STARTED, IN_PROGRESS, BLOCKED, READY_FOR_REVIEW, FAIL, PASS, DEFERRED (approved only). Acceptance matrix columns: requirement ID | owner | status | attempt | test ID | evidence path/URL | reviewer | notes. Store in docs/updates/<package>/acceptance.md. Store non-sensitive screenshots and logs adjacent or link CI artifacts. A PASS must include independently reproducible evidence; no percentage-based override of a failed MUST.

**Handoff template** (each package):
- baseline SHA / feature SHA / PR / preview deployment ID
- requirement IDs and status; changed files/routes; dependencies
- commands and exact result; screenshot/test artifact links
- accessibility, security, content, performance findings as applicable
- unresolved owner decisions; deviations from spec and rationale
- rollback plan and remaining risks; attempt number; independent reviewer decision

## 14. Owner decision register — revision 1.1 (2026-12-01)

All six owner responses are recorded below. Delegated decisions are actionable preview/research specifications, not permission to activate payment, publish unverified resources, recruit tutors or make outcome claims. This section supersedes conflicting provisional defaults elsewhere; all release gates and the two-attempt protocol remain.

| ID | Owner response (verbatim) | Resolution | Remaining gate |
|---|---|---|---|
| D01 | Retain Contemporary Scholarship. Continue artistic exploration before final approval. | Typography locked; art/copy exploratory. | Final hero approval and original brand assets. |
| D02 | Decide based on market standards | Pricing delegated; preview tariff below. | Cost validation, merchant, legal terms, explicit checkout reactivation. |
| D03 | Exam prep packs for chamberlain nursing, Rasmussen. Review the curriculum from bsn to dnp. | Initial market locked; full nursing curriculum inventory BSN through DNP. | Current version-specific scope and qualified review for each released pack. |
| D04 | Chamberlain nursing  Ramussen Nursing | Chamberlain University and Rasmussen University are core targets; expansion authorized under §14.7. | Verified coverage and usage rights; no affiliation claim. |
| D05 | Both. Separated. Wyzant model | Distinct human marketplace and AI tutor. | Tutor supply, legal, payout, safety and booking feasibility. |
| D06 | Decide based on positioning | Outcomes framework delegated; protocol below. | Consent, adequate evidence and claims approval. |

### 14.1 D01 — Design contract

DES-08 MUST retain Newsreader, Instrument Sans and Source Sans 3 as the Contemporary Scholarship system. Use original brand mark and palette; maintain visual restraint. Do not revert to the rejected louder card-led homepage. Two editable hero studies, one fixed proposition and primary action, horizontal scene transitions illustrating verified nursing course relevance and actual learning formats. Use neutral imagery when school-specific scope is not verified; never fabricate school seals or affiliations. Test 390/1440 and responsive widths; final hero selection by owner precedes full-page design. Typography need not be reapproved. Existing Figma anchors and DES-01–07 remain controlling.

### 14.2 D02 — Market-informed pricing decision

Market research snapshot 2026-12-01, USD:
- [SimpleNursing](https://simplenursing.com/pricing/): fetched snapshot advertises nursing school monthly from $34 and NCLEX monthly from $89, with discounted longer commitments; current search snippets show different promotional entry prices. Refresh before commercial publication.
- [NURSING.com](https://nursing.com/pricing/): broad nursing and licensing resource bundles distinguished by access duration, including installment options. Compare total cost rather than installment amount.
- [Wyzant nursing tutors](https://www.wyzant.com/tutors/nursing): advertised $35–60/hour average; [NCLEX tutoring](https://www.wyzant.com/lp/NCLEX_tutors.aspx): $40–65/hour.
- [Wyzant tutor fee](https://support.wyzant.com/tutors/tutor-payments/what-is-the-fee-structure-for-tutors-listed-on-wyzant/): standard 25% deduction from posted tutor rate; [student service fee](https://support.wyzant.com/students-parents/student-billing/what-is-the-service-fee/): 9% extra. Benchmark, not a requirement to copy.
- Magoosh is the commercial clarity benchmark, not a like-for-like nursing SKU. Almanac competes on verified course alignment rather than the sheer size of a general library.

Initial delegated pricing decision for **sandbox/preview only**; values are test hypotheses, not measured market-clearing prices or active offers.

| SKU | Scope and access | Price USD |
|---|---|---:|
| SAMPLE | Approved representative guide, recall and practice | 0 |
| EXAM_FOCUS | One bounded midterm or final, 30 days from activation | 29 |
| EXAM_PLUS | Same exam scope, richer approved media and practice, 45 days | 49 |
| COURSE_PAIR | Midterm and final for one course, 90 days | 79 |
| CUSTOM_PACK | New scoped curriculum mapping and production, access as quoted | From 99, quote only |
| CERT_PREP | Validated certification scope, 90 days | 149 candidate, planned |
| CRASH_COURSE | Bounded subject, 30 days | 59 candidate, planned |
| AI_TUTOR | Separate course-grounded AI support, 30 days, disclosed usage cap | 15 candidate, planned |
| HUMAN_TUTOR | Tutor-selected hourly rate, time-based billing | 35–60/h nursing; 40–65/h NCLEX guidance |

Core packs include an approved guide, recall, practice, diagnostic and revision plan; Plus adds approved media as appropriate. Show exact inclusions before quote; do not claim all eight formats for every pack. No recurring billing in initial ready-pack SKU; future AI renewal requires explicit opt-in. Custom production turnaround may be estimated at 3/7/14 days internally, but quote only after capacity confirmation. Ready packs activate only after verified entitlement. No score guarantees.

CFG-07 MUST implement versioned server-side pricebook, SKU, scope, access duration, currency minor units, fees/taxes, expiry, entitlement and terms version. Validate tampering, stale quotes, duplicates and rounding. Before activation estimate contribution per SKU after amortized content/review, compute, hosting, payment, refund and support costs; proposed ≥50% ready-pack contribution target, not a measured result. If cost is excessive adjust price/scope or defer; never lower academic standards. Record cost assumptions and sensitivity.
CFG-08 MUST disclose cancellation/refund terms and ready/custom distinction before purchase. Proposed policy: refund duplicate charges, failed fulfillment and material misdescription; evaluate unused access and custom work according to applicable law; no waiver of statutory rights. Final terms/tax/merchant review required. CREEM prior selection is not proof of marketplace payout capability. Preserve live no-write checkout pause until explicit activation approval; all preview payments synthetic.

### 14.3 D03/D04 — Curriculum inventory and launch plan

Official research index (2026-12-01):
- Chamberlain [curriculum and catalogs](https://www.chamberlain.edu/academic-resources/curriculum-and-catalogs), [BSN](https://www.chamberlain.edu/academic-resources/bsn-3-year-curriculum), [MSN-NP](https://www.chamberlain.edu/academic-resources/msn-np-curriculum-grid), [DNP](https://www.chamberlain.edu/academic-resources/dnp-doctor-of-nursing-practice), [programs](https://www.chamberlain.edu/programs). Catalog index advertises BSN effective August 2026 and DNP effective July 2026, while fetched grids show older January 2026/2024 versions. Treat anchors as discovery evidence until verified against latest applicable cohort.
- Rasmussen [catalog](https://www.rasmussen.edu/degrees/course-catalog/), [2026–27 School of Nursing](https://catalog.apus.edu/rasmussen/academic-schools/school-of-nursing/), [NUR descriptions](https://catalog.apus.edu/rasmussen/academic-programs/course-descriptions/course-listing/rasmussen/nur/), [NGR descriptions](https://catalog.apus.edu/rasmussen/academic-programs/course-descriptions/course-listing/rasmussen/ngr/), [MSN](https://catalog.apus.edu/rasmussen/academic-programs/masters/master-of-science-in-nursing/), [MSN-NP](https://catalog.apus.edu/rasmussen/academic-programs/masters/master-of-science-in-nursing-nurse-practitioner/), [DNP](https://www.rasmussen.edu/degrees/nursing/doctor-nursing-practice/). RN-BSN refreshed in 2026; verify effective quarter. Some official catalog pages could not be fully opened in initial research; this is a partial source review, not completed inventory.

| Institution / level | Research anchors (not live products or equivalence claims) | Priority |
|---|---|---|
| Chamberlain BSN | NR-283 Pathophysiology; NR-293 Pharmacology for Nursing Practice; NR-224/226 Fundamentals; NR-302/304 Health Assessment; NR-324/325 Adult Health; NR-326 Mental Health; NR-327 Maternal-Child; NR-328 Pediatric; NR-341 Complex Adult Health | Wave 1 patho/pharm, then adult health/fundamentals |
| Chamberlain RN-BSN | Current bridge/RN-BSN pathways; EBP, community/population health, leadership, capstone theory | Wave 2 |
| Chamberlain MSN/NP | NR-507 Advanced Pathophysiology; NR-565 Advanced Pharmacology Fundamentals; NR-509 Advanced Physical Assessment; track-specific pharmacology and diagnosis/management | Wave 1 advanced patho/pharm, then assessment |
| Chamberlain DNP | Leadership, quality/safety, evidence translation, informatics, population health, fiscal/project management; NR-711/730 older-grid anchors | Wave 3 theory support |
| Rasmussen BSN | NUR2063 Essentials of Pathophysiology; NUR2474 Pharmacology for Professional Nursing; NUR2180 Physical Assessment; NUR2356/2392 Multidimensional Care I/II; verify exact program membership | Wave 1 patho/pharm, then MDC |
| Rasmussen RN-BSN | Refreshed 2026 curriculum; population health, EBP, leadership, capstone theory | Wave 2 |
| Rasmussen MSN/NP | NGR5149 Advanced Pathophysiology Across the Lifespan; NGR5172 Advanced Pharmacology Across the Lifespan; verify assessment, NP and professional specialties | Wave 1 advanced patho/pharm, then assessment |
| Rasmussen DNP | Retrieve doctoral course list; evidence translation, quality improvement, systems leadership and project theory; no guessed codes | Wave 3 theory support |

CUR-07 MUST deliver versioned curriculum inventory for BOTH institutions BSN through DNP, including RN-BSN, relevant bridge/options, MSN professional and NP tracks. Identify but exclude LPN/ADN and post-graduate certificates from first release unless expanded. Output CSV/JSON with institution, program, track, campus/format where applicable, catalog year/effective term, official course code/title, credits, prerequisites, theory/clinical/project classification, source URL, evidence date, mapping confidence, exam relevance, approval and availability. Every row sourced or explicitly unresolved. Report denominator from official catalog, discovered/verified/unresolved/excluded counts per program and reasons. No invented week/assessment mappings. Recheck source dates on every pack revision.
CUR-08 MUST rank opportunities by approved-content reuse, exam relevance, observed demand, verifiable scope and reviewer capacity. Start with undergraduate pathophysiology, undergraduate pharmacology, advanced pathophysiology, advanced pharmacology; qualify one bounded pack first, then replicate only verified institution-specific variants. Shared subject modules are allowed, institution/exam mapping stays version-specific. Existing pilot is not automatically aligned. Where syllabus or exam scope is unknown, offer explicitly bounded topic study or request authorized syllabus, not a falsely labeled midterm/final pack. DNP/RN-BSN project-heavy courses receive theory study/tutoring, not invented exam products or completed graded projects/practica.
CUR-09 MUST each released exam pack contain objective map, topic guide, recall, original application practice, baseline/post-study checks, revision plan, sources/version, qualified signoff. Proposed production floor for a bounded exam: 30 unique practice items, 30 recall prompts, two equivalent 15-item checks separate from practice pool. Increase where scope demands; no padding or copied exam items. If inappropriate revise declared scope and document rationale before implementation. All eight formats remain available categories, not a requirement to create all for every pack. 100% declared objectives receive approved explanation and assessment.
PUB-08 MUST catalogue support school → degree/track → course → exam scope → available pack. Verified availability/counts only. Homepage school names require verified corresponding scope and independent-supplement disclaimer. No logos, seals, official uniforms or institutional imagery without rights; no implied endorsement or actual exam access. Strathmore remains outside the current nursing cohort; additional US institutions authorized in §14.7 enter staged research, not automatic launch.

### 14.4 D05 — Separate tutoring products

**Human Tutor Marketplace (Wyzant-inspired):** browse/filter by subject, level, verified qualifications, institution expertise, rate, availability and language; tutor sets rate and schedule; profile, request/booking, confirmation, cancellation/reschedule, secure session link, completion, invoice/payout, dispute/refund, verified-session review. Vet identity/credentials, subject competence, safeguarding, academic integrity before listing; publish profiles with consent only. No unverified SLA or availability promises.

**AI Tutor:** independent entry point, entitlement, pricing and chat experience; label AI clearly, ground explanations in approved objective-linked resources, cite material, teach Socratically, offer original practice and gap remediation. Signal uncertainty and safe fallback, optional human handoff with consent. No simulated human credentials, fabricated citations, patient-specific clinical advice or active exam assistance. No automatic sharing of conversations.

TRU-06 MUST separate navigation, entitlements, booking and AI usage. Suggested human states: tutor draft/vetted/active/suspended; booking requested/confirmed/completed/cancelled/disputed; payment pending/verified/settlement-eligible/refunded. Test double bookings, timezones, direct URL access and cross-tenant isolation. Sandbox only until qualification, scheduling, safeguarding, privacy, tax, marketplace settlement and worker classification requirements are met. No production recruitment or payment without authorization.
TRU-07 MUST model transparent preview economics: tutor sets posted rate, candidate 20% platform deduction and no separate student service fee (compare Wyzant's 25% and 9%). Show full rate, applicable taxes, agreed cancellation policy and net payout; use minor units, test rounding/refund/idempotency and no double settlement. Validate unit economics and provider support before activation. AI fees and human balances separate.

### 14.5 D06 — Outcome measurement and positioning

Positioning: course-aligned exam preparation and meaningful understanding. Never promise pass rates or addictive engagement.

| Metric | Definition / proposed rule |
|---|---|
| Objective coverage | 100% approved explanation and assessment for declared scope; release gate |
| Learning gain | Paired post-check minus baseline percentage points on equivalent forms; report distribution and sample |
| Retention | Equivalent delayed check at 7 days where consented; report attrition |
| Readiness | Coverage + recent independent accuracy + recency + unanswered topics; descriptive, no pass prediction |
| Efficiency | Active study time and self-reported time-to-understanding, distinguish the two |
| Confidence | Pre/post 1–5 self-rating, separate from knowledge gain |
| Activation | Sample completion or first meaningful task; report time/drop-off |
| Experience | Five philosophy tests through observed tasks, survey/interviews |
| Commercial | View → sample → plan → qualified request → payment when open; denominators and course segments |

ASM-05 MUST obtain consent for pilot; target ≥20 paired completions per initial pack as exploratory planning goal, not a statistically validated threshold. Record dates, scope, form construction, all paired participants, missing data and bias. No causal claim or school-wide extrapolation. Grades optional self-report and protected; external testimonials/outcome claims require permission and substantiation. Proposed raw analytics retention 90 days then aggregate, subject to privacy review; implement consent/opt-out and deletion. Synthetic analytics until configuration approved.

### 14.6 Work authorization and remaining gates

Proceed on W0 baseline; W1 art studies; W2 nursing discovery/sample; W3 sandbox plan/pricebook; W4 official curriculum inventory and bounded pack development; W5/W6 pilot experiences; W7 sandbox tutoring/measurement contracts. No repeated questions about typography, first institutions, separate tutor model or outcome framework. Existing two-attempt acceptance protocol applies.

Open: final hero approval; complete current curriculum inventory, precise course/exam scopes and review capacity; original logo asset location and school image rights; real cost model, tax/refund/legal policies, merchant/payout eligibility and explicit checkout reactivation; tutor staffing/vetting and booking policies; consent/retention approval. These are gates for dependent work, not blockers for unrelated research or preview implementation.

### 14.7 — Institutional expansion and assessment-driven market selection (owner direction, 2026-12-01)

The owner expands the initial institutional research beyond Chamberlain and Rasmussen, especially to institutions with documented secure/proctored assessments and overlapping nursing curricula. Chamberlain and Rasmussen remain core launch research targets; nine additional institutions enter a staged evidence and mapping queue. Target is independent preparation BEFORE assessments, not assistance during exams. Proctoring is a legitimate preparation-need indicator, not proof of demand, a reason to circumvent controls, or a claim that all courses are proctored.

#### Official evidence register (research snapshot 2026-12-01)

Evidence levels: E1 = official assessment policy or program statement explicitly documents proctoring in relevant program or course family; E2 = institution-level policy only, course linkage pending; E0 = overlapping curriculum, relevant proctoring not yet established. No row is an approved sellable pack. A dated current policy is not evidence of a newly introduced or stricter policy unless a prior version or explicit change notice supports that conclusion. Search snippets that could not be reopened must be marked provisional in the execution evidence register.

| Institution | Scope and overlap anchors | Assessment evidence and source | Research priority |
|---|---|---|---|
| Chamberlain University | Original BSN–DNP scope; advanced practice clinical sciences | E1: [MSN FNP program](https://www.chamberlain.edu/nursing-programs/master-of-science-in-nursing/fnp-family-nurse-practitioner) describes remote proctoring. [RN-BSN page](https://www.chamberlain.edu/nursing-programs/rn-to-bsn) says no proctored exam windows; do NOT generalize NP policy to RN-BSN. | Core |
| Rasmussen University | Original BSN–DNP scope; prelicensure nursing clinical judgment and graduate 3P | E1 provisional: [Nursing Success Resources CJE](https://guides.rasmussen.edu/c.php?g=1399659&p=11615667) search excerpt documents proctored benchmark plus remediation; full page fetch failed, reverify. | Core |
| Western Governors University | [Prelicensure BSN](https://www.wgu.edu/online-nursing-health-degrees/rn-prelicensure-nursing-bachelors-program.html), [MSN FNP](https://www.wgu.edu/online-nursing-health-degrees/family-nurse-practitioner-masters.html); pathophysiology, pharmacology, assessment | E2: [competency and assessment policy](https://www.wgu.edu/student-experience/how-you-learn/scheduling.html) documents remotely proctored objective assessments, but not every course uses objective assessments. Identify OA versus performance assessment and exact competency version. | High; reuse existing WGU pilot where approved |
| University of Texas at Arlington | [2026–27 BSN](https://catalog.uta.edu/nursing/undergraduate/bsn/), [MSN FNP](https://academicpartnerships.uta.edu/healthcare-nursing-online-programs/msn/fnp/); NURS 3365 pharmacology, 3366 pathophysiology, 5315 advanced pathophysiology, 5334 advanced pharmacology (verify version) | E1: [undergraduate nursing](https://www.uta.edu/academics/schools-colleges/conhi/academics/undergrad-nursing) identifies proctored testing; [graduate student policies](https://www.uta.edu/academics/schools-colleges/conhi/academics/grad-nursing/msn-pmc-student) document secure examination requirements. | High |
| Herzing University | [Online nursing pathways](https://www.herzing.edu/nursing-programs/online), [MSN FNP](https://www.herzing.edu/nursing/msn-family-nurse-practitioner-program): NU 621 advanced pathophysiology, NU 636 advanced pharmacology (verify version); [WHNP program](https://www.herzing.edu/nursing/whnp-programs) names clinical proficiency exam following 3P courses | E2: [online proctoring](https://www.herzing.edu/online-proctoring) states proctored exams throughout curriculum; verify program-specific handbook and assessments. [3P educational overview](https://www.herzing.edu/blog/what-3-ps-exam-and-how-can-i-pass) supports shared graduate foundational subjects. | High |
| University of Southern Indiana | [BSN](https://www.usi.edu/academics/undergraduate/nursing-bsn), [MSN AGACNP](https://www.usi.edu/academics/graduate/master-of-science-in-nursing-adult-gerontology-acute-care-nurse-practitioner): NRSG 621 advanced pathophysiology, 622 advanced pharmacology; assessment code needs verification | E1: [graduate exam policy](https://www.usi.edu/health/graduate-nursing-program/graduate-nursing-handbook/academic-advising-and-graduate-nursing-policies/online-exam-policy) describes possible proctoring, required 3P diagnostic and predictor exams. Older fetched policy uses NURS 617/622/618; current search excerpt uses NRSG 621/622/623. Reconcile codes. [BSN examination policy](https://webprod.usi.edu/health/nursing/bsn-undergraduate-student-handbook/examination-and-test-review-policy) search excerpt announces ExamSoft secure testing in all prelicensure courses effective Spring 2027; future change, full fetch not yet verified. | High |
| Vanderbilt University | [MSN/PMC handbook](https://nursing.vanderbilt.edu/current-students/vusn-student-handbook/msn/), [June 24 2026 curriculum revisions](https://nursing.vanderbilt.edu/news/2026/06/24/tailored-learning-at-vusn/) identify advanced pathophysiology, pharmacology and assessment common core | E1: [proctoring FAQ](https://nursing.vanderbilt.edu/news/2024/08/04/proctoring-faqs/) identifies closed-book core tests; [March 2 2026 online exam policy](https://nursing.vanderbilt.edu/news/2026/03/02/online-exam-policy/) search result documents proctoring rules, full fetch unavailable. Publication date does not establish first adoption. | High |
| University of Arizona | Undergraduate clinical sciences; pharmacology, pathophysiology, assessment, fundamentals, medical-surgical, pediatric, maternal and mental health | E1: [College of Nursing benchmark policy](https://nursing.arizona.edu/resources/policies-procedures/college-nursing-benchmark-policy) explicitly documents proctored benchmark exams, subject areas, required completion/remediation, readiness exam. Use only public subject-level parameters; original independent practice items. | High |
| Johns Hopkins University | [Entry MSN](https://nursing.jhu.edu/programs/masters-entry/), [DNP FNP](https://nursing.jhu.edu/programs/doctoral/msn-dnp/dnp-family/) and APRN tracks; entry and advanced pathophysiology/pharmacology | E1: [2026–27 nursing examination policy](https://e-catalogue.jhu.edu/nursing/policies/examination/) requires designated remote service for exams that require remote proctoring; not all exams. | Secondary |
| Washington State University | Prelicensure BSN pharmacology, fundamentals, med-surg, pediatrics, OB and psychiatric nursing | E1: [ATI standardized course exams policy](https://nursing.wsu.edu/student-policies-procedures/ati-standardized-course-exams-policy/) documents standardized testing and proctored assessment remediation. | Secondary |
| Walden University | [MSN nursing](https://academics.waldenu.edu/catalog/nursing/master-science/nursing), [DNP](https://academics.waldenu.edu/catalog/nursing/doctor/nursing-practice): NURS 6501 advanced pathophysiology, NURS 6521 advanced pharmacology, NURS 6512 assessment (verify cohort/code prefixes) | E0: official nursing curriculum found; relevant current proctoring policy not established. Do not market as proctored-exam target until verified. | Research priority |

Additional watchlist (not among the 11 initial targets): Texas A&M International University [Fall 2026 NURS 5332 public syllabus](https://catalog.tamiu.edu/syllabi/2026-fall/nurs-5332-181-19275/index.html) documents proctored major examinations; [Boise State graduate online testing integrity](https://www.boisestate.edu/nursing/student-resources/son-student-policy-manual/section-4-son-graduate-programs-policies/online-testing-integrity-policy-grad-05/) documents graduate proctoring; [St. Thomas University 2026–27 nursing handbook](https://nursinghelp.stu.edu/hc/en-us/articles/54981538294939-2026-2027-Undergraduate-Nursing-Student-Handbook-Full-Version) documents online proctored exam rules. Map curriculum overlap and verify scope before promotion to active research cohort.

#### Product architecture: shared subject core + institution-specific mappings

CUR-10 MUST implement normalized reusable subject core separate from institutional packs. Suggested identifiers: UG-PATHO, UG-PHARM, UG-ASSESS, UG-FUND, UG-MEDSURG, UG-MATERNAL, UG-PEDS, UG-MENTAL, UG-DOSAGE, APRN-PATHO, APRN-PHARM, APRN-ASSESS, APRN-3P. Each objective has stable id, level, source/review/version and content dependencies. Each institutional mapping references subject objectives with match type exact/partial/gap, rationale, curriculum effective term, assessment kind, evidence and reviewer approval. Never automatically equate undergraduate and graduate level or course names/codes across schools. Material revision invalidates affected mappings and packs, not unrelated content. Preserve learner progress via existing stable IDs. Avoid duplicating content simply to create another school SKU.

CUR-11 MUST add assessment evidence registry fields: institution/program/track/course, assessment kind (midterm/final/unit/OA/benchmark/3P/predictor/other), required/conditional/unknown, proctoring status (confirmed program/confirmed course/institution-level only/unknown/not required), evidence level, official policy URL, publication/effective date (null if unknown), observed date, prior policy/change evidence, exact scoped claim, verification status, curriculum source and scope. Do not store exam questions, access credentials, security configurations or unauthorized assessment material. No automated claims of newly tightened proctoring. Recheck official sources before launch and on syllabus changes. Where full source inaccessible, keep provisional.

CUR-12 MUST prioritize a complete bounded core pack first, then map across the active cohort. Run a documented scorecard (0–2 per dimension, unknown is not a positive score): verified assessment relevance, objective overlap, curriculum evidence quality/currentness, validated prospective demand, reviewer capacity, and incremental production effort (2 = low effort). Record rationale and source; no fabricated enrolment estimates or demand. Rank only after scoring, with evidence gaps explicit. Require approved course-level mapping, exact authorized exam scope where marketed as exam-specific, and qualified review for every variant. Initial goal: inventory all 11 institutions at program and priority-course level; full BSN–DNP extraction remains mandatory for Chamberlain/Rasmussen; expansion schools progressively map relevant degrees and tracks, not assume all have DNP. Require all source links/versions and unresolved flags, 100% declared scope coverage before listing as available.

ASM-06 MUST distinguish product forms:
- Academic Exam Focus/Plus: bounded midterm, final or unit scope where verified.
- Competency preparation: objective-based independent practice and diagnostic for WGU or similar programs; no restricted OA replicas or claims of real-item access.
- Clinical judgment/benchmark preparation: independent topic mastery, case reasoning, remediation and original practice aligned to public subject standards; not official ATI/HESI/Lippincott exams, question banks or leaked materials.
- Graduate 3P collection: advanced pathophysiology + pharmacology + assessment, integrated cases and diagnostic; release only where all three scope mappings and review are complete.
- Certification preparation: separate current official exam blueprint and licensed/original resources; no claim of exact exam questions or guarantees.
Use existing preview pricebook for single bounded packs; 3P or multi-course bundles require costed quote/approved SKU, no invented published price. Timed closed-book practice mode is voluntary, accessible, and independent of any real exam. No surveillance implementation necessary.

PUB-09 MUST build discovery around verified school → degree/track → course → assessment type → available pack, with a cross-institution subject route for learners not yet mapped. Publicly list only available/reviewed packs; planned schools may appear as explicit interest/request options when approved, never as established coverage. Homepage motion may use neutral subject illustrations or approved school-name captions, not logos/affiliations without rights. Marketing messaging emphasizes confidence, independent preparation, concept mastery and learning under exam conditions, never fearmongering or bypassing proctoring. Validate with consented interest signals, sample completion and qualified requests, not unauthorized student data or outreach. No new checkout activation.

#### Execution sequence and acceptance

Wave A: Chamberlain/Rasmussen + WGU, UTA, Herzing, USI, Vanderbilt, Arizona evidence inventory in parallel. Qualify one pathophysiology or pharmacology pack and independent sample; validate shared-objective reuse on at least two additional institutional mappings (not launch until each passes). Wave B: Johns Hopkins, WSU and Walden research; Walden remains E0 until proctor evidence verified. Wave C: 3P, clinical judgment, competency and licensing exam variants after blueprint/coverage validation; additional watchlist after review.

Deliverables: docs/updates/curriculum/institutions.csv (11 target rows + watchlist distinguished), assessment-evidence.csv, course-inventory.csv, objective-crosswalk.csv, opportunity-ranking.md, pack-readiness.md; source links, date/version and explicit unknown fields. Agents may choose equivalent paths under same directory with manifest. Acceptance: all 11 targets represented, no false proctoring scope or availability, no unlabeled unsupported fields, two approved crosswalks for one bounded shared core before expansion, no duplicate content counted as new, reviewer signoff per published pack, no changes to live checkout. Two-attempt protocol in §13 remains.

## 15. Definition of successful rollout

A visitor can immediately understand which learning milestone Almanac supports, see a genuinely useful approved sample, discover truthful course availability and select a coherent study plan. An existing learner can return safely and continue meaningful learning across available formats. The experience feels visually alive without distraction and distinctly Almanac without copying the competitor or production tool. A commercial transaction is enabled only when the service, pricing, entitlement, support and safety controls are operationally verified. Each work package passes all applicable MUSTs within at most two submitted review attempts, or is honestly escalated.

**No application code, production configuration, deployment or checkout change is authorized by this document alone.**
