"""Render the title-free loop through the public Fibril API."""
import argparse
import base64
import os
import io
import math
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / '.lab' / 'undertow'


def render(browser, width, frames=None, output=None, spring=False):
    page = browser.new_page(viewport={'width': width, 'height': width*9//16},
                            reduced_motion='reduce', accept_downloads=True)
    page.on('pageerror', lambda e: print(e))
    page.on('console', lambda m: print(m.text) if m.text.startswith('Rendered') else None)
    page.goto((ROOT/'examples'/'undertow.html').as_uri())
    page.wait_for_function('typeof Undertow==="object" && !!window.Fibril')
    name = 'Spring' if spring else 'Undertow'
    page.evaluate("""spring=>{
      window.study=spring ? {options:{preset:'spring',time:0},duration:8} : Undertow
    }""",spring)
    if frames is not None:
        CACHE.mkdir(exist_ok=True, parents=True)
        page.evaluate("""(w)=>{
          fx.destroy()
          const c = document.createElement('canvas')
          c.width=w; c.height=w*9/16
          window.camera=Fibril.createFibril(c,{...study.options,autoplay:false,
            renderer:'webgl2',resize:false,quality:'ultra'})
        }""",width)
        cols = min(4,len(frames))
        h = 144
        sheet = Image.new('RGB',(cols*256,math.ceil(len(frames)/cols)*(h+16)),'#0c0d0f')
        for i, ts in enumerate(frames):
            data=page.evaluate("""t=>{
              camera.seek(t)
              return camera.canvas.toDataURL('image/png').split(',')[1]
            }""",ts)
            raw=base64.b64decode(data)
            (CACHE / f'frame-{ts:g}.png').write_bytes(raw)
            shot=Image.open(io.BytesIO(raw))
            x,y=i%cols*256,i//cols*(h+16)
            sheet.paste(shot.resize((256,h),Image.Resampling.LANCZOS),(x,y))
            ImageDraw.Draw(sheet).text((x+2,y+h),f'{ts:04.2f}',fill='#dddddd')
        sheet.save(CACHE / 'frames.jpg',quality=96)
    else:
        dest=output or ROOT/'release'/f'Fibril-{name}.mp4'
        dest.parent.mkdir(exist_ok=True, parents=True)
        page.set_default_timeout(600000)
        with page.expect_download() as received:
            page.evaluate("""async width=>{
              const movie=await Fibril.renderClip({...study.options,quality:'ultra'},{
                width,height:width*9/16,seconds:study.duration,fps:60,
                bitrate:Math.min(150e6,42e6*(width/1920)**2),
                onProgress(x){
                  const frame=Math.round(x*study.duration*60)
                  if (frame%120===0) console.log('Rendered '+frame+' frames')
                }
              })
              const a=document.createElement('a')
              a.download='Fibril-'+study.options.preset+'.mp4'
              a.href=URL.createObjectURL(movie)
              a.click()
            }""",width)
        received.value.save_as(dest)
        print(dest.name, dest.stat().st_size, 'bytes')
    page.close()


if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--width', type=int, default=1920)
    p.add_argument('--stills', nargs='*', type=float)
    p.add_argument('--out', type=Path)
    p.add_argument('--spring', action='store_true', help='Render the eight-second Spring loop')
    args=p.parse_args()
    if args.width<=0 or args.width%32:
        p.error('width must be a positive multiple of 32')
    times=args.stills
    if times==[]:
        times=[i*(.25 if args.spring else .5) for i in range(24)]
    with sync_playwright() as engine:
        browser=engine.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
        try:
            render(browser,args.width,times,args.out,args.spring)
        finally:
            browser.close()
