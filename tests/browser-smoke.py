"""Optional real Chromium test: pip install playwright; playwright install chromium.
Run uvicorn app:app separately. Set CHROMIUM_PATH to use an existing browser executable.
"""
import os
from playwright.sync_api import sync_playwright

origin = os.getenv("DEMO_URL", "http://127.0.0.1:8000")
with sync_playwright() as p:
    options = {"headless": True, "args": ["--no-sandbox"]}
    if os.getenv("CHROMIUM_PATH"):
        options["executable_path"] = os.environ["CHROMIUM_PATH"]
    browser = p.chromium.launch(**options)
    page = browser.new_page(viewport={"width":1440,"height":1100})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(origin)
    page.locator("#package option").nth(2).wait_for(state="attached")
    page.get_by_role("button", name="What services do you offer?").click()
    page.locator(".bubble").filter(has_text="Refresh includes a hand wash").first.wait_for()
    assert page.locator(".cites").first.is_visible()
    page.locator("#package").select_option("restore")
    page.locator("#vehicle").select_option("suv")
    page.locator("#pet").check()
    page.get_by_role("button", name="Calculate estimate").click()
    page.wait_for_function("document.querySelector('#total').textContent === '$215'")
    page.screenshot(path="screenshot.png", full_page=True)
    page.locator("#message").fill("What about a refund?")
    page.get_by_role("button", name="Send question").click()
    page.get_by_text("Human review suggested", exact=False).wait_for()
    page.get_by_role("button", name="New chat").click()
    assert page.locator("#messages .bubble").count() == 1
    page.set_viewport_size({"width":390,"height":844})
    page.reload()
    page.wait_for_function("document.querySelector('#package').options.length===3")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path="screenshot-mobile.png", full_page=True)
    assert not errors, errors
    browser.close()
    print("Browser smoke passed: FAQ citations, quote selection, escalation, reset, mobile overflow, no JS errors.")
