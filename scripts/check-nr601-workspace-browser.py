"""Exercise the coded NR 601 inventory and outline with a local reviewer fixture."""
from os import environ
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

base = environ.get("ALMANAC_TEST_ORIGIN", "http://localhost:3000")
if urlsplit(base).hostname not in {"localhost", "127.0.0.1", "::1"}:
    raise ValueError("Run this fixture against a local app.")

path = "/app/courses/nr-601/review"
fixtures = {
    "approved_items": {},
    "pilot_me": {"id": "nr601-fixture", "label": "Test learner", "name": "Test Learner"},
    "state_get": {},
    "answers_list": [],
    "learning_authorized_courses": [],
    "learning_student_orders": [],
}
midterm = (
    "Geriatric Assessment", "Comprehensive Assessment in Geriatric Primary Care",
    "Midterm flashcards", "Functional, cognitive and frailty screening",
)
final_outline = (
    "Orientation and therapeutic setup", "Risk–benefit and de-intensification",
    "Starting, stopping and shared decisions", "Delirium, dementia and depression",
    "Geriatric pharmacology", "Cardiopulmonary guidelines",
)
writes = []


def handle(route):
    name = urlsplit(route.request.url).path.rsplit("/", 1)[-1]
    if name not in fixtures:
        writes.append(name)
        route.abort()
        return
    route.fulfill(json=fixtures[name], headers={"access-control-allow-origin": "*"})


def open_context(browser, role):
    context = browser.new_context(reduced_motion="reduce")
    context.route("**/rest/v1/**", handle)
    if role != "signed-out":
        context.add_init_script("""localStorage.setItem('almanac.token', JSON.stringify('test-token'))""")
    if role == "reviewer":
        context.add_init_script("""localStorage.setItem('almanac.coach', JSON.stringify('test-coach'))""")
    return context


def audit(page):
    page.add_script_tag(path=environ["ALMANAC_TEST_AXE_JS"])
    violations = page.evaluate("""async () => {
      const result = await axe.run({
        runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']},
      });
      return result.violations.map(({id, nodes}) => [id, nodes.map(({target}) => target)]);
    }""")
    assert not violations, violations


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("ALMANAC_CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
    with open_context(browser, "signed-out") as context:
        page = context.new_page()
        page.goto(base + path)
        expect(page.get_by_role("heading", name="Welcome back")).to_be_visible()
        expect(page.get_by_text("Midterm flashcards")).to_have_count(0)

    with open_context(browser, "learner") as context:
        page = context.new_page()
        page.goto(base + "/app/courses")
        expect(page.get_by_role("heading", name="Your courses", exact=True)).to_be_visible()
        expect(page.get_by_role("link", name="Review NR 601 crash course")).to_have_count(0)
        page.goto(base + path)
        expect(page.get_by_role("heading", name="Course review is restricted")).to_be_visible()
        expect(page.get_by_text("Midterm flashcards")).to_have_count(0)

    with open_context(browser, "reviewer") as context:
        page = context.new_page()
        page.goto(base + "/app/courses")
        page.get_by_role("link", name="Review NR 601 crash course").click()
        sections = page.get_by_role("navigation", name="Crash course sections")
        expect(sections.get_by_role("link", name="Midterm")).to_have_attribute("aria-current", "page")
        materials = page.get_by_role("region", name="Midterm materials")
        expect(materials.get_by_role("listitem")).to_have_count(4)
        for title in midterm:
            expect(materials.get_by_text(title, exact=True)).to_be_visible()
        expect(materials.get_by_text("60 cards", exact=True)).to_be_visible()
        expect(materials.get_by_text("Materials are awaiting review.", exact=False)).to_be_visible()
        expect(materials.get_by_role("link")).to_have_count(0)
        expect(materials.get_by_role("button")).to_have_count(0)
        expect(page.locator("video, audio")).to_have_count(0)

        for width, height in [(320, 640), (360, 800), (390, 844), (768, 1024), (1024, 768), (1440, 900)]:
            page.set_viewport_size({"width": width, "height": height})
            expect(page.get_by_role("heading", name="Start with geriatric assessment.")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), width
            for control in sections.get_by_role("link").all() + [page.get_by_role("button", name="View assessment outline")]:
                rect = control.bounding_box()
                assert rect and rect["height"] >= 44 and rect["width"] >= 44, (width, rect)
            assert page.locator("img[src$='nr601-masthead.webp']").evaluate(
                "async image => { await image.decode(); return image.naturalWidth === 120 && image.naturalHeight === 88 && image.width === 60 && image.height === 44; }"
            )
            if width in (390, 1440) and environ.get("ALMANAC_TEST_SCREENSHOTS"):
                page.screenshot(path=Path(environ["ALMANAC_TEST_SCREENSHOTS"]) / f"nr601-midterm-{width}.png", full_page=True)

        assert page.evaluate("""async () => {
          await document.fonts.ready;
          return [...document.fonts].some(f => f.family.includes('Newsreader') && f.status === 'loaded') &&
            [...document.fonts].some(f => f.family.includes('Instrument Sans') && f.status === 'loaded');
        }""")
        if environ.get("ALMANAC_TEST_AXE_JS"):
            audit(page)

        page.set_viewport_size({"width": 390, "height": 844})
        open_outline = page.get_by_role("button", name="View assessment outline")
        open_outline.focus()
        page.keyboard.press("Enter")
        dialog = page.get_by_role("dialog", name="Assessment outline")
        expect(dialog.get_by_role("listitem")).to_have_count(3)
        expect(dialog.get_by_role("button", name="Close outline")).to_be_focused()
        if environ.get("ALMANAC_TEST_AXE_JS"):
            audit(page)
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
        expect(open_outline).to_be_focused()

        context.set_offline(True)
        sections.get_by_role("link", name="Final").focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name="Start with the Final orientation.")).to_be_visible()
        expect(sections.get_by_role("link", name="Final")).to_have_attribute("aria-current", "page")
        expect(page.get_by_text("50 cards across six units", exact=True)).to_be_visible()
        expect(page.get_by_text("The Numbers That Get Tested", exact=True)).to_be_visible()
        expect(page.get_by_text("Midterm flashcards", exact=True)).to_have_count(0)
        page.get_by_role("button", name="View video outline").click()
        dialog = page.get_by_role("dialog", name="Final outline")
        expect(dialog.get_by_role("listitem")).to_have_text(final_outline)
        dialog.get_by_role("button", name="Close outline").click()
        expect(dialog).not_to_be_visible()
        context.set_offline(False)
        page.reload()
        expect(sections.get_by_role("link", name="Final")).to_have_attribute("aria-current", "page")
        if environ.get("ALMANAC_TEST_AXE_JS"):
            audit(page)
        if environ.get("ALMANAC_TEST_SCREENSHOTS"):
            for width, height in [(390, 844), (1440, 900)]:
                page.set_viewport_size({"width": width, "height": height})
                page.screenshot(path=Path(environ["ALMANAC_TEST_SCREENSHOTS"]) / f"nr601-final-{width}.png", full_page=True)
        page.go_back()
        expect(sections.get_by_role("link", name="Midterm")).to_have_attribute("aria-current", "page")

    assert not writes, writes
    print("NR 601 review passed: role visibility, both inventories and outlines, 320–1440px, artwork, keyboard, offline switching, reload, Back, and no writes.")
