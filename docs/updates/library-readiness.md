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

## Video hosting decision for staging

Use **Supabase Postgres for catalogue records, review evidence, course-to-asset mappings, entitlements and learner progress**. Keep source videos, approved caption files and transcript exports in private, versioned object storage. Start with the existing Supabase Storage quarantine workflow. Retain the original checksum and keep a stable Almanac asset ID across providers. A course or assessment references a released version through its mapping, so a recording can serve several courses without duplicate uploads when rights permit. [Supabase private storage](https://supabase.com/docs/guides/storage/serving/downloads) · [Supabase resumable uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)

Pilot **Mux Basic** for adaptive HLS delivery. Keep provider asset and playback IDs on a separate delivery record for each version. Staff uploads go directly to private storage using resumable uploads. After intake checks and authorization for provider processing, an internal job submits the source to the encoder using scoped, temporary read access. A verified, idempotent webhook records encoding status. Release still requires review of the exact source version and its captions. The server checks current entitlement and released version before minting a short-lived playback token. Preserve resume position against the Almanac asset version and keep lesson completions in the existing learner store. [Mux pricing and delivery](https://www.mux.com/docs/pricing/overview) · [Mux signed playback](https://www.mux.com/docs/guides/secure-video-playback)

Start on the **Mux Free plan** for up to ten stored on-demand videos and 100,000 delivered minutes per month. The plan requires no credit card. It supports captions and includes a Mux badge in its player. The seven NR 601 videos fit once the source set is available and cleared for staging. Use authorized test media to verify uploads, short-lived playback tokens and learner resume while course assets are under review. Keep billing disabled for the pilot. The cost examples below are pay-as-you-go projections for growth beyond pilot limits. [Mux plan limits](https://www.mux.com/pricing) · [Mux Free plan features](https://www.mux.com/blog/free-plan)

For 100 stored hours and 50,000 delivered minutes per month, published rates put Mux Basic up to 720p at about **$14.40** and Cloudflare Stream at **$80**. At 1,000 stored hours and 500,000 delivered minutes, those estimates are **$463.20** and **$800**. These USD scenarios exclude original storage, optional add-ons, tax and the Mux monthly usage credit. They use delivered minutes, which can include buffered video. Cloudflare Stream is the flat-rate fallback. Evaluate Bunny Stream on measured bandwidth and regional delivery quality. A custom S3, MediaConvert and CloudFront pipeline is a later option if contracts, traffic or processing requirements justify operating it. [Mux rate tables](https://www.mux.com/docs/pricing/overview) · [Cloudflare Stream pricing](https://developers.cloudflare.com/stream/pricing/) · [Bunny Stream pricing](https://bunny.net/pricing/stream/) · [AWS video on demand](https://aws.amazon.com/solutions/implementations/video-on-demand-on-aws/)

Test a larger resumable upload, duplicate and failed encoding notifications, captions and keyboard control, mobile startup and rebuffering on representative networks, seeking and resume, and access after expiration or revocation. Minimize player preload in catalogue and course listings. Move one eligible course at a time after staging passes. Reuse the authorization precedent from the private Pharmacology path and audit the legacy public Pathophysiology URLs during migration. Preserve lesson IDs, timestamps, chapters and captions. The staging decision remains provisional until playback quality, rights, cost and access controls are verified on the target service.

### Isolated Mux setup

Use a dedicated Mux Free environment. Create a Video read/write API token for the uploader and a playback signing key from the Mux dashboard. The player only needs the signing key. Keep credentials in secure workspace or protected deploy-preview configuration. Leave billing and production deployment settings alone. [Mux API access](https://www.mux.com/docs/core/make-api-requests) · [Mux signing keys](https://www.mux.com/docs/guides/signing-jwts)

```sh
node scripts/mux-pilot.mjs prepare /absolute/path/to/new-private-pilot
ALMANAC_MUX_PILOT_FREE=1 node scripts/mux-pilot.mjs upload /absolute/path/to/new-private-pilot
```

The first command generates three eight-second samples with synthetic narration. It requires FFmpeg with H.264, AAC, drawtext and flite support. The second command reads `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET` and submits only the generated fixtures. It asks Mux for signed-only test assets and English captions. Mux test assets expire after 24 hours. Upload checkpoints stay in the private directory. Retry the same directory after a transfer interruption. If an upload request was accepted without returning an ID, reconcile the pending request in the dashboard before creating another asset. [Mux direct uploads](https://www.mux.com/docs/api-reference/video/direct-uploads/create-direct-upload)

Set `ALMANAC_MUX_PILOT_ASSETS` to the JSON in `ready-assets.json`, `MUX_SIGNING_KEY` to the key ID, and `MUX_PRIVATE_KEY` to the base64-encoded PEM. Enable `ALMANAC_MUX_PILOT=1` only in local development or a protected non-production deploy context. Open `/coach/mux-pilot` through localhost during local development. An existing owner session is required to receive 15-minute tokens, and signing material stays on the server. Production and disabled contexts return 404. Position is saved on the test device by playback ID. The staging check must observe live Mux playback, readable captions, reload and expired access with test media before learner integration. The uploader generates only synthetic fixtures.

Local evidence covers the three exact test clips, mocked provider upload and retry, owner-only access on the optimized build, and verification of all three JWT audiences. A 390 px Chromium run used an isolated HLS fixture to exercise playback, seeking, the captions track, resumed position and a denied refresh. Live upload, provider-generated captions and Mux delivery checks remain pending the dedicated environment credentials.
