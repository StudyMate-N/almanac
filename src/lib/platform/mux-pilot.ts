import { createPrivateKey, sign } from "node:crypto";
import { previewEnabled } from "./preview-input";

export type MuxPilotClip = { id: string; title: string; playbackId: string };

export function muxPilotEnabled() {
  return process.env.VERCEL_ENV !== "production" && previewEnabled({
    ALMANAC_PLATFORM_PREVIEW: process.env.ALMANAC_MUX_PILOT,
    CONTEXT: process.env.CONTEXT,
    NODE_ENV: process.env.NODE_ENV,
  });
}

const safeId = /^[a-zA-Z0-9_-]{1,128}$/;

export function muxPilotClips(): MuxPilotClip[] {
  const manifest = process.env.ALMANAC_MUX_PILOT_ASSETS;
  if (!manifest || manifest.length > 4096) return [];
  try {
    const entries: unknown = JSON.parse(manifest);
    if (!Array.isArray(entries) || entries.length > 3) return [];
    if (!entries.every((entry): entry is MuxPilotClip =>
      entry && typeof entry.id === "string" && safeId.test(entry.id) &&
      typeof entry.title === "string" && entry.title.trim().length > 0 && entry.title.length <= 100 &&
      typeof entry.playbackId === "string" && safeId.test(entry.playbackId),
    )) return [];
    return new Set(entries.map(clip => clip.id)).size === entries.length &&
      new Set(entries.map(clip => clip.playbackId)).size === entries.length ? entries : [];
  } catch {
    return [];
  }
}

export function signMuxPilotClip(playbackId: string) {
  const keyId = process.env.MUX_SIGNING_KEY;
  const encodedKey = process.env.MUX_PRIVATE_KEY;
  if (!keyId || !safeId.test(keyId) || !encodedKey || !safeId.test(playbackId)) {
    throw new Error("Pilot signing is unavailable");
  }
  const privateKey = createPrivateKey(Buffer.from(encodedKey, "base64"));
  if (privateKey.asymmetricKeyType !== "rsa" || (privateKey.asymmetricKeyDetails?.modulusLength ?? 0) < 2048) {
    throw new Error("Invalid Mux signing key");
  }
  const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60;
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "RS256", typ: "JWT" });
  function token(aud: "v" | "t" | "s") {
    const claims = encode({ sub: playbackId, aud, exp: expiresAt, kid: keyId });
    const input = `${header}.${claims}`;
    return `${input}.${sign("RSA-SHA256", Buffer.from(input), privateKey).toString("base64url")}`;
  }
  return {
    expiresAt,
    tokens: { playback: token("v"), thumbnail: token("t"), storyboard: token("s") },
  };
}
