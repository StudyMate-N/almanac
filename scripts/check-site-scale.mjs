import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const base = process.env.ALMANAC_VISUAL_URL;
const output = process.env.ALMANAC_VISUAL_OUTPUT;
assert.ok(base && output, "Set ALMANAC_VISUAL_URL and ALMANAC_VISUAL_OUTPUT");
const { chromium } = await import(process.env.ALMANAC_PLAYWRIGHT_MODULE || "playwright");
const widths = [1920, 1440, 1280, 1024, 768, 390, 360];
const routes = {
  home: "/", catalogue: "/courses", pathophysiology: "/courses/advanced-pathophysiology",
  pharmacology: "/courses/advanced-pharmacology", elective: "/courses/practical-ai-skills",
  planned: "/courses/pediatric-nursing", process: "/how-it-works", request: "/request",
  planner: "/study-plan-preview", price: "/study-plan-preview?review=1&institution=gcu&subject=pharmacology&level=graduate&course=unspecified&assessment=midterm&days=7&minutes=45&format=guide&sku=EXAM_FOCUS",
  invoice: "/invoice?id=visual-example&token=fixture", about: "/about", contact: "/contact",
  help: "/help", privacy: "/privacy", terms: "/terms", signin: "/app",
  today: "/app", library: "/app/courses", "learner-course": "/app/courses/advanced-pathophysiology",
  practice: "/app/practice", progress: "/app/progress", compass: "/app/learning-compass",
  orders: "/app/orders", "order-learning": "/app/orders/visual-example/learn", "learner-coach": "/app/coach", setup: "/app/setup",
  lesson: "/app/learn/s1-tp1", guide: "/app/guide/s1", review: "/app/review", exam: "/app/exam/midterm",
  "practice-set": "/app/practice/s1-tp1", case: "/app/case/visual-example", sprint: "/app/midterm/nur635",
  staff: "/coach", "staff-requests": "/coach/learning-requests", "staff-enrollment": "/coach/external-enrollment",
  "staff-sprint": "/coach/nur635-midterm", "staff-sprint-preview": "/coach/nur635-midterm/preview",
};
const learner = new Set(Object.keys(routes).slice(Object.keys(routes).indexOf("today"), Object.keys(routes).indexOf("staff")));
const profile = { id: "visual-learner", label: "Visual review", name: "Avery Example", email: "avery@example.test" };
const invoice = {
  invoice: {
    id: "visual-example", invoiceRef: "ALM-VISUAL", name: profile.name, email: profile.email,
    subject: "Advanced Pathophysiology", goal: "Organize my study plan", kind: "exam_prep",
    deliveryMethod: "workspace", speed: "standard", addons: [], units: 2, baseUsd: 80,
    addonUsd: 0, quoteUsd: 80, turnaroundDays: 7, paymentStatus: "unpaid", status: "pending",
    createdAt: "2026-12-01T12:00:00Z", payableCadCents: 11000, rateCadPerUsd: 1.375,
    rateDate: "2026-12-01", fxSource: "Browser fixture", quoteValidUntil: "2099-12-08T12:00:00Z",
    learningPlanStatus: "pending",
  },
  bank: { name: "Example Bank", beneficiary: "Example Beneficiary", address: "Example address",
    accountNumber: "00000000", accountType: "Checking", institution: "000", transit: "00000", currency: "CAD" },
  whatsappNumber: null,
};
const rpc = {
  pilot_me: profile, state_get: {}, approved_items: {}, answers_list: [],
  learning_authorized_courses: ["advanced-pathophysiology", "advanced-pharmacology"],
};
const measures = {
  header: ".sch-header,.sch-public-nav,.alm-workspace-topbar",
  main: "main", hero: ".sch-hero,.sch-course-hero", h1: "main h1,h1",
  section: ".sch-section,.alm-section", card: ".sch-gallery-card,.alm-catalog-card,.alm-card,.alm-desk-card",
  cardHeading: ".sch-gallery-card h3,.alm-catalog-card h3,.alm-desk-card h2",
  sidebar: ".alm-workspace aside.sticky", sectionHeading: ".sch-gallery h2,.alm-section-title",
  action: ".sch-primary,.alm-action,.alm-desk-btn,.sch-auth-submit",
  footer: "footer", media: ".sch-aperture,.alm-course-media,.sch-course-art",
};
const browser = await chromium.launch({ executablePath: process.env.ALMANAC_CHROMIUM_PATH });
const results = [];
const reviewWidths = process.env.ALMANAC_VISUAL_WIDTHS?.split(",").map(Number) || widths;
const evidence = process.env.ALMANAC_VISUAL_SCREENSHOTS !== "0";

try {
  await mkdir(output, { recursive: true });
  // Two independent viewport workers keep the full-page render matrix practical.
  let next = 0;
  await Promise.all(Array.from({ length: 2 }, async () => {
    while (next < reviewWidths.length) {
      const width = reviewWidths[next++];
      for (const useFixture of [false, true]) {
        const context = await browser.newContext({
          viewport: { width, height: width <= 390 ? 844 : 1000 },
          reducedMotion: "reduce", isMobile: width <= 390, hasTouch: width <= 390,
        });
        await context.route("**/*", route => {
          const url = new URL(route.request().url());
          if (url.pathname === "/api/learning-invoices") return route.fulfill({ json: invoice });
          if (url.pathname.startsWith("/rest/v1/rpc/")) {
            const name = url.pathname.split("/").at(-1);
            return route.fulfill({ json: rpc[name] ?? [], headers: { "access-control-allow-origin": "*" } });
          }
          return url.origin === base && !url.pathname.startsWith("/api/") ? route.continue() : route.abort();
        });
        if (useFixture) await context.addInitScript(() => {
          localStorage.setItem("almanac.token", JSON.stringify("visual-fixture"));
          localStorage.setItem("almanac.coach", JSON.stringify("visual-fixture"));
        });
        const page = await context.newPage();
        try {
          for (const [name, path] of Object.entries(routes)) {
            if (learner.has(name) !== useFixture) continue;
            const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
            if (useFixture || name === "signin") {
              await page.locator('[aria-label="Loading your plan"]').waitFor({ state: "hidden" });
            }
            if (name === "invoice") await page.getByRole("heading", { name: "Invoice", exact: true }).waitFor();
            if (useFixture) assert.equal(await page.getByRole("heading", { name: "Welcome back" }).count(), 0, name);
            if (name === "signin") await page.getByLabel("Access code").waitFor();
            if (name === "price" && process.env.ALMANAC_VISUAL_ASSERT === "1") {
              await page.locator("[data-study-minutes]").waitFor();
              await page.getByText("Indicative price · not an offer", { exact: true }).waitFor();
            }
            await page.evaluate(() => document.fonts.ready);
            const metrics = await page.evaluate(selectors => {
              const size = element => {
                const box = element.getBoundingClientRect();
                const style = getComputedStyle(element);
                return { width: Math.round(box.width), height: Math.round(box.height), font: parseFloat(style.fontSize), line: style.lineHeight, padding: style.padding, radius: style.borderRadius };
              };
              const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
              const offenders = overflow > 1 ? [...document.querySelectorAll("body *")].filter(el => {
                const box = el.getBoundingClientRect();
                return box.width > 0 && box.right > innerWidth + 1 && !el.closest(".sch-gallery-rail,.sch-institutions-rail");
              }).slice(0, 8).map(el => el.tagName + "." + String(el.className).slice(0, 145)) : [];
              const rail = document.querySelector(".sch-gallery-rail");
              let completeCards = null;
              let gap = null;
              if (rail) {
                const bounds = rail.getBoundingClientRect();
                const cards = [...rail.querySelectorAll("[data-course]")].map(el => el.getBoundingClientRect());
                completeCards = cards.filter(box => box.left >= bounds.left - 1 && box.right <= bounds.right + 1).length;
                gap = cards.length > 1 ? Math.round(cards[1].left - cards[0].right) : null;
              }
              return {
                completeCards, gap,
                viewport: document.documentElement.clientWidth, overflow, offenders,
                pageHeight: document.documentElement.scrollHeight,
                title: document.querySelector("h1")?.textContent?.trim() || document.title,
                ...Object.fromEntries(Object.entries(selectors).map(([key, selector]) => {
                  const element = [...document.querySelectorAll(selector)].find(el => el.getBoundingClientRect().width > 0);
                  return [key, element ? size(element) : null];
                })),
              };
            }, measures);
            const file = `${width}/${name}.jpg`;
            results.push({ width, name, route: path, file, status: response.status(), ...metrics });
            if (evidence) {
              await mkdir(join(output, String(width)), { recursive: true });
              await page.screenshot({ path: join(output, file), fullPage: true, type: "jpeg", quality: 76, animations: "disabled", timeout: 25000 });
            }
          }
        } finally {
          await context.close();
        }
      }
      console.log("Captured", width, "px");
    }
  }));
  results.sort((a, b) => widths.indexOf(a.width) - widths.indexOf(b.width) || Object.keys(routes).indexOf(a.name) - Object.keys(routes).indexOf(b.name));
  await writeFile(join(output, "measurements.json"), JSON.stringify(results, null, 2));
  const problems = results.filter(row => row.status !== 200 || row.overflow > 1);
  console.log(JSON.stringify({ captures: results.length, problems: problems.map(({ width, name, status, overflow, offenders }) => ({ width, name, status, overflow, offenders })) }, null, 2));
  if (process.env.ALMANAC_VISUAL_ASSERT === "1") {
    assert.deepEqual(problems, [], "Every audited page must render without document overflow");
    assert.ok(results.every(row => row.viewport === row.width), "Use the requested viewport width");
    for (const row of results.filter(result => result.name === "home")) {
      assert.equal(row.completeCards, row.width >= 1200 ? 4 : row.width >= 900 ? 3 : row.width >= 600 ? 2 : 1);
      assert.ok(row.card.height >= 360 && row.card.height <= 410, "Course card height");
      assert.ok(row.action.height >= 44 && row.action.height <= 48, "Home primary action");
      if (row.width >= 1280) {
        assert.ok(row.header.height >= 64 && row.header.height <= 76, "Desktop navigation height");
        assert.ok(row.h1.font >= 48 && row.h1.font <= 60, "Desktop hero scale");
        assert.ok(row.sectionHeading.font >= 32 && row.sectionHeading.font <= 40, "Desktop section scale");
        assert.ok(row.cardHeading.font >= 18 && row.cardHeading.font <= 22, "Desktop card title scale");
        assert.ok(row.card.width >= 280 && row.card.width <= 310 && row.gap >= 20 && row.gap <= 26, "Desktop course card footprint");
      }
    }
  }
} finally {
  await browser.close();
}
