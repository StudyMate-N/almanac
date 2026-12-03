from os import environ
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

base = environ.get("ALMANAC_TEST_ORIGIN", "http://localhost:3000")
if urlsplit(base).hostname not in {"localhost", "127.0.0.1", "::1"}:
    raise ValueError("Run this check against a local app.")
screenshots = environ.get("ALMANAC_TEST_SCREENSHOTS")
academic = [
    "advanced-pathophysiology", "advanced-pharmacology", "pathophysiology", "pharmacology",
    "advanced-health-assessment", "health-assessment", "medical-surgical-nursing",
    "fundamentals-of-nursing", "maternal-child-nursing", "mental-health-nursing", "pediatric-nursing",
]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=environ.get("ALMANAC_CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    mutations = []
    page.on("request", lambda request: mutations.append(request.url) if request.method == "POST" else None)

    for slug in academic:
        assert page.goto(f"{base}/courses/{slug}").ok, slug
        expect(page.get_by_role("heading", level=1)).to_have_count(1)
        panel = page.get_by_role("complementary", name="Your study package")
        expect(panel.get_by_role("listitem")).to_have_count(4)
        expect(panel.get_by_role("button", name="Review my package")).to_be_enabled()
        expect(panel.get_by_role("button", name="Midterm", exact=True)).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), slug
    print("Shared V4 decision panel and four default formats verified across all 11 academic routes.")

    assert page.goto(f"{base}/courses/practical-ai-skills").ok
    expect(page.get_by_role("heading", name="Your study package")).to_have_count(0)

    page.goto(f"{base}/courses/advanced-pharmacology")
    panel = page.get_by_role("complementary", name="Your study package")
    action = panel.get_by_role("button", name="Review my package")
    page.get_by_role("button", name="Change course context").click()
    context = page.get_by_role("dialog", name="Change course context")
    context.get_by_role("textbox", name="University").fill("Grand Canyon University")
    context.get_by_role("textbox", name="Course code").fill("NUR-635")
    context.get_by_role("button", name="Apply selection").click()
    expect(context).not_to_be_visible()
    expect(panel.get_by_text("Advanced Pharmacology · NUR-635")).to_be_visible()
    expect(panel.get_by_role("button", name="Midterm", exact=True)).to_have_count(0)
    crash = panel.get_by_role("button", name="Crash course")
    expect(crash).to_contain_text("Comprehensive subject review")
    crash.click()

    panel.get_by_role("button", name="Preparing for something else?").click()
    scope = page.get_by_role("dialog", name="Preparing for something else?")
    scope.get_by_label("Assessment type").select_option("Unit / module exam")
    scope.get_by_role("button", name="Use this selection").click()
    expect(scope).not_to_be_visible()

    action.focus()
    page.keyboard.press("Enter")
    review = page.get_by_role("dialog", name="Review your study package")
    expect(review.get_by_label("Preparation scope")).to_have_value("Unit / module exam")
    optional = review.get_by_role("button", name="Include Audio & podcasts")
    optional.click()
    expect(optional).to_be_focused()
    expect(optional).to_have_attribute("aria-pressed", "true")
    review.get_by_role("checkbox", name="Video lessons").uncheck()
    expect(review.get_by_text("4 of 8 formats selected")).to_be_visible()
    review.get_by_role("button", name="Save selection & return").click()
    expect(action).to_be_focused()
    expect(panel.get_by_role("listitem").filter(has_text="Audio & podcasts")).to_be_visible()
    expect(panel.get_by_role("listitem").filter(has_text="Video lessons")).to_have_count(0)

    panel.get_by_text("Customize my package", exact=True).click()
    expect(panel.get_by_role("checkbox", name="Audio & podcasts")).to_be_checked()
    panel.get_by_role("button", name="Include all eight", exact=True).click()
    expect(panel.get_by_role("listitem")).to_have_count(8)
    panel.get_by_text("Customize my package", exact=True).click()

    for width, height in [(1440, 900), (1024, 768), (768, 1024), (390, 844), (360, 800), (320, 640)]:
        page.set_viewport_size({"width": width, "height": height})
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), width
        page.evaluate("scrollTo(0, 0)")
        if screenshots and width in (1440, 390):
            page.screenshot(path=Path(screenshots) / f"course-v4-{width}.png")
        action.click()
        expect(review).to_be_visible()
        assert review.evaluate("element => element.scrollWidth === element.clientWidth"), width
        if width == 1440:
            assert review.evaluate("element => element.scrollHeight === element.clientHeight")
        core = review.get_by_role("region", name="Core resources").bounding_box()
        extras = review.get_by_role("region", name="Make it your own").bounding_box()
        assert (extras["x"] > core["x"]) == (width > 560), width
        if screenshots and width in (1440, 390):
            page.screenshot(path=Path(screenshots) / f"package-v4-{width}.png")
        save = review.get_by_role("button", name="Save selection & return")
        save.scroll_into_view_if_needed()
        expect(save).to_be_in_viewport(ratio=1)
        page.keyboard.press("Escape")
        expect(review).not_to_be_visible()
        expect(action).to_be_focused()
    action.click()
    for checkbox in review.get_by_role("checkbox").all():
        checkbox.uncheck()
    for label in ["Audio & podcasts", "Mind maps", "Infographics", "Presentation slides"]:
        review.get_by_role("button", name=f"Include {label}", exact=True).click()
    expect(review.get_by_text("0 of 8 formats selected")).to_be_visible()
    expect(review.get_by_role("button", name="Save selection & return")).to_be_disabled()
    review.get_by_role("button", name="Restore suggested four").click()
    expect(review.get_by_text("4 of 8 formats selected")).to_be_visible()
    assert not mutations, mutations
    print("Context, alternate scope, crash positioning, format editing, focus, six viewport checks and zero mutations passed.")
