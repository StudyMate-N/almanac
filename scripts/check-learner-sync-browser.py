"""Exercise the existing learner RPC contract against an isolated browser fixture."""
from os import environ
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

base = environ.get("ALMANAC_TEST_ORIGIN", "http://localhost:3000")
if urlsplit(base).hostname not in {"localhost", "127.0.0.1", "::1"}:
    raise ValueError("Run this fixture against a local app.")

profile = {"id": "fixture", "label": "Fixture", "name": "Fixture Learner"}
attempt = {
    "questionId": "test-question", "selected": ["A"], "correct": True,
    "seconds": 12, "mode": "tutor", "sessionId": "fixture-attempt",
    "at": "2026-12-02T09:00:00Z",
}
cache = {"profileId": profile["id"], "state": {}, "dirty": [], "pending": [attempt], "answers": []}
headers = {"access-control-allow-origin": "*"}
rpc = {
    "pilot_me": profile, "state_get": {}, "answers_list": [],
    "learning_authorized_courses": [], "approved_items": {}, "learning_student_orders": [],
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("ALMANAC_CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
    page = browser.new_page()
    answer_writes = []
    acknowledge_answer_writes = False

    def handle(route):
        name = route.request.url.rsplit("/", 1)[-1]
        if name == "answers_add":
            answer_writes.append(route)
            if acknowledge_answer_writes:
                route.fulfill(json=1, headers=headers)
            return
        route.fulfill(json=rpc.get(name), headers=headers)

    page.route("**/rest/v1/**", handle)
    page.goto(base + "/app")
    expect(page.get_by_role("heading", name="Welcome back")).to_be_visible()
    page.evaluate("""([profile, cache]) => {
        localStorage.setItem("almanac.token", JSON.stringify("fixture-code"));
        localStorage.setItem("almanac.profile", JSON.stringify(profile));
        localStorage.setItem("almanac.cache.v2", JSON.stringify(cache));
    }""", [profile, cache])

    with page.expect_request(lambda request: request.url.endswith("/answers_add")):
        page.reload()
    page.evaluate("""() => {
        for (let i = 0; i < 3; i++) window.dispatchEvent(new Event("online"));
    }""")
    answer_writes[0].fulfill(json={"accepted": 1}, headers=headers)
    page.wait_for_function("JSON.parse(localStorage.getItem('almanac.cache.v2')).pending.length === 0")
    restored = page.evaluate("JSON.parse(localStorage.getItem('almanac.cache.v2'))")
    assert restored["answers"] == [attempt], restored
    assert len(answer_writes) == 1, len(answer_writes)

    # Return without network using the real persisted cache from the previous run.
    page.unroute("**/rest/v1/**", handle)
    page.route("**/rest/v1/**", lambda route: route.abort())
    page.reload()
    expect(page.get_by_text("Sync unavailable.")).to_be_visible()
    expect(page.get_by_role("heading", name="Your courses appear here")).to_be_visible()
    restored_offline = page.evaluate("JSON.parse(localStorage.getItem('almanac.cache.v2'))")
    assert restored_offline["answers"] == [attempt] and restored_offline["pending"] == []

    page.unroute("**/rest/v1/**")
    page.route("**/rest/v1/**", handle)
    rpc["answers_list"] = [attempt]
    page.evaluate("window.dispatchEvent(new Event('online'))")
    expect(page.get_by_text("Sync unavailable.")).not_to_be_visible()
    assert len(answer_writes) == 1
    print("Returning learner, one in-flight answer upload, acknowledged cache, offline reload, and reconnect passed.")

    received = {**attempt, "questionId": "accepted-before-disconnect", "at": "2026-12-02T09:01:00Z"}
    pending = {
        **attempt, "questionId": "still-pending", "at": "2026-12-02T09:02:00Z",
        "clientAttemptId": "00000000-0000-4000-8000-000000000002",
    }
    page.evaluate("""(row) => {
        const cache = JSON.parse(localStorage.getItem("almanac.cache.v2"));
        cache.pending = [row];
        localStorage.setItem("almanac.cache.v2", JSON.stringify(cache));
    }""", received)
    with page.expect_request(lambda request: request.url.endswith("/answers_add")):
        page.reload()
    assert page.evaluate("JSON.parse(localStorage.getItem('almanac.cache.v2')).answerWriteUncertain") is True
    acknowledged = {**received, "at": "2026-12-02T09:01:00+00:00"}
    rpc["answers_list"] = [attempt, acknowledged]
    answer_writes[1].abort()
    expect(page.get_by_text("Sync unavailable.")).to_be_visible()
    page.evaluate("window.dispatchEvent(new Event('online'))")
    expect(page.get_by_text("Sync unavailable.")).not_to_be_visible()
    assert len(answer_writes) == 2
    assert page.evaluate("JSON.parse(localStorage.getItem('almanac.cache.v2')).pending") == []

    page.evaluate("""(rows) => {
        const cache = JSON.parse(localStorage.getItem("almanac.cache.v2"));
        cache.pending = rows;
        cache.answerWriteUncertain = true;
        localStorage.setItem("almanac.cache.v2", JSON.stringify(cache));
    }""", [received, pending])
    acknowledge_answer_writes = True
    with page.expect_request(lambda request: request.method == "POST" and request.url.endswith("/answers_add")) as sent:
        page.reload()
    writes = sent.value.post_data_json["p_rows"]
    assert [row["question_id"] for row in writes] == [pending["questionId"]], writes
    assert writes[0]["client_attempt_id"] == pending["clientAttemptId"]
    page.wait_for_function("JSON.parse(localStorage.getItem('almanac.cache.v2')).pending.length === 0")
    assert len(answer_writes) == 3
    restored = page.evaluate("JSON.parse(localStorage.getItem('almanac.cache.v2'))")
    assert restored["answers"] == [attempt, acknowledged, pending], restored
    print("Lost acknowledgement reconciled on reconnect and after reload. Only outstanding answers were sent again.")
