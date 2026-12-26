"""Render README artwork and product screenshots without a network connection."""
from pathlib import Path
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'media'
OUT.mkdir(exist_ok=True)

def asset(route):
    path=urlsplit(route.request.url).path.strip('/')
    file=(ROOT/path).resolve()
    if not file.is_file() or not (file.is_relative_to(ROOT/'docs') or file==ROOT/'tools/overview.html'):
        return route.abort()
    route.fulfill(path=str(file))

with sync_playwright() as p:
    b=p.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','msedge'),headless=True)
    page=b.new_page(viewport={'width':1280,'height':1000},device_scale_factor=1.5)
    page.route('**/*',asset)
    page.goto('http://localhost/tools/overview.html',wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    assert page.locator('[data-icon] svg').count()==10
    for key in ('banner','routes','workshop'):
        page.locator('#'+key).screenshot(path=OUT/(key+'.png'))
    tab=b.new_page(viewport={'width':1480,'height':955})
    tab.route('**/*',asset)
    tab.goto('http://localhost/docs/index.html',wait_until='networkidle')
    tab.locator('#project').wait_for()
    tab.screenshot(path=ROOT/'preview.png')
    tab.locator('nav [data-page=library]').click()
    tab.mouse.move(0,0)
    tab.screenshot(path=OUT/'library.png')
    b.close()
