# Platform integration — initial checkpoint (not acceptance)
2026-12-01 · [Issue #35](https://github.com/StudyMate-N/almanac/issues/35) · [update.md v1.3](https://github.com/StudyMate-N/almanac/blob/main/update.md)

Canonical branch at inspection: feat/custom-learning-orders-v1 @ 8b6129b5b61b12ce5d5b2a0680e7a1e364f0c7c6. Studio #34 @ fb061e1514adf2cc64a6c68b6c1c9b8f864cc315 is 55 commits ahead, zero behind; integration branch is based on that exact Studio revision, which includes #27 guided engine. It is NOT founder-approved visual direction or deployment-ready.

## Integrated scope
- #36 internal registry of 12 research targets; all research-only. GCU candidate mappings are not approved exam scopes.
- #30 Creem policy, minimal signed webhook evidence, tests and documentation only. No live route, secrets, writes, or fulfillment.
- #7 proposal media manifest schema and synthetic eligibility prototype only; not a live authorization service. Its taxonomy and Studio's seven modes must reconcile to eight canonical formats before UI integration.
- New preview-plan.ts: eight canonical format statuses; school/course/level/assessment matching, approved scope and exact digest/rights/accessibility/retrievability checks, duplicate rejection, core coverage warnings, budget of study minutes, server-owned preview pricebook. All returned success states explicitly prohibit checkout, entitlement, order creation and public availability. Caller must be trusted; do not accept resource or scope evidence from a client. COURSE_PAIR requires separate scopes and cannot qualify from this single-scope planner.
- New local-only CI workflow to run registry, preview, media and payment contract checks on pull request.

## Evidence
20 preview-contract tests ran in isolated Node v22.16.0 with synthetic data; source/test Git blob hashes match the committed bytes exactly (a046cda6d3c9edcf74df6dddcb5f662f73918ca9 and 11bdab5c089d5d73d55ee461f929f547d8b33c70). No actual course knowledge generated or published. Full repository clone unavailable in local runtime (DNS resolution failed), so full npm build/typecheck and browser smoke were not executed here. CI and integration review are pending. Do not count this checkpoint as attempt 1.

## Next integration blockers and ownership
| Area | State | Next action |
| --- | --- | --- |
| #34/#27 Studio + guide | In branch; visual approval and integrated QA pending | Reconcile new eight-format adapter, actual course media and approved brand fonts/art; don't overwrite Studio with old #24 screens |
| #24 study route | Overlaps Today and Practice | Compare user journey behavior and port only missing functionality |
| #7 responsive media | Schema/prototype copied; runtime not wired | Reconcile schema taxonomy, real asset retrieval and entitlement |
| #22/#23 dependencies and analytics | Not integrated; branch histories share older base and package lock | Compare current lockfile/security fixes; port consent-first telemetry and rerun audit |
| #32 contact isolation | Not integrated; learning-orders workflow overlaps #34 | Reconcile whole-repo guard and workflow triggers; preserve support identity |
| #30 payment | Pure policy copied | Preserve paused API; sandbox ledger/entitlement, merchant/legal gates |
| Discovery and intake | Registry + pure preview logic; no new UI route | Connect only after reading installed Next docs, render real preview statuses, test browser |
| Tutoring and admin | Outstanding | Implement separately per update.md; no live booking/marketplace claims |
| Netlify | Historical #27 preview build failure; no fresh deployment | Identify precise build blocker, verify correct branch, protected preview only |
| Existing knowledge | Owner says patho/pharm exist; files/approval not yet inspected | Ingest only actual reviewed assets, preserve IDs; quarantine unverified |

No production changes, new payments or learner migrations. Independent reviewer must check exact integrated SHA and all applicable gates. Two formal acceptance attempts remain unused.
