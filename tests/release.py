"""Smoke-test a freshly extracted toolkit, including the standalone skill."""
from pathlib import Path
from zipfile import ZipFile
import os
import subprocess
import tempfile
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'.lab'/'browser'
OUT.mkdir(exist_ok=True,parents=True)
TEST=Path(tempfile.mkdtemp(prefix='unpack-',dir=ROOT/'.lab'))
KIT=TEST/'Fibril-Toolkit'
SOURCE=TEST/'Fibril'
SKILL=TEST/'fibril-motion'


def unpack(file):
    with ZipFile(file) as pack:
        assert pack.testzip() is None
        for name in pack.namelist():
            assert (TEST/name).resolve().is_relative_to(TEST)
            assert not name.lower().endswith(('.mp4','.mov','.webm'))
        pack.extractall(TEST)


def links(page):
    values=page.evaluate("""()=>{
      const links=[...document.links].map(a=>a.getAttribute('href'))
      const bad=links.filter(s=>s.startsWith('#') && !document.getElementById(s.slice(1)))
      const ids=[...document.querySelectorAll('[id]')].map(el=>el.id)
      const images=[...document.images].filter(el=>!el.complete || !el.naturalWidth)
      return [links,bad,ids.length-(new Set(ids)).size,images.length]
    }""")
    assert not any(values[1:]), values[1:]
    for href in values[0]:
        name=unquote(href.split('#')[0])
        if name:
            assert (KIT/name).is_file(),name


def check(browser):
    errors=[]
    def watch(page):
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url[:120]) if r.url.startswith(('http:','https:')) else None)
        page.set_default_timeout(8000)
        return page
    page=watch(browser.new_page(viewport={'width':1440,'height':920},reduced_motion='reduce'))
    page.context.set_offline(True)
    for filename,key in [('Start-Here.html','kit'), ('Fibril-Guide.html','guide')]:
        page.goto((KIT/filename).as_uri())
        page.evaluate('document.fonts.ready')
        links(page)
        for w,h in [(1440,920),(960,708),(690,830),(390,844),(320,710)]:
            page.set_viewport_size({'width':w,'height':h})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(filename,w)
            if w in (1440,390):
                page.screenshot(path=OUT/(key+str(w)+'.png'),full_page=key=='kit')
        page.set_viewport_size({'width':1440,'height':920})
        if key=='kit':
            assert page.evaluate("!fx.playing && fx.time===.442")
            page.locator('#play').click()
            page.wait_for_function("fx.time>.5")
            page.locator('#play').click()
            assert page.evaluate("!fx.playing")
            for tag in ['draw','components','ember']:
                with page.expect_navigation():
                    page.locator('a[href$="#'+tag+'"]').first.click()
                tab='studio' if tag=='ember' else tag
                assert page.locator('[data-mode="'+tab+'"]').get_attribute('aria-pressed')=='true'
                if tag=='ember':
                    assert page.locator('#title').text_content()=='Spring'
                page.go_back()
            print('Offline launcher, shortcuts, pause and responsive layout passed')
        else:
            for slug in ['api','recipes','motion','films','sources']:
                page.locator('nav a[href="#'+slug+'"]').click()
                assert page.evaluate('location.hash')=='#'+slug
                assert page.locator('#'+slug+' h1').is_visible()
            page.locator('a[href="#source-src-spring-ts"]').first.click()
            page.wait_for_function("document.getElementById('source-src-spring-ts').open")
            assert 'springModel' in page.locator('#source-src-spring-ts code').inner_text()
            assert page.locator('.sample').count()>20
            assert page.locator('article h2').count()>=20
            print('Guide anchors, source links and embedded images passed')
    for name in ['Wave-Layers','Overtone','Ripple-Score','Posters','Tide','Undertow']:
        page.goto((KIT/('Fibril-'+name+'.html')).as_uri())
        page.wait_for_function("!!window.Fibril && !!document.querySelector('canvas')")
        if name=='Wave-Layers':
            assert page.locator('canvas').count()==2
            page.locator('#play').click()
            page.wait_for_function('frame>34')
        page.evaluate('document.fonts.ready')
    page.goto((TEST/'seed.html').as_uri())
    assert page.evaluate("fx.material.pattern==='spring' && !fx.playing && fx.time===.465")
    page.locator('button').click()
    page.wait_for_function('fx.time>.51')
    page.locator('button').click()
    assert not page.evaluate('fx.playing')
    page.close()
    if errors:
        raise RuntimeError(errors)
    print('All HTML entry points and offline skill starter passed, no remote traffic')


if __name__=='__main__':
    unpack(ROOT/'release'/'Fibril-Toolkit.zip')
    unpack(KIT/'Fibril-Source.zip')
    unpack(KIT/'fibril-motion-skill.zip')
    print('Unpacked toolkit under', TEST.name,flush=True)
    for file in ['SKILL.md','references/api.md','references/recipes.md','assets/fibril.global.js',
                 'assets/module/fibril.d.ts','assets/module/fibril.js','agents/openai.yaml','scripts/seed.mjs']:
        assert (SKILL/file).read_bytes()==(SOURCE/'skills'/'fibril-motion'/file).read_bytes()
    assert (KIT/'fibril.global.js').read_bytes()==(SOURCE/'dist'/'fibril.global.js').read_bytes()
    subprocess.run(['node',SKILL/'scripts'/'seed.mjs','seed.html','spring'],cwd=TEST,check=True)
    second=subprocess.run(['node',SKILL/'scripts'/'seed.mjs','seed.html','spring'],cwd=TEST,capture_output=True)
    assert second.returncode!=0 and b'EEXIST' in second.stderr
    with sync_playwright() as p:
        browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
        check(browser)
        browser.close()
