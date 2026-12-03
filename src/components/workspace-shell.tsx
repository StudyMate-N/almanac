"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { WorkspaceNavigation } from "@/components/app-nav";
import { PageTransition } from "@/components/page-transition";
import { useStudent } from "@/lib/store";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { preview, offline } = useStudent();
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (previousPath.current !== pathname) main.current?.focus({ preventScroll: true });
    previousPath.current = pathname;
  }, [pathname]);

  return (
    <div className="alm-workspace min-h-dvh">
      <a href="#workspace-content" className="alm-workspace-skip">Skip to content</a>
      <div className="min-h-dvh lg:flex">
        <WorkspaceNavigation />
        <div className="flex min-w-0 flex-1 flex-col">
          {preview && (
            <div role="status" className="bg-lilac px-[var(--alm-gutter)] py-2 text-xs leading-snug text-violet-deep">
              <b>Preview.</b> A coach is signed in on this device, so you can see items still awaiting nurse review. Students see only approved items.
            </div>
          )}
          {offline && (
            <div role="status" className="bg-[#FFF4EC] px-[var(--alm-gutter)] py-2 text-xs leading-snug text-[#A8430A]">
              <b>Sync unavailable.</b> Recent changes may be lost if you close or reload before they sync.
            </div>
          )}
          <main ref={main} id="workspace-content" tabIndex={-1} className="alm-workspace-main min-w-0 flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
