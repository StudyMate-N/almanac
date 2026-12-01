"use client";
import { MobileTopBar, Sidebar, TabBar } from "@/components/app-nav";
import { PageTransition } from "@/components/page-transition";
import { useStudent } from "@/lib/store";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { preview, offline } = useStudent();
  return (
    <div className="alm-workspace min-h-dvh">
      <MobileTopBar />
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          {preview && (
            <div role="status" className="bg-lilac px-[var(--alm-gutter)] py-2 text-xs leading-snug text-violet-deep">
              <b>Preview.</b> A coach is signed in on this device, so you can see items still awaiting nurse review. Students see only approved items.
            </div>
          )}
          {offline && (
            <div role="status" className="bg-[#FFF4EC] px-[var(--alm-gutter)] py-2 text-xs leading-snug text-[#A8430A]">
              <b>Offline.</b> Your study progress is saved on this device and will sync when you reconnect.
            </div>
          )}
          <main className="alm-workspace-main min-w-0 flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
      <TabBar />
    </div>
  );
}
