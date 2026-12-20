"""Offline integration suite for the built library, Studio and exported artifacts."""
from pathlib import Path
import json
import os
import re
import subprocess

import imageio_ffmpeg
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
os.chdir(ROOT)
OUT=ROOT/'.lab'/'browser'
OUT.mkdir(exist_ok=True,parents=True)
ERRORS=[]
TRAFFIC=[]
REPORT={}
FF=imageio_ffmpeg.get_ffmpeg_exe()


def watch(page):
    page.set_default_timeout(7500)
    page.on('pageerror',lambda error: ERRORS.append(error.stack[:500] if error.stack else str(error)))
    def on_console(m):
        if m.type=='error' or 'INVALID_' in m.text or 'CONTEXT_LOST' in m.text:
            ERRORS.append(m.type+': '+m.text[:170])
    page.on('console',on_console)
    page.on('request',lambda request: TRAFFIC.append(request.url) if request.url.startswith(('http:','https:')) else None)
    return page


def open_page(browser,filename='index.html',size=(1350,845),reduce=True):
    page=watch(browser.new_page(viewport={'width':size[0],'height':size[1]},
              reduced_motion='reduce' if reduce else 'no-preference'))
    page.goto(Path(filename).resolve().as_uri())
    page.evaluate('document.fonts.ready')
    return page


def download(page,selector,path):
    with page.expect_download(timeout=30000) as info:
        page.locator(selector).click()
    info.value.save_as(path)
    assert path.stat().st_size>500,path


def enter(page,selector,value):
    box=page.locator(selector)
    box.evaluate("""(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}""",str(value))


def check_width(page):
    size=page.viewport_size
    assert page.evaluate('document.documentElement.scrollWidth')<=size['width']+1,('overflow',size)


def runtime(browser):
    page=watch(browser.new_page(viewport={'width':920,'height':690},reduced_motion='reduce'))
    page.add_script_tag(path='dist/fibril.global.js')
    REPORT['backends']=page.evaluate(Path('tests/runtime.js').read_text())
    print('Runtime',REPORT['backends'],flush=True)
    page.close()


def save_recipe(page,name,has_react=True):
    page.locator('#code-modal').wait_for()
    if has_react:
        page.locator('[data-format=react]').click()
        code=page.locator('#snippet').text_content()
        assert 'return () => fx.destroy()' in code
        (OUT/(name+'.tsx')).write_text(code,encoding='utf8')
    page.locator('[data-format=module]').click()
    code=page.locator('#snippet').text_content()
    assert "from 'fibril-motion'" in code
    (OUT/(name+'.mjs')).write_text(code,encoding='utf8')
    page.locator('[data-format=html]').click()
    text=page.locator('#snippet').text_content()
    assert '<script src="./fibril.global.js"></script>' in text
    (OUT/(name+'-external.html')).write_text(text,encoding='utf8')
    download(page,'#get-html',OUT/(name+'.html'))
    assert 'MIT License' in (OUT/(name+'.html')).read_text(encoding='utf8')
    page.keyboard.press('Escape')
    page.locator('#code-modal').wait_for(state='hidden')


def clip(page):
    page.locator('#movie').click()
    page.locator('#size').select_option('1280,720')
    page.locator('#duration').fill('1.5')
    page.locator('#fps').select_option('30')
    file=OUT/'morph.mp4'
    download(page,'#start-export',file)
    r=subprocess.run([FF,'-hide_banner','-xerror','-i',str(file),'-vf','scale=96:54,format=gray',
                       '-fps_mode','passthrough','-f','rawvideo','-'],capture_output=True,check=True)
    assert '1280x720' in r.stderr.decode() and '30 fps' in r.stderr.decode()
    chunk=96*54
    assert len(r.stdout)==45*chunk
    assert len(set(r.stdout[i:i+chunk] for i in range(0,len(r.stdout),chunk)))>=44
    REPORT['movie']='45 frames decoded at 1280x720'
    page.locator('#movie').click()
    page.locator('#duration').fill('30')
    page.locator('#start-export').click()
    page.locator('#movie-progress').wait_for()
    page.locator('#cancel-export').click()
    page.locator('#movie-modal').wait_for(state='hidden')
    print('Movie',REPORT['movie'],'and cancellation',flush=True)


def workbench(browser):
    page=open_page(browser)
    page.screenshot(path=OUT/'studio.png')
    assert page.locator('#play').get_attribute('aria-label')=='Play'
    assert page.locator('#title').inner_text()=='Undertow'
    check_width(page)
    page.locator('#movie').click()
    assert page.locator('#cycle').is_checked() and page.locator('#duration').input_value()=='12'
    page.locator('#duration').fill('6')
    assert 'at 2×' in page.locator('#movie-note').inner_text()
    page.locator('#cycle').uncheck()
    assert page.locator('#duration').get_attribute('min')=='.5'
    page.locator('#cancel-export').click()
    for k in [2,1,0]:
        page.locator('[data-bank="'+str(k)+'"]').click()
        for i in range(6):
            card=page.locator('.card').nth(i)
            card.click()
            name=card.get_attribute('data-id')
            assert page.locator('#title').text_content().lower()==name
            assert card.get_attribute('aria-pressed')=='true'
            assert page.evaluate('[...document.images].every(i=>i.complete && i.naturalWidth>0)')
            if name=='undertow':
                enter(page,'#range-beading',.53)
                page.locator('#code').click()
                save_recipe(page,'undertow')
                assert 'beading: 0.53' in (OUT/'undertow.mjs').read_text()
            if name=='spring':
                page.locator('#movie').click()
                assert page.locator('#duration').input_value()=='8'
                assert 'at 0.75×' in page.locator('#movie-note').inner_text()
                page.locator('#duration').fill('12')
                assert 'at 0.5×' in page.locator('#movie-note').inner_text()
                page.locator('#cancel-export').click()
                enter(page,'#range-backlight',.44)
                page.locator('#code').click()
                save_recipe(page,'spring')
                assert 'backlight: 0.44' in (OUT/'spring.mjs').read_text()
            if name=='shell':
                page.locator('#code').click()
                download(page,'#get-js',OUT/'fibril.global.js')
                save_recipe(page,'shell')
        if k==1: page.screenshot(path=OUT/'sculptures.png')
    page.keyboard.press('3')
    assert page.locator('#title').inner_text()=='Spiral'
    page.locator('.swatch[data-id=nacre]').click()
    enter(page,'#range-speed',1.25)
    enter(page,'#range-fray',1.17)
    enter(page,'#scrub',2.93)
    page.locator('#code').click()
    save_recipe(page,'custom')
    text=(OUT/'custom.mjs').read_text()
    assert all(s in text for s in ['"spiral"','"nacre"','1.25','1.17','2.93'])
    page.locator('#reset').click()
    assert page.locator('#palette-name').inner_text()=='Ultraviolet'
    page.locator('#edit-colors').click()
    enter(page,'#colors label:nth-child(1) input','#34af88')
    page.locator('#code').click()
    assert '#34af88' in page.locator('#snippet').text_content()
    page.keyboard.press('Escape')
    page.locator('#edit-colors').click()
    page.locator('#random').click()
    page.locator('#pulse').click()
    download(page,'#camera',OUT/'surface.png')
    page.locator('[data-mode=draw]').click()
    page.locator('#path-input').click()
    page.locator('#svg-data').fill('<path d="M0 0 L10 3"/>')
    page.locator('#path-form button').click()
    assert page.locator('#path-status').text_content()
    page.locator('#svg-data').fill('M0 20 C 10 15 30 86 65 14 S 99 30 125 14')
    page.locator('#path-form button').click()
    assert page.locator('#title').inner_text()=='Imported'
    page.locator('#destination').select_option('capture')
    box=page.locator('#pen').bounding_box()
    for i,j in enumerate([.39,.31,.32,.55,.63,.7,.38,.27,.33]):
        page.mouse.move(box['x']+box['width']*(i+1)/10,box['y']+box['height']*j,steps=4)
        if i==0:page.mouse.down()
    page.mouse.up()
    assert page.locator('#title').inner_text()=='Freehand'
    page.locator('#auto').uncheck()
    enter(page,'#blend-level',36)
    page.locator('#swap').click()
    assert page.locator('#blend-level').input_value()=='64'
    page.screenshot(path=OUT/'drawing.png')
    page.locator('#code').click()
    save_recipe(page,'manual')
    page.locator('#auto').check()
    page.locator('#code').click()
    save_recipe(page,'blend')
    assert 'morph(' in (OUT/'blend.mjs').read_text()
    clip(page)
    page.locator('[data-mode=components]').click()
    page.locator('#bookmark').click()
    assert page.locator('#bookmark').get_attribute('aria-pressed')=='true'
    page.locator('#switch').click()
    assert page.locator('#switch').get_attribute('aria-checked')=='false'
    for name,val in [('percent',38),('gain',96)]:
        enter(page,'#'+name,val)
        assert page.locator('output[for='+name+']').text_content()==str(val)+'%'
    page.screenshot(path=OUT/'components.png')
    for i in range(6):
        page.locator('.sample .icon').nth(i).click()
        assert not page.locator('#formats [data-format=react]').is_visible()
        save_recipe(page,'component-'+str(i),False)
    page.locator('[data-mode=studio]').click()
    page.locator('#guide').click()
    assert page.locator('#guide-modal').is_visible()
    page.keyboard.press('Escape')
    page.locator('#play').click()
    page.wait_for_function("document.querySelector('#play').getAttribute('aria-label')==='Pause'")
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function("document.querySelector('#play').getAttribute('aria-label')==='Play'")
    page.close()
    print('Studio, drawing, controls and code generation passed',flush=True)


def exported(browser):
    n=0
    for name in ['undertow','spring','shell','custom','manual','blend']+['component-'+str(i) for i in range(6)]:
        for variant in ['','-external']:
            page=open_page(browser,OUT/(name+variant+'.html'),(780,480))
            check_width(page)
            stats=page.evaluate('''async ()=>{
                const blob=await fx.snapshot()
                return [blob.size,fx.time,fx.material.pattern,fx.playing]
            }''')
            assert stats[0]>690 and not stats[3],(name,stats)
            if name=='undertow':assert stats[1:3]==[5.62,'undertow']
            if name=='custom':assert stats[1:3]==[2.93,'vortex']
            if name=='component-0':
                page.locator('#bookmark').click()
                assert page.locator('#bookmark b').inner_text()=='Saved'
            if name=='component-1':
                enter(page,'#percent',81)
                assert page.locator('#meter output').inner_text()=='81%'
            if name=='component-2':
                page.locator('#switch').click()
                assert page.locator('#switch').get_attribute('aria-checked')=='false'
            if name=='component-3':
                enter(page,'#gain',33)
                assert abs(page.evaluate('fx.material.value')-.33)<.001
            if name=='component-4':
                assert page.evaluate('document.querySelector("canvas").style.maskImage.startsWith("url")')
            page.evaluate('fx.destroy()')
            page.close()
            n+=1
    REPORT['html_exports']=n
    print(n,'exported pages passed',flush=True)


def portable(browser):
    page=open_page(browser,size=(390,844))
    for w,h in [(320,693),(390,844),(768,1024),(1024,640),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h})
        for tab in ['studio','draw','components']:
            page.locator('[data-mode='+tab+']').click()
            check_width(page)
            if w==390:
                page.screenshot(path=OUT/(tab+'-phone.png'),full_page=True)
            if tab=='draw':
                page.locator('#destination').select_option('spark')
                page.locator('#movie').click()
                check_width(page)
                if w==390:page.screenshot(path=OUT/'export-phone.png')
                page.keyboard.press('Escape')
    page.close()
    print('Mobile and desktop width checks passed',flush=True)


def uses(browser):
    # The standalone album must be able to analyse its own embedded audio.
    page=watch(browser.new_page(viewport={'width':1440,'height':900}))
    page.add_init_script('''const create=AudioContext.prototype.createAnalyser
      AudioContext.prototype.createAnalyser=function(){
        window.testMeter=create.call(this)
        return window.testMeter
      }''')
    page.goto((ROOT/'release/Fibril-Overtone.html').as_uri())
    page.evaluate('document.fonts.ready')
    check_width(page)
    page.screenshot(path=OUT/'album.png')
    page.click('#open')
    page.wait_for_function("""()=>{
      const a=new Uint8Array(testMeter.frequencyBinCount)
      testMeter.getByteFrequencyData(a)
      return document.querySelector('audio').currentTime>.5 && Math.max(...a)>100
    }""")
    page.locator('#player .heart').click()
    assert page.locator('main .heart').get_attribute('aria-pressed')=='true'
    page.click('#toggle')
    assert page.evaluate("document.querySelector('audio').paused")
    enter(page,'#seek',28)
    page.click('#forward')
    assert 37.8<page.evaluate("document.querySelector('audio').currentTime")<38.1
    page.click('#backward')
    page.click('#player .motion')
    assert page.locator('#player .motion').get_attribute('aria-pressed')=='false'
    page.screenshot(path=OUT/'player.png')
    page.click('#close')
    for w,h in [(320,730),(390,844),(768,1024),(1100,720)]:
        page.set_viewport_size({'width':w,'height':h})
        check_width(page)
    page.close()

    page=open_page(browser,'release/Fibril-Posters.html',(1440,900))
    check_width(page)
    page.screenshot(path=OUT/'posters.png')
    page.locator('.name').nth(1).click()
    page.locator('#title').fill('Luna')
    page.locator('#caption').fill('Night festival')
    page.locator('button[type=submit]').click()
    assert page.locator('.name').nth(1).inner_text()=='Luna'
    png=OUT/'poster.png'
    download(page,'article:nth-child(2) .png',png)
    data=png.read_bytes()
    assert int.from_bytes(data[16:20],'big')==2272
    assert int.from_bytes(data[20:24],'big')==3180
    assert len(data)>100000
    page.set_viewport_size({'width':360,'height':776})
    check_width(page)
    page.click('#play')
    page.wait_for_timeout(250)
    page.close()

    page=open_page(browser,'release/Fibril-Tide.html',(390,844))
    page.click('#ring')
    enter(page,'#level',100)
    assert page.locator('#stage').get_attribute('aria-busy')=='false'
    page.screenshot(path=OUT/'indicator.png')
    page.close()
    REPORT['examples']=['Overtone audio, controls and spectrum','Poster edit and 2272x3180 PNG','Tide completion']
    print('Standalone examples',REPORT['examples'],flush=True)


def water(browser):
    page=open_page(browser,'release/Fibril-Undertow.html',(864,486))
    assert page.locator('button').get_attribute('aria-label')=='Play'
    assert not page.evaluate('fx.playing')
    page.keyboard.press('Space')
    page.wait_for_function('fx.time>.04')
    page.locator('button').click()
    assert not page.evaluate('fx.playing')
    assert page.evaluate('''() => {
      fx.seek(0)
      const zero=fx.canvas.toDataURL()
      fx.seek(12)
      return zero===fx.canvas.toDataURL()
    }''')
    page.close()

    page=open_page(browser,'release/Fibril-Ripple-Score.html',(1350,845))
    page.screenshot(path=OUT/'score.png')
    assert page.locator('#play').get_attribute('aria-label')=='Play'
    assert page.locator('#notes button').count()==9
    for w,h in [(320,700),(390,844),(568,320),(844,390),(768,1024),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h})
        check_width(page)
        if w==390:
            page.screenshot(path=OUT/'score-phone.png',full_page=True)
    page.click('#clear')
    assert not page.locator('#notes button').count()
    page.click('#undo')
    assert page.locator('#notes button').count()==9
    page.click('#clear')
    enter(page,'#time',7.9)
    page.click('[data-shape=Curl]')
    page.click('canvas',position={'x':500,'y':337})
    assert page.locator('#notes button').count()==1
    page.click('[data-shape=Swirl]')
    page.click('canvas',position={'x':893,'y':250})
    assert page.locator('#notes button').count()==2
    b=page.locator('#notes button').nth(1).bounding_box()
    at=page.evaluate('score.events[1].at')
    page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
    page.mouse.down()
    page.mouse.move(b['x']+184,b['y']+20,steps=7)
    page.mouse.up()
    assert page.evaluate('score.events[1].at')>at+.4
    page.locator('#notes button').nth(1).press('ArrowRight')
    page.locator('#notes button').nth(1).press('Delete')
    assert page.locator('#notes button').count()==1
    page.click('#undo')
    page.click('[data-color=kelp]')
    page.select_option('#seconds','4')
    assert page.evaluate("fx.material.speed===2 && fx.material.palette==='kelp'")
    page.click('#code')
    assert 'RippleTrack' in page.locator('code').text_content()
    download(page,'#html',OUT/'ripple-loop.html')
    page.keyboard.press('Escape')
    page.click('#export')
    page.select_option('#size','1280,720')
    page.select_option('#fps','30')
    target=OUT/'ripple.mp4'
    download(page,'#render',target)
    raw=subprocess.run([FF,'-hide_banner','-xerror','-i',str(target),'-vf','scale=160:90,format=gray',
                       '-fps_mode','passthrough','-f','rawvideo','-'],check=True,capture_output=True).stdout
    frames=[raw[i:i+14400] for i in range(0,len(raw),14400)]
    assert len(set(frames))==len(frames)==120
    step=lambda a,b:sum(abs(x-y) for x,y in zip(a,b))/len(a)
    seam=step(frames[0],frames[-1])
    near=(step(frames[-1],frames[-2])+step(frames[0],frames[1]))/2
    assert .59<seam/near<1.58,(seam,near)
    page.click('#reset')
    assert page.locator('#notes button').count()==9
    page.close()
    page=open_page(browser,OUT/'ripple-loop.html',(840,480))
    assert page.evaluate("fx.material.palette==='kelp' && fx.material.speed===2 && ripples.events.length===2")
    page.click('button')
    page.wait_for_function('fx.time>.1')
    page.click('button')
    assert not page.evaluate('fx.playing')
    page.close()
    REPORT['water']=['Undertow pixel seam','Tap, retime, delete, undo','120 encoded frames',round(seam/near,3)]
    print('Water',REPORT['water'],flush=True)


def main():
    with sync_playwright() as p:
        browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
        REPORT['browser']=browser.version
        runtime(browser)
        water(browser)
        workbench(browser)
        portable(browser)
        exported(browser)
        uses(browser)
        browser.close()
    print('Network requests',TRAFFIC,'Errors',ERRORS,flush=True)
    assert not ERRORS and not TRAFFIC
    (OUT/'report.json').write_text(json.dumps(REPORT,indent=2))


if __name__=='__main__':
    main()
