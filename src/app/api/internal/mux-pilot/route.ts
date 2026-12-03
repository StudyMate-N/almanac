import { ApiError, rpc } from "@/lib/api";
import { muxPilotClips, muxPilotEnabled, signMuxPilotClip } from "@/lib/platform/mux-pilot";
import { approvedRequestOrigin } from "@/lib/request-origin";

export const runtime = "nodejs";

function json(body: object, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}

export async function POST(request: Request) {
  if (!muxPilotEnabled()) return json({ error: "Not found." }, 404);
  const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token || !approvedRequestOrigin(request)) return json({ error: "Owner session required." }, 403);

  try {
    const staff = await rpc<{ role?: string } | null>("admin_me", { p_token: token }, { signal: AbortSignal.timeout(5000) });
    if (staff?.role !== "owner") return json({ error: "Owner session required." }, 403);
    const id = new URL(request.url).searchParams.get("clip");
    const clip = muxPilotClips().find(candidate => candidate.id === id);
    if (!clip) return json({ error: "Test clip unavailable." }, 404);
    return json({ playbackId: clip.playbackId, ...signMuxPilotClip(clip.playbackId) }, 200);
  } catch (error) {
    if (error instanceof ApiError && (error.unauthorized || error.message === "not_authorized")) {
      return json({ error: "Owner session required." }, 403);
    }
    return json({ error: "Video pilot unavailable." }, 503);
  }
}
