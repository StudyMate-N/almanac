import Link from "next/link";
import { Logo } from "@/components/brand";
import { ALMANAC_SUPPORT_EMAIL } from "@/lib/almanac-contact";

/** Public website shell only. Learner and coach environments retain their own chrome. */
export function SiteHeader({ home = false }: { home?: boolean }) {
 return <><header className="sch-public-header">
   <div className={home ? "sch-public-nav sch-header" : "sch-public-nav"}>
    <Logo size={28} textClass="text-[24px]"/>
    <nav aria-label="Main navigation"><Link href="/courses">Courses</Link><Link href={home ? "#experience" : "/how-it-works"}>How we help</Link><Link href="/help">Help</Link></nav>
    <Link href="/app" className="sch-public-workspace">Workspace <span className="sch-workspace-arrow" aria-hidden="true" /></Link>
   </div>
 </header>{!home && <div className="sch-public-notice" role="status">New orders are paused. Existing learners retain access. <Link href="/request">Product update →</Link></div>}</>;
}

export function SiteFooter() {
 return <footer className="alm-site-footer">
  <div className="alm-wrap">
    <div className="alm-footer-grid">
     <div>
      <p className="font-display text-[24px] font-extrabold tracking-[-.045em]">Almanac</p>
      <p className="mt-2 text-[13px] text-white/75">One place. A clearer way to learn.</p>
      <p className="mt-3 max-w-[260px] text-[12px] text-white/60">Learning support for coursework, exam preparation, and independent study.</p>
     </div>
     <nav aria-label="Explore"><strong className="text-[13px] text-white">Explore</strong><Link href="/courses">Courses &amp; resources</Link><Link href="/request">Product update</Link><Link href="/how-it-works">How it works</Link></nav>
     <nav aria-label="Account and help"><strong className="text-[13px] text-white">Your account</strong><Link href="/app">Learning workspace</Link><Link href="/help">Help center</Link><Link href="/contact">Contact support</Link></nav>
     <nav aria-label="Legal"><strong className="text-[13px] text-white">Information</strong><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of service</Link><a href={`mailto:${ALMANAC_SUPPORT_EMAIL}`}>Email support</a></nav>
    </div>
    <div className="alm-footer-meta"><span>© 2026 Almanac. Learning, organized around you.</span><span>Independent learning support. Not affiliated with any school or publisher.</span></div>
  </div>
 </footer>;
}
export const toneBg = { lilac:"bg-lilac",peach:"bg-peach",mint:"bg-mint",sky:"bg-sky" } as const;
