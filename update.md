# Almanac — Competitive improvement and implementation contract
**Version:** 1.0 · 2026-12-01  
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
- DES-04 MUST implement a stationary hero headline, navigation and CTA, with a living visual aperture. Three narrative families: (1) institutional/course relevance (Strathmore University, Chamberlain University only when actual scope is verified), (2) subject progression (e.g., pathophysiology to pharmacology, with availability labels), (3) connected media (audio, video, practice, recall, slides, maps, guides, summaries). Art and contextual captions change together; never present a university logo or implied partnership without permission. If unverified, replace with neutral subject/learner context rather than institutional imagery. Use photographic/editorial subject imagery, real product excerpts or original art; no fabricated seals, interface metrics or university assets.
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
- CFG-04 MUST quote server-side from approved pricing configuration only, with itemized scope, price/currency, access duration, timeline, expiry, taxes/fees as applicable, terms and refund policy. Validate tampered price, quantities, invalid currency, repeated submissions and stale quote. Show quote unavailable if pricing not approved. No hardcoded old $399/$149 price; competitor prices are not Almanac prices.
- CFG-05 MUST keep production new-order checkout paused. Preserve existing private invoices and access; public new-order API remains deterministic no-write checkout_paused (baseline 503, verify exact contract). New flow may be previewed behind feature flag/test environment with synthetic payment. Live payment requires D02 and separate release approval, approved provider/config, signed webhook verification, idempotency, entitlement reconciliation, failure/cancel/refund behavior, no sensitive card data storage. Never mark paid from browser redirect alone. No production migrations or merchant changes without approval.
- CFG-06 MUST cover saved draft, reload, go back, invalid input, unsupported course, unavailable quote, pending payment and existing-user scenarios. Support access-code continuity. Design error/empty/loading states; do not ship happy-path-only screens.

## 8. W4 — Curriculum, content and provenance (CUR)

- CUR-01 MUST pilot a complete bounded Advanced Pathophysiology scope before expanding. Map every in-scope objective to approved teaching + assessment; mark out-of-scope objectives explicitly. Verify seven-competency baseline against actual target syllabus. For certification, obtain current official exam blueprint and lawful source material; no official affiliation claims. Separate curriculum versions and institutions.
- CUR-02 MUST retain existing course standard where present: topic essential question, 3–5 key points, predict-first prompt, 1–2 checks, explain prompt, relevant reading, concise prose (existing lint ≤600 words), section opener/summary and 10-item section test. Do not lower quality gates to increase counts. Original practice items require defensible correct answer, rationales for options, objective, difficulty rationale and source. Clinical content must be reviewed by qualified personnel; AI is not independent clinical sign-off.
- CUR-03 MUST produce versioned manifest with source/license, objective IDs, author/reviewer role, approval date/hash, asset checksum and publication status. Existing approval rules preserved; content changes invalidate approval. Review bytes/hash for media, not only filename or link. Missing, unapproved, stale or inaccessible media never counts as available; fallback is truthful and usable.
- CUR-04 MUST for each declared available format demonstrate actual render/play/read plus quality review: guide (structured explanation), audio (transcript, timing, intelligible), video (captions, meaningful visuals), slides (logical sequence, accessible text), maps (correct labelled relationships and text equivalent), summaries (accurate visual hierarchy/text equivalent), recall (atomic answer), practice (rationale and feedback). Multiple formats reference the same objective/source; do not create eight independent inconsistent curricula. No generated health misinformation or rights violations. Use production provider artifacts only where export/reuse rights and actual asset bytes verified.
- CUR-05 MUST create quality coverage report: approved objectives/total, counts by format/status, gaps, duplicate and invalid item findings, reviewer evidence, asset checks. Acceptance: 100% of declared in-scope pilot objectives have approved explanation and assessment, 100% published resources approved, zero unresolved critical errors. Resource quotas by exam/package await D03; do not chase competitor counts blindly.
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
- TRU-02 MUST tutoring remains planned/request-only until owner defines model, staffing, scope, qualifications, channels, pricing, response commitments and escalation. Any AI help identifies itself, cites approved material where possible, signals uncertainty, routes clinical/high-stakes questions appropriately and does not provide live exam answers. Do not promise instant human help or response SLA without evidence.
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

## 14. Owner decisions — answer only these before dependent work

| ID | Decision | Suggested safe default | Blocks |
|---|---|---|---|
| D01 | Homepage art/copy: quiet confidence with scene motion vs. alternate? Exact headline/labels and final brand asset location? | Newsreader-led hero A clarity + B art emphasis; "Study for what comes next." as reversible draft; preserve original mark. Require one hero approval. | Final public design/copy approval, not design exploration |
| D02 | Commercial model: which prices, currencies, access periods, turnaround, refund rules and provider? When reopen checkout? | Keep pause; preview config with no payment; no published prices until approved. Prior CREEM selection is not authorization. | Live purchase and merchant activation |
| D03 | Launch scope: pilot Pathophysiology only or also Pharmacology, named certifications and other courses? Which exact syllabus versions, institution scopes, minimum content/assessment depth? | One verified complete bounded pilot; other pathways marked planned/request-only if approved; expand with evidence. | New offering availability and quotas |
| D04 | University identity: which institutions actually covered, which courses, proof, permission for logos/photos and wording? | Neutral imagery and subject names; no university claim or logo without verification. | Named institutional marketing scenes |
| D05 | Tutoring: human/AI-assisted/hybrid, qualifications, availability, escalation, pricing and response commitment? | Planned/request-only, no SLA or unsupported tutor claim. | Live tutoring |
| D06 | Learner proof and analytics: which pilot cohort, consent process, retention/outcome protocol, analytics retention/consent configuration? | Synthetic events in preview; no public claims until consented evidence; descriptive readiness only. | Production analytics activation, claims, predictive scoring |

Owner answers may be supplied in a single message using D01–D06. Do not stop unblocked work. Update decision log with date, exact approval and impacted requirements; never interpret silence as consent.

## 15. Definition of successful rollout

A visitor can immediately understand which learning milestone Almanac supports, see a genuinely useful approved sample, discover truthful course availability and select a coherent study plan. An existing learner can return safely and continue meaningful learning across available formats. The experience feels visually alive without distraction and distinctly Almanac without copying the competitor or production tool. A commercial transaction is enabled only when the service, pricing, entitlement, support and safety controls are operationally verified. Each work package passes all applicable MUSTs within at most two submitted review attempts, or is honestly escalated.

**No application code, production configuration, deployment or checkout change is authorized by this document alone.**
