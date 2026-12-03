// Provision only short synthetic Mux test assets. Keep local state outside Git.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join, resolve } from "node:path";
import { setTimeout as pause } from "node:timers/promises";

const clips = [
  { id: "test-motion", title: "Motion and seeking", video: "testsrc2=size=1280x720:rate=25", voice: "This is the motion and seeking test." },
  { id: "test-colour", title: "Colour and captions", video: "smptebars=size=1280x720:rate=25", voice: "This is the colour and captions test." },
  { id: "test-detail", title: "Slide legibility", video: "color=c=ivory:size=1280x720:rate=25,drawtext=text='Almanac playback test':fontsize=30:fontcolor=0x253047:x=72:y=90", voice: "This is the slide legibility test." },
];
const apiOrigin = "https://api.mux.com";
const muxUploadHost = /^direct-uploads-[a-z0-9-]+\.mux\.com$/;
const validId = /^[a-zA-Z0-9_-]{1,128}$/;
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const writePrivate = (path, value) => writeFile(path, JSON.stringify(value), { mode: 0o600, flag: "wx" });

async function readPrivate(path) {
  const stat = await lstat(path);
  if (!stat.isFile() || stat.mode & 0o077 || stat.size > 65536) throw new Error("Unsafe pilot record.");
  return JSON.parse(await readFile(path, "utf8"));
}

async function prepare(directory) {
  await mkdir(directory, { mode: 0o700 });
  const entries = [];
  for (const clip of clips) {
    const file = join(directory, `${clip.id}.mp4`);
    execFileSync("ffmpeg", [
      "-nostdin", "-v", "error", "-n", "-f", "lavfi", "-i", clip.video,
      "-f", "lavfi", "-i", `flite=text='${clip.voice}'`,
      "-t", "8", "-af", "apad", "-c:v", "libx264", "-pix_fmt", "yuv420p",
      "-threads", "2", "-c:a", "aac", "-movflags", "+faststart", "-map_metadata", "-1", file,
    ]);
    entries.push({ id: clip.id, sha256: sha256(await readFile(file)) });
  }
  await writePrivate(join(directory, "fixtures.json"), entries);
  console.log("Prepared three private eight-second synthetic fixtures.");
}

async function requirePrivateDirectory(directory) {
  const stat = await lstat(directory);
  if (!stat.isDirectory() || stat.mode & 0o077) throw new Error("Pilot directory must be private.");
}

function pilotApi(env, fetcher) {
  const { ALMANAC_MUX_PILOT_FREE, MUX_TOKEN_ID, MUX_TOKEN_SECRET } = env;
  if (ALMANAC_MUX_PILOT_FREE !== "1" || !MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
    throw new Error("A dedicated Mux Free environment and its Video access credentials are required.");
  }
  const authorization = "Basic " + Buffer.from(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`).toString("base64");
  return async (path, body) => {
    const response = await fetcher(new URL(path, apiOrigin), {
      method: body ? "POST" : "GET",
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Mux API request failed (${response.status}).`);
    return (await response.json()).data;
  };
}

function signedPlaybackId(asset, clip) {
  const ids = asset?.playback_ids;
  if (asset?.status !== "ready" || asset.test !== true || asset.passthrough !== `almanac-pilot:${clip.id}` ||
      !Array.isArray(ids) || ids.length !== 1 || ids[0]?.policy !== "signed" || !validId.test(ids[0]?.id ?? "")) {
    throw new Error("Signed test clip is still unavailable. Retry the same pilot directory.");
  }
  return ids[0].id;
}

export async function verifyReady(directory, env = process.env, fetcher = fetch) {
  const api = pilotApi(env, fetcher);
  await requirePrivateDirectory(directory);
  const manifest = await readPrivate(join(directory, "ready-assets.json"));
  if (!Array.isArray(manifest) || manifest.length !== clips.length ||
      !clips.every((clip, index) =>
        manifest[index]?.id === clip.id && typeof manifest[index].playbackId === "string" &&
        validId.test(manifest[index].playbackId)
      ) ||
      new Set(manifest.map(clip => clip.playbackId)).size !== clips.length) {
    throw new Error("The pilot manifest is invalid.");
  }
  for (const [index, clip] of clips.entries()) {
    const state = await readPrivate(join(directory, `${clip.id}.upload.json`));
    if (!validId.test(state?.uploadId ?? "")) throw new Error(`No confirmed upload for ${clip.id}.`);
    const upload = await api(`/video/v1/uploads/${state.uploadId}`);
    if (upload?.test !== true || upload.status !== "asset_created" || !validId.test(upload.asset_id ?? "")) {
      throw new Error(`Mux has no completed test upload for ${clip.id}.`);
    }
    const asset = await api(`/video/v1/assets/${upload.asset_id}`);
    if (signedPlaybackId(asset, clip) !== manifest[index].playbackId) {
      throw new Error(`The stored playback reference differs from Mux for ${clip.id}.`);
    }
    if (!Array.isArray(asset.tracks) || !asset.tracks.some(track =>
      track?.type === "text" && track.language_code === "en" && track.status === "ready"
    )) {
      throw new Error(`English captions are not ready for ${clip.id}.`);
    }
  }
  return clips.length;
}

export async function publish(directory, env = process.env, fetcher = fetch) {
  const api = pilotApi(env, fetcher);
  await requirePrivateDirectory(directory);
  const fixtures = await readPrivate(join(directory, "fixtures.json"));

  const results = [];
  for (const clip of clips) {
    const path = join(directory, `${clip.id}.mp4`);
    const fileStat = await lstat(path);
    if (!fileStat.isFile() || fileStat.mode & 0o077 || fileStat.size > 4 * 1024 ** 2) throw new Error("Unsafe test clip.");
    const bytes = await readFile(path);
    if (sha256(bytes) !== fixtures.find(row => row.id === clip.id)?.sha256) throw new Error("Test clip failed its checksum.");
    const statePath = join(directory, `${clip.id}.upload.json`);
    let state;
    try { state = await readPrivate(statePath); }
    catch (error) {
      if (error.code !== "ENOENT") throw error;
      // If Mux accepts the call but its response is lost, require reconciliation before retrying.
      await writePrivate(statePath, { pendingRequest: true });
      const upload = await api("/video/v1/uploads", {
        timeout: 1800,
        test: true,
        new_asset_settings: {
          video_quality: "basic",
          playback_policies: ["signed"],
          passthrough: `almanac-pilot:${clip.id}`,
          inputs: [{ generated_subtitles: [{ language_code: "en", name: "English" }] }],
        },
      });
      if (!validId.test(upload?.id ?? "")) throw new Error("Mux did not return a usable test upload.");
      state = { uploadId: upload.id };
      await writePrivate(statePath + ".new", state);
      await rename(statePath + ".new", statePath);
    }
    if (!validId.test(state.uploadId ?? "")) throw new Error("A prior request needs reconciliation in the Mux dashboard.");
    const uploadPath = `/video/v1/uploads/${state.uploadId}`;
    let upload = await api(uploadPath);
    if (upload?.test !== true) throw new Error("Mux did not confirm a test-only upload.");
    if (upload?.status === "waiting") {
      const url = new URL(upload.url);
      const allowedHost = url.hostname === "storage.googleapis.com" || muxUploadHost.test(url.hostname);
      if (url.protocol !== "https:" || !allowedHost || url.username || url.password || url.port) {
        throw new Error("Unexpected Mux upload destination.");
      }
      const response = await fetcher(url, {
        method: "PUT",
        headers: { "Content-Type": "video/mp4" },
        body: bytes,
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok) throw new Error(`Test upload failed (${response.status}). Retry the same pilot directory.`);
    }
    let asset;
    for (let check = 0; check < 24; check++) {
      upload = await api(uploadPath);
      if (upload?.status === "asset_created" && validId.test(upload.asset_id ?? "")) {
        asset = await api(`/video/v1/assets/${upload.asset_id}`);
        if (asset?.status === "ready") break;
        if (asset?.status === "errored") throw new Error("Mux could not encode the test clip.");
      } else if (upload?.status !== "waiting") {
        throw new Error("Mux could not complete the test upload.");
      }
      if (check < 23) await pause(2500);
    }
    results.push({ id: clip.id, title: clip.title, playbackId: signedPlaybackId(asset, clip) });
  }
  return results;
}

if (process.argv[1] && new URL(import.meta.url).pathname === resolve(process.argv[1])) {
  process.umask(0o077);
  const [command, folder] = process.argv.slice(2);
  try {
    if (!folder || !["prepare", "upload", "verify"].includes(command)) {
      throw new Error("Usage: node scripts/mux-pilot.mjs prepare|upload|verify /path/to/private-pilot");
    }
    const directory = resolve(folder);
    if (command === "prepare") await prepare(directory);
    else if (command === "verify") {
      const count = await verifyReady(directory);
      console.log(`Verified ${count} ready, signed-only Mux test assets with ready English captions.`);
    } else {
      const results = await publish(directory);
      const manifest = join(directory, "ready-assets.json");
      try { await writePrivate(manifest, results); }
      catch (error) {
        if (error.code !== "EEXIST" || JSON.stringify(await readPrivate(manifest)) !== JSON.stringify(results)) throw error;
      }
      console.log("Three signed test clips are ready. The playback manifest is in ready-assets.json.");
    }
  } catch (error) {
    // Provider errors and upload URLs can include credentials. Emit only our bounded errors.
    const message = error.constructor === Error && !error.code && !error.cause ? error.message : "Pilot setup failed. Check the private setup requirements.";
    console.error(message);
    process.exitCode = 1;
  }
}
