from os import environ
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = environ.get("ALMANAC_TEST_ORIGIN", "http://localhost:3000")
if urlsplit(base).hostname not in {"localhost", "127.0.0.1", "::1"}:
    raise ValueError("Run this fixture only against a local app.")
screenshots = environ.get("ALMANAC_TEST_SCREENSHOTS")
fixture = {
    'approved_items': {},
    'pilot_me': {'id': 'browser-test', 'label': 'Review learner', 'name': 'Review Learner', 'email': None},
    'state_get': {}, 'answers_list': [],
    'learning_authorized_courses': ['advanced-pharmacology', 'advanced-pathophysiology'],
    'learning_student_orders': [],
}

def handle_rpc(route):
    name = route.request.url.rsplit('/', 1)[-1]
    if name not in fixture:
        route.abort()
        return
    route.fulfill(json=fixture[name], headers={"access-control-allow-origin": "*"})

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("ALMANAC_CHROMIUM", "/usr/bin/chromium"), args=['--no-sandbox'])
    signed_out = browser.new_context()
    signed_out.route('**/rest/v1/**', lambda route: route.abort())
    page = signed_out.new_page()
    page.goto(base + '/app')
    expect(page.get_by_role('heading', name='Welcome back')).to_be_visible()
    signed_out.close()
    ctx = browser.new_context(reduced_motion='reduce')
    ctx.route('**/rest/v1/**', handle_rpc)
    ctx.add_init_script(f"""if (location.origin === {base!r}) {{
      localStorage.setItem('almanac.token', JSON.stringify('local-browser-test-token'));
      localStorage.setItem('almanac.coach', JSON.stringify('local-browser-test-coach'));
    }}""")
    page = ctx.new_page()
    page.goto(base + '/app')
    action = page.get_by_role('link', name='Start reading')
    expect(action).to_have_count(1, timeout=15000)
    for width, height in [(1440,900),(1024,768),(768,1024),(390,844),(360,800),(320,640)]:
        page.set_viewport_size({'width': width, 'height': height})
        expect(action).to_be_in_viewport(ratio=1)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), width
        if screenshots and width in (1440, 390):
            page.screenshot(path=Path(screenshots) / f'almanac-today-{width}.png')
        print(f'{width}×{height}: one fully visible action, no horizontal overflow')
    nav = page.get_by_role('navigation', name='Workspace')
    expect(nav.get_by_role('link', name='Today')).to_have_attribute('aria-current', 'page')
    menu = nav.get_by_text('More study tools', exact=True)
    expect(nav.get_by_role('link', name='Guided study')).not_to_be_visible()
    menu.focus()
    page.keyboard.press('Enter')
    for text in ['Guided study', 'Cards', 'My packages', 'Ask a coach', 'NUR-635 midterm']:
        expect(nav.get_by_role('link', name=text)).to_be_visible()
    nav.get_by_role('link', name='Guided study').focus()
    page.keyboard.press('Enter')
    expect(page.get_by_role('main')).to_be_focused()
    expect(nav.get_by_role('link', name='Guided study')).to_have_attribute('aria-current', 'page')
    page.reload()
    expect(nav.get_by_role('link', name='Guided study')).to_have_attribute('aria-current', 'page')
    page.go_back()
    expect(action).to_have_count(1)
    action.click()
    outline = page.get_by_role('button', name='Course outline', exact=True)
    outline.focus()
    page.keyboard.press('Enter')
    dialog = page.get_by_role('dialog', name='Course outline')
    expect(dialog).to_be_visible()
    expect(dialog.get_by_role('button', name='Close the outline')).to_be_focused()
    page.keyboard.press('Escape')
    expect(dialog).not_to_be_visible()
    expect(outline).to_be_focused()
    help_panel = page.get_by_text('Lesson help and feedback', exact=True)
    expect(help_panel).to_be_visible()
    help_panel.click()
    expect(page.get_by_role('button', name='Ask the tutor about this page')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), 'lesson at 320 px'
    print('Lesson outline Escape and focus restoration, mobile help, and lesson reflow passed.')
    for path in ['/', '/courses', '/courses/advanced-pharmacology', '/request']:
        assert page.goto(base + path).ok, path
    print('Signed-out gate, keyboard disclosure, destination focus, current route, reload, Back, and public routes passed.')
