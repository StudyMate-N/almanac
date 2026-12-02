import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { quarantine } from "./library-intake.mjs";
import { uploadMedia } from "./library-upload.mjs";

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

  await writeFile(checkpoint, JSON.stringify({
    objectName: expectedName, bytes: bytes.length, url: "https://example.com/storage/v1/upload/resumable/sign/fixture",
  }));
  await assert.rejects(uploadMedia(version, config), /invalid_upload_location/);
  await writeFile(join(version, "asset"), Buffer.alloc(bytes.length));
  await assert.rejects(uploadMedia(version, config), /quarantine_bytes_changed/);
  console.log("40 MiB transfer passed: resumed after a lost response, verified exact bytes, rejected foreign URL and altered input.");
} finally {
  server.close();
  await Promise.all([rm(directory, { recursive: true, force: true }), rm(storage, { recursive: true, force: true })]);
}
