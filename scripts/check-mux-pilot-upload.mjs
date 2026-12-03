import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { publish, verifyReady } from "./mux-pilot.mjs";

const directory = await mkdtemp(join(tmpdir(), "almanac-mux-"));
const env = { ALMANAC_MUX_PILOT_FREE: "1", MUX_TOKEN_ID: "fixture-token", MUX_TOKEN_SECRET: "fixture-secret" };
const bytes = Buffer.from("Synthetic upload fixture");
const hash = createHash("sha256").update(bytes).digest("hex");
const ids = ["test-motion", "test-colour", "test-detail"];
const uploaded = new Set();
let createCount = 0;
let transfers = 0;
let failed = false;
let unexpectedPolicy = false;
let unexpectedHost = false;
let missingTestFlag = false;
let captionsReady = true;
const uploadOrigins = new Map([
  ["test-motion", "https://direct-uploads-oci-us-phoenix-1-vop1.mux.com"],
  ["test-colour", "https://storage.googleapis.com"],
  ["test-detail", "https://direct-uploads-oci-us-ashburn-1-vop1.mux.com"],
]);

async function mock(url, options) {
  const destination = url.pathname.split("/").at(-1);
  if (options.method === "PUT") {
    assert.equal(url.origin, uploadOrigins.get(destination));
    assert.equal(options.headers.Authorization, undefined);
    assert.deepEqual(options.body, bytes);
    transfers++;
    uploaded.add(destination);
    if (!failed) {
      failed = true;
      throw new TypeError("Mock lost transfer response");
    }
    return new Response(null, { status: 200 });
  }
  assert.equal(url.origin, "https://api.mux.com");
  if (options.method === "POST") {
    assert.equal(url.pathname, "/video/v1/uploads");
    const request = JSON.parse(options.body);
    const settings = request.new_asset_settings;
    const clip = ids[createCount++];
    assert.equal(settings.passthrough, `almanac-pilot:${clip}`);
    assert.equal(request.test, true);
    assert.equal(settings.video_quality, "basic");
    assert.deepEqual(settings.playback_policies, ["signed"]);
    return Response.json({ data: { id: clip } });
  }
  if (url.pathname.startsWith("/video/v1/uploads/")) {
    const origin = unexpectedHost ? "https://direct-uploads-oci-us-phoenix-1-vop1.mux.com.example.org" : uploadOrigins.get(destination);
    return Response.json({ data: uploaded.has(destination)
      ? { status: "asset_created", test: !missingTestFlag, asset_id: destination }
      : { status: "waiting", test: !missingTestFlag, url: `${origin}/internal-uploads/${destination}` } });
  }
  assert.match(url.pathname, /^\/video\/v1\/assets\//);
  return Response.json({ data: {
    status: "ready", test: true, passthrough: `almanac-pilot:${destination}`,
    playback_ids: [{ policy: unexpectedPolicy ? "public" : "signed", id: `signed-${destination}` }],
    tracks: [{ type: "text", language_code: "en", status: captionsReady ? "ready" : "preparing" }],
  } });
}

try {
  for (const id of ids) await writeFile(join(directory, `${id}.mp4`), bytes, { mode: 0o600 });
  await writeFile(join(directory, "fixtures.json"), JSON.stringify(ids.map(id => ({ id, sha256: hash }))), { mode: 0o600 });
  await assert.rejects(publish(directory, {}, mock), /dedicated Mux Free/);
  assert.equal(createCount, 0);
  missingTestFlag = true;
  await assert.rejects(publish(directory, env, mock), /did not confirm a test-only upload/);
  assert.equal(transfers, 0);
  missingTestFlag = false;
  unexpectedHost = true;
  await assert.rejects(publish(directory, env, mock), /Unexpected Mux upload destination/);
  assert.equal(transfers, 0);
  unexpectedHost = false;
  await assert.rejects(publish(directory, env, mock), /lost transfer response/);
  const results = await publish(directory, env, mock);
  assert.deepEqual(results.map(row => row.playbackId), ids.map(id => `signed-${id}`));
  assert.deepEqual(await publish(directory, env, mock), results);
  assert.equal(createCount, 3);
  assert.equal(transfers, 3);
  const manifest = join(directory, "ready-assets.json");
  await writeFile(manifest, JSON.stringify(results), { mode: 0o600, flag: "wx" });
  let reads = 0;
  const readOnly = async (url, options) => {
    assert.equal(options.method, "GET");
    assert.equal(options.redirect, "error");
    reads++;
    return mock(url, options);
  };
  assert.equal(await verifyReady(directory, env, readOnly), 3);
  assert.equal(reads, 6);
  captionsReady = false;
  await assert.rejects(verifyReady(directory, env, readOnly), /captions are not ready/);
  captionsReady = true;
  unexpectedPolicy = true;
  await assert.rejects(publish(directory, env, mock), /Signed test clip/);
  await assert.rejects(verifyReady(directory, env, readOnly), /Signed test clip/);
  unexpectedPolicy = false;
  await writeFile(manifest, JSON.stringify(results.map((clip, index) =>
    index === 0 ? { ...clip, playbackId: "different" } : clip
  )));
  await assert.rejects(verifyReady(directory, env, readOnly), /reference differs/);
  await writeFile(join(directory, "test-motion.mp4"), "different bytes");
  await assert.rejects(publish(directory, env, mock), /checksum/);
  console.log("Mux pilot fixture passed: signed test assets, upload retry, and read-only verification of policy, captions and references.");
} finally {
  await rm(directory, { recursive: true, force: true });
}
