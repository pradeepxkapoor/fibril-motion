"""Exercise the two live material layers and their shared clock."""
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'.lab'/'browser'
OUT.mkdir(exist_ok=True,parents=True)


def verify(browser):
    page=browser.new_page(viewport={'width':1420, 'height':904},reduced_motion='reduce')
    page.set_default_timeout(10000)
    errors=[]
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    name='layers'
    page.goto((ROOT/'release'/'Fibril-Wave-Layers.html').as_uri())
    page.evaluate('document.fonts.ready')
    page.wait_for_function('typeof fx==="object"')
    assert page.locator('#view').input_value()=='web'
    assert page.evaluate('Math.abs(fx.time-34/60*.75)<1e-7 && !playing && base.time===fx.time')
    page.screenshot(path=OUT/f'{name}-study.png',full_page=True)
    page.locator('#prev').click()
    page.keyboard.press('ArrowLeft')
    assert page.locator('#count').inner_text()=='f032'
    page.locator('#play').click()
    page.wait_for_function('frame>=37 && frame<460')
    page.locator('#play').click()
    assert page.evaluate('!playing && fx.time===time() && fx.time===base.time')
    page.locator('#wipe').click()
    page.locator('#wipe-position').fill('32')
    assert page.evaluate("document.getElementById('pair').style.getPropertyValue('--x')==='32%'")
    page.locator('#scrub').fill('34')
    page.screenshot(path=OUT/f'{name}-wipe.png',full_page=True)
    page.locator('#wipe').click()
    page.locator('#view').select_option('crest')
    assert page.evaluate('!!base && base.material.web===0')
    page.locator('#view').select_option('bare')
    assert page.evaluate('base.material.coupling===1 && fx.material.coupling===0 && base.material.pattern==="plume"')
    page.locator('#backlight').fill('.4')
    assert page.evaluate('fx.material.backlight===.4')
    page.locator('#reset').click()
    assert page.evaluate('fx.material.backlight===0')
    for n in ['Breaker','Gyre','Undertow','Spring']:
        page.get_by_role('button',name=n,exact=True).click()
        assert page.evaluate('fx.material.pattern===preset() && fx.time===time()')
    page.locator('#view').select_option('web')
    assert page.evaluate('base.material.crest===0')
    assert page.locator('#elapsed').inner_text()=='0.567 s'
    page.locator('#scrub').fill('479')
    page.locator('#next').click()
    assert page.evaluate('frame===0 && fx.time===base.time && fx.time===0')
    page.locator('#prev').click()
    assert page.evaluate('frame===479')
    for w,h in [(1024,768),(706,740),(390,844),(320,710)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_function('Math.abs(fx.canvas.width-fx.canvas.getBoundingClientRect().width)<3')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        if w==390: page.screenshot(path=OUT/f'{name}-mobile.png',full_page=True)
    assert not errors,errors
    page.close()
    print(name, 'study, playback, wipe, layers, chapters, keyboard, controls and sizes passed',flush=True)


if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
        verify(browser)
        browser.close()
