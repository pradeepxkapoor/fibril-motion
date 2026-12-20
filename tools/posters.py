"""Optional. Regenerate studio thumbnails from the compiled library using Chrome."""
from pathlib import Path
import base64
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'posters'
MOMENTS = dict(tide=1.58, corona=.205, spiral=.56, satin=.63, orbit=.24, signal=.21,
               knot=1.55,medusa=1.45,twist=.95,shell=1.39,crown=2.36,aurora=1.18,
               undertow=5.62,surge=1.71,breaker=.76,spring=.465,gyre=.883,rain=1.61)


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'), headless=True)
        page = browser.new_page()
        page.set_content('<canvas width="420" height="248"></canvas>')
        page.add_script_tag(path=str(ROOT/'dist'/'fibril.global.js'))
        for preset, time in MOMENTS.items():
            data = page.evaluate('''([preset, time]) => {
              const canvas = document.querySelector('canvas')
              const fx = Fibril.createFibril(canvas, {
                preset, time, resize:false, quality:'high', autoplay:false,
              })
              const result = canvas.toDataURL('image/webp',.94)
              fx.destroy()
              return result.split(',')[1]
            }''', [preset, time])
            (OUT/(preset + '.webp')).write_bytes(base64.b64decode(data))
        browser.close()


if __name__ == '__main__':
    main()
