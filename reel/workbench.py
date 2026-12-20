"""Capture the actual built Studio controls; the film supplies the live canvas behind them."""
import base64
import math
from pathlib import Path


def capture(browser,width):
    page=browser.new_page(viewport={'width':1280,'height':720},
                          device_scale_factor=max(1,math.ceil(width/1280)))
    page.goto((Path(__file__).resolve().parent.parent/'index.html').as_uri())
    page.locator('[data-bank="0"]').click()
    page.evaluate("document.fonts.ready")
    page.evaluate("""() => {
        const slider=document.querySelector('#scrub')
        slider.value='1.48'
        slider.dispatchEvent(new Event('input'))
    }""")
    page.add_style_tag(content="""
        html,body,#stage {background:transparent!important}
        #art,#elapsed,#scrub {visibility:hidden!important}
        * {transition:none!important}
    """)
    def snap():
        img=page.screenshot(omit_background=True,animations='disabled')
        return 'data:image/png;base64,'+base64.b64encode(img).decode('ascii')
    def rect(target):
        return page.locator(target).bounding_box()
    page.evaluate("document.querySelector('#art').getBoundingClientRect()")
    names=['.card[data-id=spiral]','.swatch[data-id=nacre]','#code']
    info={k:rect('#'+k) for k in ['art','elapsed','scrub']}
    info['touch']=[rect(n) for n in names]
    frames=[snap()]
    for i,n in enumerate(names):
        page.evaluate("""n=>{
            if(n==='#code') {
              const slider=document.querySelector('#scrub')
              slider.value='3.828'
              slider.dispatchEvent(new Event('input'))
            }
            document.querySelector(n).click()
        }""",n)
        if i==2:
            page.evaluate("document.querySelector('[data-format=module]').click()")
            page.add_style_tag(content="""
                body>:not(dialog) {visibility:hidden!important}
                dialog::backdrop {background:transparent!important;backdrop-filter:none!important}
            """)
            info['dialog']=rect('#code-modal')
        frames.append(snap())
    page.close()
    return dict(info,frames=frames)
