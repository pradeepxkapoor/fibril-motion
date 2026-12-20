"""Render the source documentation from the local executable demos."""
import io
import os
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
DOCS=ROOT/'docs'
RELEASE=ROOT/'release'


def page_for(browser, path, width=1350, height=845):
    page=browser.new_page(viewport={'width':width, 'height':height},reduced_motion='reduce')
    page.goto(path.as_uri())
    page.evaluate('document.fonts.ready')
    return page


def picture(page, name):
    data=page.screenshot()
    frame=Image.open(io.BytesIO(data))
    frame.save(DOCS/(name+'.webp'),quality=91,method=5)


def screenshots(browser):
    page=page_for(browser,ROOT/'index.html')
    picture(page,'studio')
    page.locator('[data-mode="components"]').click()
    page.wait_for_function("document.querySelectorAll('canvas').length>5")
    picture(page,'controls')
    page.close()
    for filename, name in [
        ('Ripple-Score','score'),('Wave-Layers','layers'),('Tide','tide'),
        ('Overtone','album'),('Posters','posters'),('Undertow','wave')
    ]:
        page=page_for(browser,RELEASE/('Fibril-'+filename+'.html'))
        if name=='wave':
            page.evaluate("fx.seek(7.52)")
        if name=='layers':
            page.locator('#wipe').click()
            page.locator('#wipe-position').fill('32')
        page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
        picture(page,name)
        page.close()


def surface(browser):
    page=browser.new_page(viewport={'width':1440,'height':810})
    page.set_content('<style>body{margin:0}</style><canvas width="1440" height="810"></canvas>')
    page.add_script_tag(path=str(ROOT/'dist'/'fibril.global.js'))
    page.evaluate("""()=>{
      window.fx=Fibril.createFibril(document.querySelector('canvas'),{
        preset:'spring',time:10/24,quality:'ultra',resize:false,autoplay:false
      })
    }""")
    picture(page,'spring')
    sheet=Image.new('RGB',(1491,420),'#0a0b0c')
    for i,f in enumerate([2,6,10,14,18,21,24,32]):
        page.evaluate('f=>fx.seek(f/24)',f)
        source=Image.open(io.BytesIO(page.screenshot()))
        sheet.paste(source.resize((372,209),Image.Resampling.LANCZOS),(i%4*373,i//4*210))
    sheet.save(DOCS/'structure.webp',quality=93,method=5)
    page.close()


if __name__=='__main__':
    (ROOT/'.lab').mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
        screenshots(browser)
        surface(browser)
        browser.close()
