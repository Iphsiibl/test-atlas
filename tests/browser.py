"""End-to-end checks in an isolated browser. Use --live to test GitHub Pages."""
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(Path(__file__).resolve().parents[1]/"docs"),**kwargs)

    def do_GET(self):
        if not self.path.startswith('/test-atlas/'):
            return self.send_error(404)
        self.path=self.path[len('/test-atlas'):]
        return super().do_GET()

    def log_message(self,*args):
        pass

if '--live' in sys.argv:
    origin='https://iphsiibl.github.io/test-atlas/'
else:
    server=ThreadingHTTPServer(('127.0.0.1',0),Site)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}/test-atlas/'

with sync_playwright() as p:
    browser=p.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','msedge'),headless=True)
    page=browser.new_page(viewport={'width':1440,'height':920},locale='zh-CN')
    page.set_default_timeout(5500)
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.on('response',lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    # Exercise clipboard writes without replacing the tester's system clipboard.
    page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.lastCopy=t}}})")
    find=page.locator
    click=lambda q:find(q).first.click()
    page.goto(origin,timeout=30000,wait_until='networkidle')
    expect(find('html')).to_have_attribute('data-theme','light')
    expect(find('#project')).to_be_visible()
    expect(find('.sample')).to_have_count(3)
    assert not find('#catalog').is_visible()
    requests=[]
    # Edge can re-request the same favicon after a change of URL fragment.
    def check_request(req):
        if req.method!='GET' or req.url!=origin+'brand.svg' or req.post_data:
            requests.append(req.url)
    page.on('request',check_request)
    click('#generate')
    expect(find('#input-help')).to_contain_text('描述')
    field=find('#project')
    personal='本地回归示例-X9'
    field.fill('我用 Next.js 开发了一个商城，支持微信支付、购物车和优惠券，准备上线。'+personal+' <test>')
    field.press('End')
    field.press('/')
    assert field.input_value().endswith('/')
    field.press('Control+Enter')
    expect(find('#suggestions')).to_be_visible()
    for key in ('idempotency','webhook','boundary','concurrency','e2e','smoke','deploy'):
        expect(find('[data-test="'+key+'"]')).to_be_checked()
    assert find('[data-test]').count()==int(find('#total').text_content())
    click('[data-pick="all"]')
    assert find('[data-test]:checked').count()==find('[data-test]').count()
    click('[data-pick="first"]')
    assert not find('.tier-1 [data-test]:checked').count()
    click('[data-group="1"]')
    assert find('.tier-1 [data-test]:checked').count()>0
    click('[data-pick="none"]')
    expect(find('#copy-plan')).to_be_disabled()
    click('[data-test="idempotency"]')
    click('.test-row a[href="#recommend/idempotency"]')
    expect(find('#dialog-title')).to_have_text('幂等性测试')
    page.keyboard.press('Escape')
    expect(find('#details')).not_to_be_visible()
    expect(find('[data-test="idempotency"]')).to_be_checked()
    click('.copy-aside [data-extras]')
    find('#extra-query').fill('模型漂移')
    click('[data-add="drift"]')
    expect(find('#picked')).to_have_text('2')
    click('#preview-plan')
    preview=find('#prompt-panel pre').text_content()
    assert all(text in preview for text in (personal,'<test>','幂等性测试','模型漂移测试','Next.js'))
    assert '并发测试' not in preview and '端到端测试' not in preview
    assert find('#prompt-panel test').count()==0
    click('#copy-preview')
    assert page.evaluate('window.lastCopy')==preview
    click('#copy-plan')
    assert page.evaluate('window.lastCopy')==preview
    assert not requests,requests
    assert personal not in page.url
    assert personal not in page.evaluate('JSON.stringify([localStorage,sessionStorage])')
    click('[data-edit]')
    field.fill('我做了一个不含登录和支付的博客')
    expect(find('#suggestions')).not_to_be_visible()
    click('#generate')
    expect(find('[data-test="link"]')).to_be_checked()
    expect(find('[data-test="auth"]')).to_have_count(0)
    click('#erase')
    field.fill('测试密钥 '+'sk'+'-'+'x'*24)
    assert 'x'*24 not in field.input_value()
    click('#erase')
    click('[data-sample="2"]')
    expect(find('[data-test="retrieval"]')).to_be_checked()
    for width in (320,360,390,540,741,768,960,1280):
        page.set_viewport_size({'width':width,'height':800})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
    page.set_viewport_size({'width':375,'height':740})
    click('.mobile-extra')
    find('#extra-query').fill('对账')
    click('[data-add="reconcile"]')
    click('#copy-plan')
    assert '数据对账测试' in page.evaluate('window.lastCopy')
    assert not errors,errors
    assert not requests,requests
    print('OK recommendation, selection, manual additions, prompt preview, privacy and mobile copy')
    click('nav [data-page="library"]')
    expect(find('.card')).to_have_count(8)
    expect(find('#results-title span')).to_have_text('200')
    expect(find('.card h3').first).to_have_text('单元测试')
    assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
    assert page.evaluate("document.fonts.check('16px Inter')")
    for w in (320,360,375,390,430,540,680,768,960,1024,1180,1280,1440,1920):
        page.set_viewport_size({'width':w,'height':840})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),w
        assert page.evaluate("document.querySelectorAll('svg.icon').length>50")
    print('OK layouts, font, SVG, base path')
    page.keyboard.press('/')
    expect(find('#query')).to_be_focused()
    find('#query').fill('重复扣款')
    expect(find('.card h3').first).to_have_text('幂等性测试')
    find('#query').fill('constructor')
    expect(find('.empty')).to_be_visible()
    click('[data-reset]')
    click('.hot button:nth-of-type(2)')
    expect(find('.card h3').first).to_have_text('端到端测试')
    click('#clear')
    click('[data-cat="gauge"]')
    click('#filter')
    click('[data-level="3"]')
    assert find('.card').count()>0
    assert find('.card').count()==find('.card .l3').count()
    assert set(find('.tag').all_text_contents())=={'性能测试'}
    click('#filter')
    click('[data-level="0"]')
    click('[data-cat=""]')
    click('[data-view="list"]')
    expect(find('#results.list')).to_be_visible()
    click('#pager [aria-label="下一页"]')
    expect(find('#pager [aria-current]')).to_have_text('2')
    click('[aria-label="上一页"]')
    click('[data-view="grid"]')
    print('OK filtering, search, keyboard, view and paging')
    click('.card h3 a')
    expect(find('#details')).to_be_visible()
    find('#scope').fill('我的计价器 <test>')
    click('#details summary')
    expect(find('#preview')).to_contain_text('我的计价器 <test>')
    assert find('#preview test').count()==0
    click('[data-copy]')
    assert '我的计价器 <test>' in page.evaluate('window.lastCopy')
    click('[data-link]')
    assert page.evaluate('window.lastCopy')==origin+'#library/unit'
    click('#details [data-save]')
    page.keyboard.press('Escape')
    expect(find('#details')).not_to_be_visible()
    click('#theme')
    page.reload(wait_until='networkidle')
    expect(find('html')).to_have_attribute('data-theme','dark')
    click('#theme')
    expect(find('html')).to_have_attribute('data-theme','light')
    click('nav [data-page="favorites"]')
    expect(find('.card')).to_have_count(1)
    click('[data-plan]')
    assert '单元测试' in page.evaluate('window.lastCopy')
    click('.card .bookmark')
    expect(find('.empty')).to_be_visible()
    print('OK method links, prompt customization, copy, storage and favorites')
    page.set_viewport_size({'width':375,'height':740})
    click('nav [data-page="guides"]')
    expect(find('.card')).to_have_count(12)
    click('.guide h3 a')
    click('a.step')
    expect(find('#dialog-title')).to_have_text('代码评审')
    click('.back')
    expect(find('.step')).to_have_count(5)
    click('[data-copy]')
    assert '验收' in page.evaluate('window.lastCopy')
    click('[data-close]')
    expect(find('dialog')).not_to_be_visible()
    page.goto(origin+'#guides/shop/idempotency')
    page.reload(wait_until='networkidle')
    expect(find('#dialog-title')).to_have_text('幂等性测试')
    assert page.evaluate("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
    click('[data-close]')
    expect(find('dialog')).not_to_be_visible()
    click('nav [data-page="library"]')
    click('[data-cat="brain-circuit"]')
    expect(find('#results-title')).to_contain_text('AI 与大模型')
    click('#references')
    expect(find('.source')).to_have_count(10)
    click('[data-close]')
    expect(find('dialog')).not_to_be_visible()
    assert not errors,errors
    print('OK mobile, guides, deep links, history, references. No browser errors.',origin)
    browser.close()
