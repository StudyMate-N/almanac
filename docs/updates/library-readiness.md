# Library-ready release contract
Status: IN_PROGRESS · owner direction 2026-12-01 · [PR #37](https://github.com/StudyMate-N/almanac/pull/37) · [issue #35](https://github.com/StudyMate-N/almanac/issues/35)
The objective is a fully functional system that can receive the owner's existing pathophysiology and pharmacology knowledge library without redesign or code changes for each course or asset. Build against synthetic fixtures; do not generate additional subject knowledge. A passing build or a manifest prototype is not a completed product.
## Readiness gates
| ID | Mandatory acceptance evidence | Current status |
|---|---|---|
| LIB-01 | Operator imports a versioned directory manifest, verifies actual bytes/hash, format envelope, source/rights metadata, stable IDs, rejects traversal/symlinks, duplicate/conflicting IDs and missing/corrupt assets. Report without rewriting originals. | Implementation in this increment; CI pending |
| LIB-02 | Durable authenticated admin upload/private storage, resumable import, per-asset quarantine, idempotent retry, cross-batch version conflict, immutable receipt/audit, size/type limits, content scan; no direct publication. Test persistence after restart. | Partial. Private local version storage, restart retry and cross-batch conflict checks. Hosted staff auth, scan and audit integration remain open. |
| LIB-03 | Authorized review of exact asset bytes, source rights, accessibility, academic level, objectives, curriculum and approved scope; updated bytes invalidate review; only verified roles can release. | Outstanding |
| LIB-04 | All eight formats have working render/play/read/interaction, correct fallback, resume and related-objective navigation using real staged synthetic fixtures. No arbitrary HTML or remote URLs. | Outstanding |
| LIB-05 | Entitled learner can open only their released assets; cross-tenant/expired/revoked/unreviewed access rejected server-side. Existing learners/progress/invoices unaffected. | Outstanding |
| LIB-06 | Staff can import, inspect errors, approve/reject and map assets; audit history, status, retry and rollback. | Outstanding |
| LIB-07 | Discovery → plan → reviewed sample → sandbox order/entitlement → learning → assessment/progress; separate human/AI tutoring preview and admin. No live commerce. | Partial; guarded planner HTTP tests pass at bdf7236 |
| LIB-08 | Contemporary Scholarship fonts/art/motion, responsive and WCAG AA checks, keyboard, reduced motion, browser screenshots at specified widths and independent design approval. | Outstanding |
| LIB-09 | Integrated CI, audit, browser and protected Netlify preview; negative tests, rollback rehearsal and evidence at exact commit; production approval separate. | Partial; prior exact commit 6dcc648 all four CI runs passed |
## Import protocol v1
Operator-supplied directory contains manifest.json and resource files. This first implementation is a **local read-only preflight**, not an authenticated upload endpoint or persistence mechanism. No file content or access secrets in logs. Use SHA-256 of bytes, not filename or metadata. Reject unsafe paths, symlinks, invalid IDs/versions, unsupported file envelopes, missing rights/source metadata, mismatched checksums and conflicting resource identities. Supported initial envelopes: guide (UTF-8 .md/.txt or PDF), audio (.mp3/.wav/.m4a), video (.mp4/.webm), slides (PDF or PPTX container, not full decode), concept map/visual summary (PNG/JPEG/PDF), recall/practice (structured JSON). No active SVG/HTML rendering. PDF/media/container magic checks are only preflight; malware scanning, parser validation, playback, content accuracy, licensing evidence and accessibility are separate gates. Resources remain quarantined/pending review even when preflight passes. Do not publish based on a supplied approval flag. Missing format coverage is reported, not fabricated.
Use scripts/check-library-intake.mjs for synthetic positive and negative fixtures, and node scripts/library-intake.mjs /absolute/path/to/library for operator preflight. Nonzero exit means at least one blocked manifest/asset. Never upload real library files to public GitHub; use approved private storage after LIB-02.
## Loop and stop condition
Use current integration branch, exact SHA and actual CI logs. Continue highest-impact unblocked gate each iteration, respecting two formal acceptance attempts per work package; if second fails, escalate that package and continue independent work. Stop only when all nine mandatory gates PASS at one integrated SHA with independent evidence, no unresolved critical/high issues and protected end-to-end preview. Owner approval still required for live payments/deployment. Do not replace failed gates with claims based on mockups, CI for older commits or synthetic fixture success.

## Private operator quarantine

Create a dedicated directory with mode `0700` on private persistent storage outside the source library and repository. Run `node scripts/library-intake.mjs /absolute/source --quarantine /absolute/private-store`. With no flag, the original read-only preflight remains available.

The importer stages the exact byte stream it verifies, flushes the asset and provenance receipt, then installs each version atomically. Each resource is independent. Valid versions survive a mixed batch and a restart. Re-running the same version and metadata verifies the stored bytes again. Changing bytes or review metadata requires a new version. Provenance stays in the private receipt. Console output carries status and digests without source references. An interrupted process can leave an `incoming-*` directory outside the committed version names. Inspect and remove abandoned directories only after confirming the importing process has stopped.

This operator path uses local filesystem permissions. Hosted private storage, staff authentication, resumable network upload, malware scanning, and a separate immutable review and release audit remain LIB-02/03/06 requirements. A receipt remains pending review even when every check passes. Synthetic tests cover the byte and metadata contract and do not establish actual holdings.

## Resumable transfer to private staging

The chat attachment transfer limit is separate from the operator import. Large originals can be supplied through an authorized private source, then staged with the local importer. The uploader sends audio and video from the validated quarantine version directly to Supabase Storage in 6 MiB chunks. The Next.js application receives no file body.

Use an isolated staging project and a private `almanac-library-quarantine` bucket. An authorized operator must mint a signed upload token without upsert for the exact object key `libraryId/id/version/sha256.ext` from the receipt. Paths are versioned and include the digest. Keep the token in the local environment.

```
ALMANAC_LIBRARY_SUPABASE_PROJECT=<staging-project-ref> \
  node scripts/library-upload.mjs /private/quarantine/library-id/asset-id/version
```

Set `ALMANAC_LIBRARY_SUPABASE_PUBLISHABLE_KEY` and `ALMANAC_LIBRARY_UPLOAD_TOKEN` in the same environment. The tool rechecks the quarantined file's size and SHA-256. It saves the resumable URL in a mode-0600 file next to the asset and obtains the accepted byte offset from Storage on retry. Preserve that file privately. If the provider confirms a session expired, reconcile the object state before removing the checkpoint and starting a new upload. No rights or review status changes on transfer.

A 40 MiB synthetic file passed the local quarantine-to-HTTP test, including resuming after a lost response and matching the received SHA-256. Hosted staff signing, private bucket configuration, a real hosted test, remote content validation, scanning and approval remain open.

## NR 601 attachment intake

Private intake accepts explicit `null` values for academic level and objective when those fields are pending review. The fields remain required, and omitted or malformed values fail validation. The receipt preserves the pending values and remains ineligible for publication. Record reviewed metadata against a new version so the original receipt stays immutable.

Local quarantine contains the two decks and three Final recordings accessible from the supplied attachments. The decks retain all 60 Midterm and 50 Final question–answer pairs, in order, with the original CSV hashes recorded as provenance. The three recordings retain their original bytes. All three passed full audio/video decode and Chromium playback and midpoint seeking against a private loopback fixture. This establishes local playback for those bytes. Rights, clinical review, caption accessibility and hosted entitlement and playback remain open.

The Midterm video and audio and the other three Final recordings are attached to the conversation. Each exceeded the 32 MiB chat-to-workspace transfer limit on retry. The two inline visual guides remain available as design references. Keep the course disabled on hosted review until the complete set has passed the applicable release checks.
