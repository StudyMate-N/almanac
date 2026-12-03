"use client";

import MuxPlayer from "@mux/mux-player-react";
import Link from "next/link";
import { useRef, useState, type ComponentRef } from "react";
import { COACH_KEY } from "@/lib/store";

type Clip = { id: string; title: string };
type PlaybackSession = {
  playbackId: string;
  tokens: { playback: string; thumbnail: string; storyboard: string };
  expiresAt: number;
  startTime: number;
};

function positionKey(playbackId: string) {
  return `almanac.mux-pilot.position.${playbackId}`;
}

function savePosition(playbackId: string, seconds: number) {
  try {
    localStorage.setItem(positionKey(playbackId), String(Math.max(0, Math.floor(seconds))));
  } catch { /* Storage can be unavailable in private browsing. */ }
}

function readPosition(playbackId: string) {
  try {
    const seconds = Number(localStorage.getItem(positionKey(playbackId)));
    return Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
  } catch {
    return 0;
  }
}

export function MuxPilotPlayer({ clips }: { clips: Clip[] }) {
  const [selected, setSelected] = useState(clips[0]?.id ?? "");
  const [session, setSession] = useState<PlaybackSession | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const lastPosition = useRef(0);
  const player = useRef<ComponentRef<typeof MuxPlayer>>(null);
  const clip = clips.find(({ id }) => id === selected);

  async function openClip() {
    if (!clip) return;
    setBusy(true);
    setStatus("");
    setSession(null);
    try {
      const owner = JSON.parse(localStorage.getItem(COACH_KEY) ?? "null") as { token?: string } | null;
      if (!owner?.token) {
        setStatus("Sign in as an Almanac owner to open a test clip.");
        return;
      }
      const response = await fetch(`/api/internal/mux-pilot?${new URLSearchParams({ clip: clip.id })}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${owner.token}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        setStatus(response.status === 403 ? "Your owner session is unavailable. Sign in again." : "This test clip is unavailable.");
        return;
      }
      const details = await response.json() as Omit<PlaybackSession, "startTime">;
      lastPosition.current = readPosition(details.playbackId);
      setSession({ ...details, startTime: lastPosition.current });
    } catch {
      setStatus("The video service is unavailable. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="alm-staff alm-staff-content space-y-5">
    <Link href="/coach" className="inline-flex min-h-11 items-center font-semibold underline">Back to staff workspace</Link>
    <div className="space-y-2">
      <h1 className="font-display text-4xl">Video pilot</h1>
      <p className="text-ink-body">Owner review of synthetic test clips. Playback position stays on this device.</p>
    </div>
    {clips.length === 0 ? <p>Test clips are awaiting setup.</p> : (
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 font-semibold">
          Test clip
          <select className="min-h-11 rounded-lg border border-hairline bg-white px-3" value={selected} disabled={busy}
            onChange={event => { setSelected(event.target.value); setSession(null); setStatus(""); }}>
            {clips.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <button type="button" className="min-h-11 rounded-lg bg-violet px-4 font-semibold text-white" disabled={busy} onClick={openClip}>
          {busy ? "Checking access…" : session ? "Refresh playback" : "Open test clip"}
        </button>
      </div>
    )}
    {status && <p role="status" className="text-ink-body">{status}</p>}
    {session && clip && (
      <MuxPlayer
        key={session.tokens.playback}
        ref={player}
        playbackId={session.playbackId}
        tokens={session.tokens}
        videoTitle={clip.title}
        startTime={session.startTime}
        preload="none"
        streamType="on-demand"
        disableTracking
        style={{ width: "100%", maxWidth: "52rem", aspectRatio: "16 / 9" }}
        onTimeUpdate={() => {
          const position = Math.floor(player.current?.currentTime ?? Number.NaN);
          if (Number.isFinite(position) && position !== lastPosition.current) {
            lastPosition.current = position;
            savePosition(session.playbackId, position);
          }
        }}
        onEnded={() => savePosition(session.playbackId, 0)}
        onError={() => setStatus(Date.now() >= session.expiresAt * 1000
          ? "Playback access expired. Refresh playback to resume."
          : "The player couldn’t load this clip. Refresh playback to retry.")}
      />
    )}
  </main>;
}
