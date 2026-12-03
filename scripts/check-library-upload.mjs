import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { quarantine } from "./library-intake.mjs";
import { uploadMedia, verifyRemoteMedia } from "./library-upload.mjs";

const directory = await mkdtemp(join(tmpdir(), "alm-upload-source-"));
const storage = await mkdtemp(join(tmpdir(), "alm-upload-quarantine-"));
const bytes = Buffer.alloc(40 * 1024 * 1024 + 17, 73);
bytes.write("ftyp", 4); // Container marker only. The fixture exercises byte transfer.
const sha256 = createHash("sha256").update(bytes).digest("hex");
const expectedName = `fixture/lecture/1.0.0/${sha256}.mp4`;
const uploadPath = "/storage/v1/upload/resumable/sign";
let offset = 0;
let creates = 0;
let loseAcknowledgment = true;
const lengths = [];
const receivedHash = createHash("sha256");
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.headers["tus-resumable"], "1.0.0");
    assert.equal(req.headers["x-signature"], "fixture-token");
    assert.equal(req.headers.apikey, "fixture-publishable");
    assert.equal(req.headers["x-upsert"], undefined);
    if (req.method === "POST") {
      creates++;
      assert.equal(req.url, uploadPath);
      assert.equal(req.headers["upload-length"], String(bytes.length));
      const metadata = Object.fromEntries(req.headers["upload-metadata"].split(",").map(field => {
        const [key, encoded] = field.split(" ");
        return [key, Buffer.from(encoded, "base64").toString()];
      }));
      assert.deepEqual(metadata, {
        bucketName: "almanac-library-quarantine", objectName: expectedName, contentType: "video/mp4",
      });
      res.writeHead(201, { Location: uploadPath + "/fixture" }).end();
      return;
    }
    assert.equal(req.url, uploadPath + "/fixture");
    if (req.method === "HEAD") {
      res.writeHead(200, { "Upload-Offset": offset, "Upload-Length": bytes.length }).end();
      return;
    }
    assert.equal(req.method, "PATCH");
    assert.equal(req.headers["upload-offset"], String(offset));
    assert.equal(req.headers["content-type"], "application/offset+octet-stream");
    let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      receivedHash.update(chunk);
    }
    lengths.push(length);
    offset += length;
    if (loseAcknowledgment) {
      loseAcknowledgment = false;
      res.destroy();
      return;
    }
    res.writeHead(204, { "Upload-Offset": offset }).end();
  } catch {
    res.writeHead(500).end();
  }
});

try {
  await writeFile(join(directory, "lecture.mp4"), bytes);
  await writeFile(join(directory, "manifest.json"), JSON.stringify({
    schemaVersion: 1, libraryId: "fixture", resources: [{
      id: "lecture", version: "1.0.0", objectiveId: "fixture", subject: "pharmacology",
      level: "graduate", format: "video", path: "lecture.mp4", sha256,
      sourceRef: "Synthetic fixture", rightsStatus: "unverified",
    }],
  }));
  assert.equal((await quarantine(directory, storage)).preflightPassed, true);
  const version = join(storage, "library-fixture", "asset-lecture", "1.0.0");
  const project = "abcdefghijklmnopqrst";
  const origin = `https://${project}.storage.supabase.co`;
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const request = (url, options) => {
    assert.ok(url.startsWith(origin + "/"));
    return fetch(url.replace(origin, `http://127.0.0.1:${server.address().port}`), options);
  };
  const config = { project, publishableKey: "fixture-publishable", signature: "fixture-token", request };
  await assert.rejects(uploadMedia(version, config), /fetch failed|socket/i);
  assert.equal(offset, 6 * 1024 * 1024);
  const checkpoint = join(version, `transfer-${project}.json`);
  assert.equal((await stat(checkpoint)).mode & 0o777, 0o600);
  assert.equal((await readFile(checkpoint, "utf8")).includes("fixture-token"), false);
  assert.deepEqual(await uploadMedia(version, config), {
    bytes: bytes.length, sha256, status: "pending_review", publishAllowed: false,
  });
  assert.equal(creates, 1);
  assert.equal(receivedHash.digest("hex"), sha256);
  assert.ok(lengths.slice(0, -1).every(size => size === 6 * 1024 * 1024));
  assert.equal(offset, bytes.length);

  const signedReadUrl = `${origin}/storage/v1/object/sign/almanac-library-quarantine/${expectedName}?token=fixture-read-token`;
  const unsignedRead = { project, signedReadUrl: signedReadUrl.replace("token=fixture-read-token", "download=true") };
  await assert.rejects(verifyRemoteMedia(version, unsignedRead), /invalid_signed_read_location/);
  await assert.rejects(verifyRemoteMedia(version, {
    project, signedReadUrl: signedReadUrl.replace(expectedName, "another/asset.mp4"),
  }), /invalid_signed_read_location/);
  await assert.rejects(verifyRemoteMedia(version, {
    project, signedReadUrl, request: () => new Response(bytes.subarray(0, bytes.length - 1)),
  }), /remote_bytes_mismatch/);
  assert.deepEqual(await verifyRemoteMedia(version, {
    project, signedReadUrl,
    request: (url, options) => {
      assert.equal(url, signedReadUrl);
      assert.equal(options.method, "GET");
      assert.equal(options.redirect, "error");
      assert.equal(options.headers.Authorization, undefined);
      return new Response(bytes);
    },
  }), { bytes: bytes.length, sha256, status: "pending_review", publishAllowed: false, remoteChecksumVerified: true });
  const proof = join(version, `verified-remote-${project}.json`);
  const proofContents = await readFile(proof, "utf8");
  assert.equal((await stat(proof)).mode & 0o777, 0o600);
  assert.equal(proofContents.includes("fixture-read-token"), false);
  await verifyRemoteMedia(version, { project, signedReadUrl, request: () => new Response(bytes) });
  assert.equal(await readFile(proof, "utf8"), proofContents);

  await writeFile(checkpoint, JSON.stringify({
    objectName: expectedName, bytes: bytes.length, url: "https://example.com/storage/v1/upload/resumable/sign/fixture",
  }));
  await assert.rejects(uploadMedia(version, config), /invalid_upload_location/);
  await writeFile(join(version, "asset"), Buffer.alloc(bytes.length));
  await assert.rejects(uploadMedia(version, config), /quarantine_bytes_changed/);

  const guide = "# Synthetic study guide";
  const guideDigest = createHash("sha256").update(guide).digest("hex");
  await writeFile(join(directory, "guide.md"), guide);
  await writeFile(join(directory, "manifest.json"), JSON.stringify({
    schemaVersion: 1, libraryId: "fixture", resources: [{
      id: "guide", version: "1.0.0", objectiveId: "fixture", subject: "pharmacology",
      level: "graduate", format: "guide", path: "guide.md", sha256: guideDigest,
      sourceRef: "Synthetic fixture", rightsStatus: "unverified",
    }],
  }));
  assert.equal((await quarantine(directory, storage)).preflightPassed, true);
  const guideVersion = join(storage, "library-fixture", "asset-guide", "1.0.0");
  await assert.rejects(uploadMedia(guideVersion, {
    ...config, request: (_url, { headers, method }) => {
      assert.equal(method, "POST");
      assert.ok(headers["Upload-Metadata"].includes("contentType " + Buffer.from("text/markdown").toString("base64")));
      throw new Error("Guide accepted by transfer preflight");
    },
  }), /Guide accepted by transfer preflight/);
  console.log("40 MiB transfer and signed read passed: resume, SHA-256, private verification receipt, and fail-closed URL and byte checks.");
} finally {
  server.close();
  await Promise.all([rm(directory, { recursive: true, force: true }), rm(storage, { recursive: true, force: true })]);
}
