"""Real browser smoke test and screenshot capture."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

directory=Path(__file__).resolve().parent
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(directory)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":1280,"height":900},device_scale_factor=1)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="networkidle")
        expect(page.locator("#issues tr")).to_have_count(4)
        page.locator("#input").fill("not json")
        page.get_by_role("button",name="Validate records").click()
        expect(page.locator("#issues tr")).to_have_count(0)
        page.get_by_role("button",name="Reset example").click()
        expect(page.locator("#issues tr")).to_have_count(4)
        assert not errors,errors
        Path("artifacts").mkdir(exist_ok=True)
        page.screenshot(path="artifacts/browser.png",full_page=True)
        browser.close()
        print("Browser interactions passed; screenshot captured.")
finally:
    server.shutdown()
