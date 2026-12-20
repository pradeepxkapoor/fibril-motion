"""Test the packed runtime and exported React files in a disposable project.

Run the browser suite, pack the library, then install React and the tarball
in .lab/consumer. This script never uses the network.
"""
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT/'.lab'/'consumer'
APP.mkdir(exist_ok=True,parents=True)
package = json.loads((ROOT/'package.json').read_text())
tgz = f"{package['name']}-{package['version']}.tgz"

if '--prepare' in sys.argv:
    config = {
        'name':'fibril-integration-test','private':True,'type':'module',
        'dependencies':{package['name']:'file:../../release/'+tgz},
        'devDependencies':{x:'^19.0.0' for x in ('react','react-dom','@types/react','@types/react-dom')}
    }
    (APP/'package.json').write_text(json.dumps(config, indent=2)+'\n')
    (APP/'pnpm-workspace.yaml').write_text("packages:\n  - '.'\n")
    print('Install this fixture with pnpm --dir .lab/consumer install --ignore-scripts')
    sys.exit(0)

assert (APP/'node_modules'/'fibril-motion').is_dir(), 'Run --prepare and install the fixture first'
for name in ['undertow','spring','shell','custom','manual','blend']:
    shutil.copy(ROOT/'.lab'/'browser'/(name+'.tsx'),APP)
shutil.copy(ROOT/'tests'/'consumer.tsx',APP)
tsconfig={'compilerOptions':dict(jsx='react-jsx',module='NodeNext',moduleResolution='NodeNext',
    lib=['ES2022','DOM'],target='ES2022',noEmit=True,strict=True),'include':['*.tsx']}
(APP/'tsconfig.json').write_text(json.dumps(tsconfig))
subprocess.run(['node',ROOT/'node_modules'/'typescript'/'bin'/'tsc','-p',APP],check=True,cwd=ROOT)
subprocess.run(['node','--input-type=module','-e',"""
import * as esm from 'fibril-motion'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const cjs=createRequire(import.meta.url)('fibril-motion')
assert.deepEqual(Object.keys(esm).sort(),Object.keys(cjs).sort())
assert.deepEqual(esm.presets,cjs.presets)
assert.equal(esm.presets.spring.backlight,0)
assert.equal(esm.presets.spring.coupling,0)
console.log(Object.keys(esm.presets).length,'named materials, Node import + require')
"""],cwd=APP,check=True)
subprocess.run(['node','-e',"""
require('esbuild').buildSync({entryPoints:['.lab/consumer/consumer.tsx'],
  bundle:true,format:'iife',jsx:'automatic',outfile:'.lab/consumer/app.js'})
"""],cwd=ROOT,check=True)

with sync_playwright() as p:
    browser=p.chromium.launch(channel=os.getenv('FIBRIL_BROWSER','chrome'),headless=True)
    page=browser.new_page(viewport={'width':640,'height':400})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.set_content('<style>body{margin:0;background:black}main{width:640px;height:400px}</style><main></main>')
    page.evaluate("""()=>{
      window.stats={on:0,off:0}
      const canvas=HTMLCanvasElement.prototype
      for(const [name,key] of [['addEventListener','on'],['removeEventListener','off']]) {
        const original=canvas[name]
        canvas[name]=function(type,...args){
          if(type==='pointerdown') window.stats[key]++
          return original.call(this,type,...args)
        }
      }
    }""")
    page.add_script_tag(path=str(APP/'app.js'))
    for i,name in enumerate(page.evaluate('Object.keys(views)')):
        page.evaluate('(k)=>mount(k)',name)
        page.wait_for_function('i=>stats.on >= 2*i && stats.off===stats.on-1',arg=i+1,timeout=5000)
        before=page.locator('canvas').screenshot()
        page.mouse.click(311,208)
        page.wait_for_timeout(88)
        after=page.locator('canvas').screenshot()
        a=Image.open(io.BytesIO(after))
        assert a.size==(640,400) and max(ImageStat.Stat(a).stddev[:3])>2,name
        assert before!=after, name
        page.evaluate('unmount()')
        assert page.locator('canvas').count()==0
        assert page.evaluate('stats.on===stats.off')
        print(name, 'mounted, animated and unmounted')
    assert not errors,errors
    print('React StrictMode input listeners',page.evaluate('stats'))
    browser.close()
