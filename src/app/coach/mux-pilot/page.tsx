import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MuxPilotPlayer } from "@/components/mux-pilot-player";
import { muxPilotClips, muxPilotEnabled } from "@/lib/platform/mux-pilot";

export const metadata: Metadata = {
  title: "Video pilot",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function MuxPilotPage() {
  if (!muxPilotEnabled()) notFound();
  return <MuxPilotPlayer clips={muxPilotClips().map(({ id, title }) => ({ id, title }))} />;
}
