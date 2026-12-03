// Operator transfer of an already quarantined version into private Storage.
import { createHash, randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { link, lstat, open, realpath, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { extensions } from "./library-intake.mjs";

const BUCKET = "almanac-library-quarantine";
const PATH = "/storage/v1/upload/resumable";
const CHUNK = 6 * 1024 * 1024;
const MAX_BYTES = 512 * 1024 * 1024;
const VERSION = /^\d+\.\d+\.\d+$/;
const ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/;
const HASH = /^[a-f0-9]{64}$/;
const MEDIA_TYPES = {
  ".mp4": "video/mp4", ".webm": "video/webm",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".md": "text/markdown", ".txt": "text/plain", ".pdf": "application/pdf",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".json": "application/json",
};

async function privateFile(path, maximum) {
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.mode & 0o077 || stat.size < 1 || stat.size > maximum) {
      throw new Error("invalid_private_file");
    }
    return { handle, stat };
  } catch (error) {
    await handle.close();
    throw error;
  }
}

async function privateJson(path) {
  const { handle } = await privateFile(path, 32 * 1024);
  try { return JSON.parse(await handle.readFile("utf8")); }
  finally { await handle.close(); }
}

async function saveCheckpoint(path, state) {
  const temporary = path + "." + randomUUID();
  try {
    await writeFile(temporary, JSON.stringify(state), { mode: 0o600, flag: "wx", flush: true });
    await link(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

function uploadLocation(input, origin) {
  if (typeof input !== "string" || !input) throw new Error("missing_upload_location");
  const url = new URL(input, origin);
  if (url.origin !== origin || url.username || url.password || url.hash ||
      !url.pathname.startsWith(PATH + "/") || url.pathname === PATH + "/sign") {
    throw new Error("invalid_upload_location");
  }
  return url.href;
}

function offsetOf(response, length) {
  const header = response.headers.get("upload-offset");
  const offset = Number(header);
  if (!header || !/^\d+$/.test(header) || !Number.isSafeInteger(offset) || offset > length) {
    throw new Error("invalid_upload_offset");
  }
  return offset;
}

async function quarantineVersion(directory) {
  const dir = resolve(directory);
  const stat = await lstat(dir);
  if (!stat.isDirectory() || stat.mode & 0o077 || await realpath(dir) !== dir) {
    throw new Error("invalid_quarantine_directory");
  }
  const receipt = await privateJson(join(dir, "receipt.json"));
  const { libraryId, id, version, extension, sha256, bytes, format } = receipt;
  const contentType = Object.hasOwn(MEDIA_TYPES, extension) ? MEDIA_TYPES[extension] : null;
  if (receipt.schemaVersion !== 1 || receipt.status !== "pending_review" || receipt.publishAllowed !== false ||
      typeof libraryId !== "string" || !ID.test(libraryId) || typeof id !== "string" || !ID.test(id) ||
      typeof version !== "string" || version.length > 40 || !VERSION.test(version) ||
      basename(dir) !== version || basename(dirname(dir)) !== `asset-${id}` ||
      basename(dirname(dirname(dir))) !== `library-${libraryId}` ||
      !contentType || typeof format !== "string" || !Object.hasOwn(extensions, format) || !extensions[format].includes(extension) ||
      !Number.isSafeInteger(bytes) || bytes < 1 || bytes > MAX_BYTES ||
      typeof sha256 !== "string" || !HASH.test(sha256)) {
    throw new Error("invalid_quarantine_receipt");
  }
  const objectName = `${libraryId}/${id}/${version}/${sha256}${extension}`;
  return { dir, bytes, sha256, contentType, objectName };
}

export async function verifyRemoteMedia(directory, { project, signedReadUrl, request = fetch }) {
  if (!/^[a-z0-9]{20}$/.test(project ?? "") || typeof signedReadUrl !== "string") {
    throw new Error("missing_signed_read_config");
  }
  const { dir, bytes, sha256, objectName } = await quarantineVersion(directory);
  const url = new URL(signedReadUrl);
  if (![ `https://${project}.supabase.co`, `https://${project}.storage.supabase.co` ].includes(url.origin) ||
      url.username || url.password || url.hash ||
      url.pathname !== `/storage/v1/object/sign/${BUCKET}/${objectName}` ||
      url.searchParams.getAll("token").length !== 1 || !url.searchParams.get("token")) {
    throw new Error("invalid_signed_read_location");
  }
  const response = await request(url.href, {
    method: "GET", redirect: "error", signal: AbortSignal.timeout(600_000),
    headers: { "Accept-Encoding": "identity" },
  });
  if (response.status !== 200 || !response.body) {
    await response.body?.cancel();
    throw new Error(`read_http_${response.status}`);
  }
  const hash = createHash("sha256");
  let received = 0;
  for await (const chunk of response.body) {
    received += chunk.byteLength;
    if (received > bytes) throw new Error("remote_bytes_mismatch");
    hash.update(chunk);
  }
  if (received !== bytes || hash.digest("hex") !== sha256) throw new Error("remote_bytes_mismatch");

  const result = { bytes, sha256, status: "pending_review", publishAllowed: false, remoteChecksumVerified: true };
  const proof = join(dir, `verified-remote-${project}.json`);
  try { await saveCheckpoint(proof, { ...result, objectName, verifiedAt: new Date().toISOString() }); }
  catch (error) {
    if (error.code !== "EEXIST") throw error;
    const stored = await privateJson(proof);
    if (stored.objectName !== objectName || Object.entries(result).some(([key, value]) => stored[key] !== value)) {
      throw new Error("remote_receipt_mismatch");
    }
  }
  return result;
}

export async function uploadMedia(directory, { project, publishableKey, signature, request = fetch }) {
  if (!/^[a-z0-9]{20}$/.test(project ?? "") || !publishableKey || !signature) throw new Error("missing_signed_upload_config");
  const { dir, bytes, sha256, contentType, objectName } = await quarantineVersion(directory);
  const { handle, stat: before } = await privateFile(join(dir, "asset"), MAX_BYTES);
  try {
    if (bytes !== before.size) throw new Error("quarantine_bytes_changed");
    const hash = createHash("sha256");
    for await (const chunk of handle.createReadStream({ autoClose: false })) hash.update(chunk);
    if (hash.digest("hex") !== sha256) throw new Error("quarantine_bytes_changed");

    const origin = `https://${project}.storage.supabase.co`;
    const checkpoint = join(dir, `transfer-${project}.json`);
    const tus = async (url, method, headers = {}, body) => {
      const response = await request(url, {
        method, body, redirect: "error", signal: AbortSignal.timeout(120_000),
        headers: { "Tus-Resumable": "1.0.0", apikey: publishableKey, "x-signature": signature, ...headers },
      });
      // Upload state is carried in headers. Error bodies can include signed URLs.
      await response.body?.cancel();
      return response;
    };

    let stored;
    try { stored = await privateJson(checkpoint); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    let url;
    let offset = 0;
    if (stored) {
      if (stored.objectName !== objectName || stored.bytes !== bytes) throw new Error("checkpoint_mismatch");
      url = uploadLocation(stored.url, origin);
      const response = await tus(url, "HEAD");
      if (!response.ok) throw new Error(`resume_http_${response.status}`);
      if (response.headers.get("upload-length") !== String(bytes)) throw new Error("checkpoint_length_mismatch");
      offset = offsetOf(response, bytes);
    } else {
      const metadata = { bucketName: BUCKET, objectName, contentType };
      const encoded = Object.entries(metadata)
        .map(([key, value]) => `${key} ${Buffer.from(value).toString("base64")}`).join(",");
      const response = await tus(origin + PATH + "/sign", "POST", {
        "Upload-Length": String(bytes), "Upload-Metadata": encoded,
      });
      if (response.status !== 201) throw new Error(`create_http_${response.status}`);
      url = uploadLocation(response.headers.get("location"), origin);
      await saveCheckpoint(checkpoint, { url, objectName, bytes });
    }

    const buffer = Buffer.allocUnsafe(Math.min(CHUNK, bytes));
    while (offset < bytes) {
      const size = Math.min(CHUNK, bytes - offset);
      let read = 0;
      while (read < size) {
        const { bytesRead } = await handle.read(buffer, read, size - read, offset + read);
        if (!bytesRead) throw new Error("quarantine_bytes_changed");
        read += bytesRead;
      }
      const response = await tus(url, "PATCH", {
        "Content-Type": "application/offset+octet-stream", "Upload-Offset": String(offset),
      }, buffer.subarray(0, size));
      if (response.status !== 204) throw new Error(`upload_http_${response.status}`);
      const next = offsetOf(response, bytes);
      if (next !== offset + size) throw new Error("unexpected_upload_offset");
      offset = next;
    }
    const after = await handle.stat();
    if (after.size !== before.size || after.mtimeMs !== before.mtimeMs || after.ctimeMs !== before.ctimeMs) {
      throw new Error("quarantine_bytes_changed");
    }
    return { bytes, sha256, status: "pending_review", publishAllowed: false };
  } finally { await handle.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const verify = process.argv.length === 4 && process.argv[2] === "verify";
  if (!verify && process.argv.length !== 3) {
    console.error("Usage: node scripts/library-upload.mjs [verify] /path/to/quarantined/asset/version");
    process.exitCode = 2;
  } else {
    try {
      const project = process.env.ALMANAC_LIBRARY_SUPABASE_PROJECT;
      const result = verify
        ? await verifyRemoteMedia(process.argv[3], { project, signedReadUrl: process.env.ALMANAC_LIBRARY_VERIFY_URL })
        : await uploadMedia(process.argv[2], {
          project,
          publishableKey: process.env.ALMANAC_LIBRARY_SUPABASE_PUBLISHABLE_KEY,
          signature: process.env.ALMANAC_LIBRARY_UPLOAD_TOKEN,
        });
      console.log(JSON.stringify(result));
    } catch (error) {
      const code = /^[a-z_]+(?:_\d+)?$/.test(error.message ?? "") ? error.message : "transfer_failed";
      console.error(`Library transfer paused (${code}).`);
      process.exitCode = 1;
    }
  }
}
